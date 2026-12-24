import fs from "node:fs";
import path from "node:path";

export const runtime = "nodejs";

const MIME = { ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".webp": "image/webp", ".gif": "image/gif" };

export async function GET(_req, { params }) {
  const { name } = await params;
  const safe = path.basename(name);
  const dir = process.env.DATA_DIR || path.join(process.cwd(), "data");
  const file = path.join(dir, "uploads", safe);
  if (!fs.existsSync(file)) return new Response("Not found", { status: 404 });
  const buf = fs.readFileSync(file);
  return new Response(buf, {
    headers: {
      "content-type": MIME[path.extname(safe).toLowerCase()] || "application/octet-stream",
      "cache-control": "public, max-age=31536000, immutable"
    }
  });
}
