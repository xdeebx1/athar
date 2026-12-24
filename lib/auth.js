import crypto from "node:crypto";
import { cookies } from "next/headers";

const COOKIE = "athar_admin";
const secret = () => process.env.AUTH_SECRET || "athar-dev-secret-change-me";

function sign(value) {
  return crypto.createHmac("sha256", secret()).update(value).digest("hex");
}

export function makeToken() {
  const exp = Date.now() + 1000 * 60 * 60 * 24 * 7; // أسبوع
  const payload = String(exp);
  return `${payload}.${sign(payload)}`;
}

export function verifyToken(token) {
  if (!token || !token.includes(".")) return false;
  const [payload, sig] = token.split(".");
  if (sign(payload) !== sig) return false;
  return Number(payload) > Date.now();
}

export function checkPassword(password) {
  const expected = process.env.ADMIN_PASSWORD || "";
  if (!expected) return false;
  const a = Buffer.from(String(password || ""));
  const b = Buffer.from(expected);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export async function isAdmin() {
  const store = await cookies();
  return verifyToken(store.get(COOKIE)?.value);
}

export const ADMIN_COOKIE = COOKIE;
