import { NextResponse } from "next/server";
import { addPhoto, getPerson, updatePerson } from "../../../../../lib/db";
import { savePhoto, deletePhotoByUrl } from "../../../../../lib/storage";
import { isAdmin } from "../../../../../lib/auth";

export const runtime = "nodejs";

/** تغيير الصورة الأساسية — القديمة بتنزل الألبوم بدل ما تضيع */
export async function POST(req, { params }) {
  if (!(await isAdmin())) return NextResponse.json({ error: "غير مصرّح" }, { status: 401 });
  const { id } = await params;
  const person = await getPerson(id);
  if (!person) return NextResponse.json({ error: "الشخص غير موجود" }, { status: 404 });

  const form = await req.formData();
  const file = form.get("photo");
  if (!file || typeof file !== "object" || !file.size) {
    return NextResponse.json({ error: "مفيش صورة" }, { status: 400 });
  }
  if (!String(file.type).startsWith("image/") || file.size > 8 * 1024 * 1024) {
    return NextResponse.json({ error: "الملف لازم يكون صورة أقل من ٨ ميجابايت" }, { status: 400 });
  }
  const url = await savePhoto(Buffer.from(await file.arrayBuffer()), file.type);
  const old = person.photo_url;
  await updatePerson(id, { photo_url: url });
  if (old && old !== url) await addPhoto(id, old, "", 50);
  return NextResponse.json({ ok: true, photo_url: url });
}
