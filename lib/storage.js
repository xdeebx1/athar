import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

/**
 * تخزين الصور:
 *  - Cloudinary (مجاني، بدون كارت) لو CLOUDINARY_* مضبوطة.
 *  - وإلا: تخزين محلي في data/uploads للتجربة على الجهاز.
 */
const CLOUD = process.env.CLOUDINARY_CLOUD_NAME || "";
const KEY = process.env.CLOUDINARY_API_KEY || "";
const SECRET = process.env.CLOUDINARY_API_SECRET || "";
const FOLDER = process.env.CLOUDINARY_FOLDER || "athar";

const DATA_DIR = process.env.DATA_DIR || path.join(process.cwd(), "data");
const UP_DIR = path.join(DATA_DIR, "uploads");
const USE_CLOUDINARY = !!(CLOUD && KEY && SECRET);

const sign = (params) => {
  const toSign = Object.keys(params)
    .sort()
    .map((k) => `${k}=${params[k]}`)
    .join("&");
  return crypto.createHash("sha1").update(toSign + SECRET).digest("hex");
};

export async function savePhoto(buffer, mimeType) {
  if (USE_CLOUDINARY) {
    const timestamp = Math.floor(Date.now() / 1000);
    const params = { folder: FOLDER, timestamp };
    const signature = sign(params);

    const form = new FormData();
    form.append("file", new Blob([buffer], { type: mimeType }), "upload");
    form.append("api_key", KEY);
    form.append("timestamp", String(timestamp));
    form.append("folder", FOLDER);
    form.append("signature", signature);

    const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD}/image/upload`, {
      method: "POST",
      body: form
    });
    if (!res.ok) throw new Error(`cloudinary upload failed: ${res.status} ${await res.text()}`);
    const json = await res.json();
    return json.secure_url;
  }

  const ext = mimeType === "image/png" ? "png" : mimeType === "image/webp" ? "webp" : "jpg";
  const name = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  fs.mkdirSync(UP_DIR, { recursive: true });
  fs.writeFileSync(path.join(UP_DIR, name), buffer);
  return `/api/img/${name}`;
}

export async function deletePhotoByUrl(url) {
  if (!url) return;
  if (USE_CLOUDINARY && url.includes("res.cloudinary.com")) {
    const m = url.match(/\/upload\/(?:v\d+\/)?(.+)$/);
    if (!m) return;
    const publicId = m[1].replace(/\.[a-z0-9]+$/i, "");
    const timestamp = Math.floor(Date.now() / 1000);
    const signature = sign({ public_id: publicId, timestamp });
    const form = new FormData();
    form.append("public_id", publicId);
    form.append("api_key", KEY);
    form.append("timestamp", String(timestamp));
    form.append("signature", signature);
    await fetch(`https://api.cloudinary.com/v1_1/${CLOUD}/image/destroy`, { method: "POST", body: form }).catch(() => {});
    return;
  }
  if (url.startsWith("/api/img/")) {
    try { fs.unlinkSync(path.join(UP_DIR, path.basename(url))); } catch {}
  }
}

export const localUploadsDir = UP_DIR;
