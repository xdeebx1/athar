import { NextResponse } from "next/server";
import { createPerson, addPhoto, listPeople, searchPeople } from "../../../lib/db";
import { savePhoto } from "../../../lib/storage";
import { publicPerson } from "../../../lib/public";

export const runtime = "nodejs";

/** قراءة: قائمة/بحث في الأسماء المنشورة فقط (المعلّق والمرفوض ما يظهروش) */
export async function GET(req) {
  const { searchParams } = new URL(req.url);
  const q = String(searchParams.get("q") || "").trim().slice(0, 80);
  const rawLimit = Number.parseInt(searchParams.get("limit") || "20", 10);
  const limit = Math.min(Math.max(Number.isFinite(rawLimit) ? rawLimit : 20, 1), 50);

  const found = q ? await searchPeople(q) : await listPeople({ status: "approved" });
  const people = found.slice(0, limit).map(publicPerson);

  return NextResponse.json({ query: q, total: found.length, count: people.length, people });
}

export async function POST(req) {
  try {
    const form = await req.formData();
    const name = String(form.get("name") || "").trim();
    if (!name) return NextResponse.json({ error: "الاسم مطلوب" }, { status: 400 });

    const file = form.get("photo");
    let photoUrl = "";
    if (file && typeof file === "object" && file.size > 0) {
      if (file.size > 8 * 1024 * 1024) {
        return NextResponse.json({ error: "الصورة أكبر من ٨ ميجابايت" }, { status: 400 });
      }
      if (!String(file.type).startsWith("image/")) {
        return NextResponse.json({ error: "الملف لازم يكون صورة" }, { status: 400 });
      }
      const buf = Buffer.from(await file.arrayBuffer());
      photoUrl = await savePhoto(buf, file.type);
    }

    const rel = String(form.get("rel") || "");
    const extras = form.getAll("photos").filter((f) => f && typeof f === "object" && f.size > 0).slice(0, 8);
    const extraUrls = [];
    for (const f of extras) {
      if (!String(f.type).startsWith("image/") || f.size > 8 * 1024 * 1024) continue;
      extraUrls.push(await savePhoto(Buffer.from(await f.arrayBuffer()), f.type));
    }
    const person = await createPerson({
      name,
      rel,
      gender: (() => {
        const g = String(form.get("gender") || "");
        if (g === "m" || g === "f") return g;
        return ["أم", "جدّة", "أخت", "عمّة / خالة", "زوجة", "بنت", "ابنة", "خالة", "عمّة"].includes(rel) ? "f" : "m";
      })(),
      city: String(form.get("city") || "").trim(),
      birth: String(form.get("birth") || "").trim(),
      death: String(form.get("death") || "").trim(),
      bio: String(form.get("bio") || "").trim(),
      privacy: String(form.get("privacy") || "public"),
      photo_url: photoUrl
    });
    for (let i = 0; i < extraUrls.length; i++) await addPhoto(person.id, extraUrls[i], "", i);
    return NextResponse.json({ ok: true, id: person.id, status: person.status });
  } catch (e) {
    return NextResponse.json({ error: e.message || "خطأ غير متوقع" }, { status: 500 });
  }
}
