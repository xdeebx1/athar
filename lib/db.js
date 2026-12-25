import fs from "node:fs";
import path from "node:path";

const USE_PG = !!process.env.DATABASE_URL;
// Neon / أي Postgres: نحتاج SSL خارج localhost
const sslFor = (url) => (url.includes("localhost") || url.includes("127.0.0.1") ? false : { rejectUnauthorized: false });
const DATA_DIR = process.env.DATA_DIR || path.join(process.cwd(), "data");
const DB_FILE = path.join(DATA_DIR, "db.json");

/* ---------------- JSON store (local dev / review) ---------------- */
function readJson() {
  try {
    return JSON.parse(fs.readFileSync(DB_FILE, "utf8"));
  } catch {
    return { people: [], photos: [], messages: [] };
  }
}
function writeJson(db) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
}
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

/* ---------------- Postgres (production) ---------------- */
let pool;
async function pg() {
  if (!pool) {
    const { default: pgm } = await import("pg");
    pool = new pgm.Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: sslFor(process.env.DATABASE_URL),
      max: 3
    });
    await pool.query(`
      create table if not exists people (
        id text primary key,
        name text not null,
        gender text default 'm',
        rel text default '',
        city text default '',
        birth text default '',
        death text default '',
        bio text default '',
        story jsonb default '[]'::jsonb,
        moments jsonb default '[]'::jsonb,
        photo_url text default '',
        privacy text default 'public',
        status text default 'pending',
        tasbih int default 0,
        created_at timestamptz default now()
      );
      create table if not exists photos (
        id text primary key,
        person_id text references people(id) on delete cascade,
        url text not null,
        caption text default '',
        sort int default 0,
        created_at timestamptz default now()
      );
      alter table people add column if not exists moments jsonb default '[]'::jsonb;
      create table if not exists messages (
        id text primary key,
        person_id text references people(id) on delete cascade,
        who text default '',
        body text not null,
        status text default 'pending',
        created_at timestamptz default now()
      );
    `);
  }
  return pool;
}
const mapPerson = (r) => ({
  id: r.id,
  name: r.name,
  gender: r.gender || "m",
  rel: r.rel || "",
  city: r.city || "",
  birth: r.birth || "",
  death: r.death || "",
  bio: r.bio || "",
  story: Array.isArray(r.story) ? r.story : JSON.parse(r.story || "[]"),
  moments: Array.isArray(r.moments) ? r.moments : JSON.parse(r.moments || "[]"),
  photo_url: r.photo_url || "",
  status: r.status || "pending",
  tasbih: r.tasbih || 0,
  created_at: r.created_at
});

/* ---------------- public API ---------------- */
export async function listPeople({ status = "approved" } = {}) {
  if (USE_PG) {
    const p = await pg();
    const { rows } = await p.query(
      "select * from people where ($1 = 'all' or status = $1) order by created_at desc",
      [status]
    );
    return rows.map(mapPerson);
  }
  const db = readJson();
  const list = db.people.filter((x) => status === "all" || x.status === status);
  return list.slice().sort((a, b) => (a.created_at < b.created_at ? 1 : -1));
}

export async function getPerson(id) {
  if (USE_PG) {
    const p = await pg();
    const { rows } = await p.query("select * from people where id = $1", [id]);
    return rows[0] ? mapPerson(rows[0]) : null;
  }
  return readJson().people.find((x) => x.id === id) || null;
}

export async function createPerson(data) {
  const person = {
    id: uid(),
    name: data.name,
    gender: data.gender || "m",
    rel: data.rel || "",
    city: data.city || "",
    birth: data.birth || "",
    death: data.death || "",
    bio: data.bio || "",
    story: data.story || [],
    moments: data.moments || [],
    photo_url: data.photo_url || "",
    status: "pending",
    tasbih: 0,
    created_at: new Date().toISOString()
  };
  if (USE_PG) {
    const p = await pg();
    await p.query(
      `insert into people (id,name,gender,rel,city,birth,death,bio,story,photo_url,privacy,status,tasbih)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9::jsonb,$10,$11,'pending',0)`,
      [person.id, person.name, person.gender, person.rel, person.city, person.birth, person.death, person.bio, JSON.stringify(person.story), person.photo_url, person.privacy]
    );
    return person;
  }
  const db = readJson();
  db.people.push(person);
  writeJson(db);
  return person;
}

export async function setStatus(id, status) {
  if (USE_PG) {
    const p = await pg();
    await p.query("update people set status = $2 where id = $1", [id, status]);
    return;
  }
  const db = readJson();
  const person = db.people.find((x) => x.id === id);
  if (person) person.status = status;
  writeJson(db);
}

export async function deletePerson(id) {
  if (USE_PG) {
    const p = await pg();
    await p.query("delete from people where id = $1", [id]);
    return;
  }
  const db = readJson();
  db.people = db.people.filter((x) => x.id !== id);
  db.photos = db.photos.filter((x) => x.person_id !== id);
  db.messages = db.messages.filter((x) => x.person_id !== id);
  writeJson(db);
}

export async function incTasbih(id, n = 1) {
  if (USE_PG) {
    const p = await pg();
    const { rows } = await p.query(
      "update people set tasbih = greatest(0, tasbih + $2) where id = $1 returning tasbih",
      [id, n]
    );
    return rows[0]?.tasbih ?? 0;
  }
  const db = readJson();
  const person = db.people.find((x) => x.id === id);
  if (!person) return 0;
  person.tasbih = Math.max(0, (person.tasbih || 0) + n);
  writeJson(db);
  return person.tasbih;
}

export async function listPhotos(personId) {
  if (USE_PG) {
    const p = await pg();
    const { rows } = await p.query(
      "select * from photos where person_id = $1 order by sort asc, created_at asc",
      [personId]
    );
    return rows;
  }
  return readJson()
    .photos.filter((x) => x.person_id === personId)
    .sort((a, b) => (a.sort || 0) - (b.sort || 0));
}

export async function addPhoto(personId, url, caption = "", sort = 0) {
  const row = { id: uid(), person_id: personId, url, caption, sort, created_at: new Date().toISOString() };
  if (USE_PG) {
    const p = await pg();
    await p.query("insert into photos (id,person_id,url,caption,sort) values ($1,$2,$3,$4,$5)", [
      row.id, row.person_id, row.url, row.caption, row.sort
    ]);
    return row;
  }
  const db = readJson();
  db.photos.push(row);
  writeJson(db);
  return row;
}

export async function listMessages(personId, { status = "approved" } = {}) {
  if (USE_PG) {
    const p = await pg();
    const { rows } = await p.query(
      "select * from messages where person_id = $1 and ($2 = 'all' or status = $2) order by created_at desc",
      [personId, status]
    );
    return rows;
  }
  return readJson()
    .messages.filter((x) => x.person_id === personId && (status === "all" || x.status === status))
    .sort((a, b) => (a.created_at < b.created_at ? 1 : -1));
}

export async function addMessage(personId, who, body) {
  const row = { id: uid(), person_id: personId, who, body, status: "pending", created_at: new Date().toISOString() };
  if (USE_PG) {
    const p = await pg();
    await p.query("insert into messages (id,person_id,who,body,status) values ($1,$2,$3,$4,'pending')", [
      row.id, row.person_id, row.who, row.body
    ]);
    return row;
  }
  const db = readJson();
  db.messages.push(row);
  writeJson(db);
  return row;
}

export async function setMessageStatus(id, status) {
  if (USE_PG) {
    const p = await pg();
    await p.query("update messages set status = $2 where id = $1", [id, status]);
    return;
  }
  const db = readJson();
  const m = db.messages.find((x) => x.id === id);
  if (m) m.status = status;
  writeJson(db);
}

export async function stats() {
  const people = await listPeople({ status: "approved" });
  const totalTasbih = people.reduce((s, p) => s + (p.tasbih || 0), 0);
  return { people: people.length, tasbih: totalTasbih };
}

export async function searchPeople(q) {
  const people = await listPeople({ status: "approved" });
  const norm = (s) =>
    (s || "")
      .replace(/[أإآٱ]/g, "ا")
      .replace(/ى/g, "ي")
      .replace(/ة/g, "ه")
      .replace(/[\u064B-\u0652\u0640]/g, "")
      .replace(/\s+/g, " ")
      .trim();
  const term = norm(q);
  if (!term) return people;
  return people.filter((p) => norm(p.name).includes(term));
}


/** إحصائيات الموقع العامة — أرقام مجمّعة بس، من غير أي بيانات شخصية */
export async function siteStats() {
  if (USE_PG) {
    const p = await pg();
    const { rows } = await p.query(`
      select
        (select count(*) from people where status = 'approved')::int as people,
        (select coalesce(sum(tasbih), 0) from people where status = 'approved')::int as tasbih,
        (select count(*) from photos ph join people pe on pe.id = ph.person_id where pe.status = 'approved')::int as photos,
        (select count(*) from messages m join people pe on pe.id = m.person_id
           where pe.status = 'approved' and m.status = 'approved')::int as messages`);
    return rows[0];
  }
  const db = readJson();
  const approved = db.people.filter((x) => x.status === "approved");
  const ids = new Set(approved.map((x) => x.id));
  return {
    people: approved.length,
    tasbih: approved.reduce((s, p) => s + (p.tasbih || 0), 0),
    photos: db.photos.filter((ph) => ids.has(ph.person_id)).length,
    messages: db.messages.filter((m) => ids.has(m.person_id) && m.status === "approved").length
  };
}

/** كل الدعوات قيد المراجعة مع اسم صاحبها — للأدمن */
export async function listPendingMessages() {
  if (USE_PG) {
    const p = await pg();
    const { rows } = await p.query(
      `select m.*, p.name as person_name from messages m
       left join people p on p.id = m.person_id
       where m.status = 'pending' order by m.created_at desc`
    );
    return rows;
  }
  const db = readJson();
  return db.messages
    .filter((m) => m.status === "pending")
    .sort((a, b) => (a.created_at < b.created_at ? 1 : -1))
    .map((m) => ({ ...m, person_name: db.people.find((p) => p.id === m.person_id)?.name || "" }));
}

/** إدخال شخص بمعرّف ثابت (لبذور الموقع) — يرجع {created} */
export async function seedPerson({ id, name, gender = "m", photo_url = "", rel = "", city = "", bio = "" }) {
  if (USE_PG) {
    const p = await pg();
    const { rows } = await p.query("select id from people where id = $1", [id]);
    if (rows[0]) return { created: false, id };
    await p.query(
      `insert into people (id,name,gender,rel,city,birth,death,bio,story,photo_url,privacy,status,tasbih)
       values ($1,$2,$3,$4,$5,'','',$6,'[]'::jsonb,$7,'public','approved',0)`,
      [id, name, gender, rel, city, bio, photo_url]
    );
    return { created: true, id };
  }
  const db = readJson();
  if (db.people.some((x) => x.id === id)) return { created: false, id };
  db.people.push({
    id, name, gender, rel, city, birth: "", death: "", bio, story: [],
    photo_url, privacy: "public", status: "approved", tasbih: 0,
    created_at: new Date().toISOString()
  });
  writeJson(db);
  return { created: true, id };
}

/** تعديل بيانات شخص من لوحة الأدمن — ينشر فورًا */
export async function updatePerson(id, fields) {
  const allowed = ["name", "rel", "city", "birth", "death", "bio", "story", "moments", "photo_url", "privacy", "gender"];
  const data = {};
  for (const k of allowed) if (fields[k] !== undefined) data[k] = fields[k];
  const keys = Object.keys(data);
  if (!keys.length) return;
  if (USE_PG) {
    const p = await pg();
    const sets = keys
      .map((k, i) => (k === "story" || k === "moments" ? `${k} = $${i + 2}::jsonb` : `${k} = $${i + 2}`))
      .join(", ");
    const vals = keys.map((k) => (k === "story" || k === "moments" ? JSON.stringify(data[k] || []) : data[k]));
    await p.query(`update people set ${sets} where id = $1`, [id, ...vals]);
    return;
  }
  const db = readJson();
  const person = db.people.find((x) => x.id === id);
  if (!person) return;
  Object.assign(person, data);
  writeJson(db);
}

/** مسح صورة من الألبوم — يرجّع رابطها عشان يتمسح من التخزين */
export async function deletePhotoById(photoId) {
  if (USE_PG) {
    const p = await pg();
    const { rows } = await p.query("delete from photos where id = $1 returning url", [photoId]);
    return rows[0]?.url || "";
  }
  const db = readJson();
  const ph = db.photos.find((x) => x.id === photoId);
  db.photos = db.photos.filter((x) => x.id !== photoId);
  writeJson(db);
  return ph?.url || "";
}
