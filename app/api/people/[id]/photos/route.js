import { NextResponse } from "next/server";
import { addPhoto, getPerson, deletePhotoById } from "../../../../../lib/db";
import { savePhoto, deletePhotoByUrl } from "../../../../../lib/storage";
import { isAdmin } from "../../../../../lib/auth";

export const runtime = "nodejs";

export async function POST(req, { params }) {
  if (!(await isAdmin())) return NextResponse.json({ error: "غير مصرّح" }, { status: 401 });
  const { id } = await params;
  const person = await getPerson(id);
  if (!person) return NextResponse.json({ error: "الشخص غير موجود" }, { status: 404 });
  const form = await req.formData();
  const files = form.getAll("photos").filter((f) => f && typeof f === "object" && f.size > 0).slice(0, 8);
  let sort = 100;
  for (const f of files) {
    if (!String(f.type).startsWith("image/") || f.size > 8 * 1024 * 1024) continue;
    const url = await savePhoto(Buffer.from(await f.arrayBuffer()), f.type);
    await addPhoto(id, url, "", sort++);
  }
  return NextResponse.json({ ok: true, added: files.length });
}

export async function DELETE(req, { params }) {
  if (!(await isAdmin())) return NextResponse.json({ error: "غير مصرّح" }, { status: 401 });
  const { id } = await params;
  const photoId = new URL(req.url).searchParams.get("photoId") || "";
  if (!photoId) return NextResponse.json({ error: "مفيش صورة محددة" }, { status: 400 });
  const url = await deletePhotoById(photoId);
  if (url) await deletePhotoByUrl(url);
  return NextResponse.json({ ok: true });
}
