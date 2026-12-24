/**
 * تعبئة الموقع بالتلاتة الحقيقيين + صورهم.
 * التشغيل: node scripts/seed.mjs
 * (بيشتغل مع JSON محليًا، أو مع Postgres لو DATABASE_URL مضبوط)
 */
import fs from "node:fs";
import path from "node:path";
import { createPerson, setStatus, listPeople } from "../lib/db.js";
import { savePhoto } from "../lib/storage.js";

const PHOTOS = "/workspace/design/photos";
const PEOPLE = [
  { key: "firyal", name: "الحاجة فريال علي الحداد", gender: "f", file: "p_firyal.jpg" },
  { key: "mansour", name: "الحاج منصور ديب محمد", gender: "m", file: "p_mansour.jpg" },
  { key: "mustafa", name: "الشيخ مصطفى الطباخ", gender: "m", file: "p_mustafa.jpg" }
];

const existing = await listPeople({ status: "all" });
for (const p of PEOPLE) {
  if (existing.some((x) => x.name === p.name)) {
    console.log("موجود بالفعل:", p.name);
    continue;
  }
  const buf = fs.readFileSync(path.join(PHOTOS, p.file));
  const url = await savePhoto(buf, "image/jpeg");
  const person = await createPerson({
    name: p.name,
    gender: p.gender,
    rel: "",
    city: "",
    birth: "",
    death: "",
    bio: "",
    photo_url: url,
    privacy: "public"
  });
  await setStatus(person.id, "approved");
  console.log("اتضاف:", p.name, person.id);
}
process.exit(0);
