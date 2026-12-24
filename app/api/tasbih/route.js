import { NextResponse } from "next/server";
import { incTasbih } from "../../../lib/db";

export const runtime = "nodejs";

export async function POST(req) {
  const { id, n } = await req.json().catch(() => ({}));
  if (!id) return NextResponse.json({ error: "id مطلوب" }, { status: 400 });
  const step = n === -1 ? -1 : 1;
  const tasbih = await incTasbih(id, step);
  return NextResponse.json({ ok: true, tasbih });
}
