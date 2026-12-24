import { NextResponse } from "next/server";
import { setMessageStatus } from "../../../../lib/db";
import { isAdmin } from "../../../../lib/auth";

export const runtime = "nodejs";

export async function PATCH(req, { params }) {
  if (!(await isAdmin())) return NextResponse.json({ error: "غير مصرّح" }, { status: 401 });
  const { id } = await params;
  const { status } = await req.json().catch(() => ({}));
  if (!["approved", "rejected", "pending"].includes(status)) {
    return NextResponse.json({ error: "حالة غير صحيحة" }, { status: 400 });
  }
  await setMessageStatus(id, status);
  return NextResponse.json({ ok: true });
}
