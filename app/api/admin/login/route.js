import { NextResponse } from "next/server";
import { checkPassword, makeToken, ADMIN_COOKIE } from "../../../../lib/auth";

export const runtime = "nodejs";

export async function POST(req) {
  const { password } = await req.json().catch(() => ({}));
  if (!process.env.ADMIN_PASSWORD) {
    return NextResponse.json({ error: "ADMIN_PASSWORD غير مضبوط في متغيرات البيئة" }, { status: 500 });
  }
  if (!checkPassword(password)) {
    return NextResponse.json({ error: "كلمة السر غلط" }, { status: 401 });
  }
  const res = NextResponse.json({ ok: true });
  res.cookies.set(ADMIN_COOKIE, makeToken(), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7
  });
  return res;
}
