/**
 * أشكال القراءة العامة (JSON) — نفس اللي بيظهر في الصفحات، من غير أي حقل داخلي.
 * مستخدمة في واجهات /api/people و /api/people/[id] و /api/stats.
 */

export function publicPerson(p) {
  return {
    id: p.id,
    name: p.name,
    gender: p.gender || "m",
    rel: p.rel || "",
    city: p.city || "",
    birth: p.birth || "",
    death: p.death || "",
    bio: p.bio || "",
    photo_url: p.photo_url || "",
    tasbih: p.tasbih || 0,
    url: `/p/${p.id}`
  };
}

export function publicPhoto(ph, index = 0) {
  return { id: ph.id, url: ph.url, caption: ph.caption || "", index };
}

export function publicMessage(m) {
  return { id: m.id, who: m.who || "", body: m.body, created_at: m.created_at };
}
