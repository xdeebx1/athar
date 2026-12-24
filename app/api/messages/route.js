import { NextResponse } from "next/server";
import { addMessage, getPerson } from "../../../lib/db";

export const runtime = "nodejs";

export async function POST(req) {
  const { personId, who, body } = await req.json().catch(() => ({}));
  const text = String(body || "").trim();
  if (!personId || !text) return NextResponse.json({ error: "الدعوة مطلوبة" }, { status: 400 });
  if (text.length > 600) return NextResponse.json({ error: "النص طويل جدًا" }, { status: 400 });
  const person = await getPerson(personId);
  if (!person) return NextResponse.json({ error: "الشخص غير موجود" }, { status: 404 });
  await addMessage(personId, String(who || "").trim().slice(0, 60), text);
  return NextResponse.json({ ok: true });
}
