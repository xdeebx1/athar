import { NextResponse } from "next/server";
import { setStatus, deletePerson, getPerson } from "../../../../lib/db";
import { isAdmin } from "../../../../lib/auth";
import { deletePhotoByUrl } from "../../../../lib/storage";

export const runtime = "nodejs";

export async function PATCH(req, { params }) {
  if (!(await isAdmin())) return NextResponse.json({ error: "غير مصرّح" }, { status: 401 });
  const { id } = await params;
  const body = await req.json().catch(() => ({}));
  const status = body.status;
  if (!["approved", "pending", "rejected"].includes(status)) {
    return NextResponse.json({ error: "حالة غير صحيحة" }, { status: 400 });
  }
  await setStatus(id, status);
  return NextResponse.json({ ok: true });
}

export async function DELETE(_req, { params }) {
  if (!(await isAdmin())) return NextResponse.json({ error: "غير مصرّح" }, { status: 401 });
  const { id } = await params;
  const person = await getPerson(id);
  if (person?.photo_url) await deletePhotoByUrl(person.photo_url);
  await deletePerson(id);
  return NextResponse.json({ ok: true });
}
