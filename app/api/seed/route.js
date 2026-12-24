import { NextResponse } from "next/server";
import { seedPerson } from "../../../lib/db";

export const dynamic = "force-dynamic";

/** بذور الموقع: التلاتة الحقيقيين بصورهم. محمي بكلمة سر الأدمن، ومتكرر بدون ضرر. */
const PEOPLE = [
  { id: "firyal", name: "الحاجة فريال علي الحداد", gender: "f", photo_url: "/photos/firyal.jpg" },
  { id: "mansour", name: "الحاج منصور ديب محمد", gender: "m", photo_url: "/photos/mansour.jpg" },
  { id: "mustafa", name: "الشيخ مصطفى الطباخ", gender: "m", photo_url: "/photos/mustafa.jpg" },
  { id: "gouda", name: "الحاج جوده محمد عبدالله", gender: "m", photo_url: "https://res.cloudinary.com/is0q0rrb/image/upload/v1798132583/athar/xjoloswuerejhubpvtsi.jpg" },
  { id: "narjes", name: "نرجس امين الحداد", gender: "f", photo_url: "https://res.cloudinary.com/is0q0rrb/image/upload/v1798132612/athar/cfemruvcuw9sicukad1l.jpg" },
];

export async function GET(req) {
  const key = new URL(req.url).searchParams.get("key") || "";
  const expected = process.env.ADMIN_PASSWORD || "";
  if (!expected || key !== expected) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const done = [];
  for (const p of PEOPLE) {
    const r = await seedPerson(p);
    done.push({ id: p.id, created: r.created });
  }
  return NextResponse.json({ ok: true, done });
}
