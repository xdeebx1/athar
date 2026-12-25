import { NextResponse } from "next/server";
import { setStatus, deletePerson, getPerson, updatePerson, listPhotos, listMessages } from "../../../../lib/db";
import { isAdmin } from "../../../../lib/auth";
import { deletePhotoByUrl } from "../../../../lib/storage";
import { publicPerson, publicPhoto, publicMessage } from "../../../../lib/public";

export const runtime = "nodejs";

const clean = (v, max = 4000) => String(v ?? "").trim().slice(0, max);

/** قراءة: صفحة شخص منشور واحدة — بياناته + صوره + الدعوات الموافق عليها */
export async function GET(_req, { params }) {
  const { id } = await params;
  const p = await getPerson(id);
  if (!p || p.status !== "approved") {
    return NextResponse.json({ error: "الشخص غير موجود" }, { status: 404 });
  }
  const photos = (await listPhotos(p.id)).map(publicPhoto);
  const messages = (await listMessages(p.id)).map(publicMessage);
  return NextResponse.json({
    person: {
      ...publicPerson(p),
      story: Array.isArray(p.story) ? p.story : [],
      moments: Array.isArray(p.moments) ? p.moments : []
    },
    photos,
    messages
  });
}

export async function PATCH(req, { params }) {
  if (!(await isAdmin())) return NextResponse.json({ error: "غير مصرّح" }, { status: 401 });
  const { id } = await params;
  const body = await req.json().catch(() => ({}));

  // تغيير حالة (موافقة/رفض/إرجاع لقيد المراجعة)
  if (body.status !== undefined && Object.keys(body).length === 1) {
    const status = body.status;
    if (!["approved", "pending", "rejected"].includes(status)) {
      return NextResponse.json({ error: "حالة غير صحيحة" }, { status: 400 });
    }
    await setStatus(id, status);
    return NextResponse.json({ ok: true });
  }

  const person = await getPerson(id);
  if (!person) return NextResponse.json({ error: "الشخص غير موجود" }, { status: 404 });

  const fields = {};
  if (body.name !== undefined) {
    const name = clean(body.name, 120);
    if (!name) return NextResponse.json({ error: "الاسم مطلوب" }, { status: 400 });
    fields.name = name;
  }
  for (const k of ["rel", "city", "birth", "death", "privacy", "gender"]) {
    if (body[k] !== undefined) fields[k] = clean(body[k], 80);
  }
  if (body.bio !== undefined) fields.bio = clean(body.bio, 1200);
  if (body.story !== undefined) {
    const arr = Array.isArray(body.story) ? body.story : String(body.story).split(/\n\s*\n/);
    fields.story = arr.map((s) => clean(s, 4000)).filter(Boolean).slice(0, 20);
  }
  if (body.moments !== undefined) {
    const list = Array.isArray(body.moments) ? body.moments : [];
    fields.moments = list
      .map((m) => ({ year: clean(m?.year, 20), title: clean(m?.title, 120), body: clean(m?.body, 1200) }))
      .filter((m) => m.title || m.body)
      .slice(0, 30);
  }
  if (body.status !== undefined && ["approved", "pending", "rejected"].includes(body.status)) {
    await setStatus(id, body.status);
  }
  await updatePerson(id, fields);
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
