"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function AdminClient({ people, messages }) {
  const router = useRouter();
  const [busy, setBusy] = useState("");
  const [tab, setTab] = useState("pending");

  const act = async (kind, id, status) => {
    setBusy(id);
    const url = kind === "person" ? `/api/people/${id}` : `/api/messages/${id}`;
    const method = status === "delete" ? "DELETE" : "PATCH";
    await fetch(url, {
      method,
      headers: { "content-type": "application/json" },
      body: method === "PATCH" ? JSON.stringify({ status }) : undefined
    });
    setBusy("");
    router.refresh();
  };

  const addPhotos = async (id, files) => {
    if (!files || !files.length) return;
    setBusy(id);
    const fd = new FormData();
    for (const f of files) fd.append("photos", f);
    await fetch(`/api/people/${id}/photos`, { method: "POST", body: fd });
    setBusy("");
    router.refresh();
  };

  const filtered = people.filter((p) => (tab === "all" ? true : p.status === tab));
  const counts = {
    pending: people.filter((p) => p.status === "pending").length,
    approved: people.filter((p) => p.status === "approved").length,
    rejected: people.filter((p) => p.status === "rejected").length
  };

  return (
    <>
      <div className="admin-tabs">
        {[
          ["pending", `قيد المراجعة (${counts.pending})`],
          ["approved", `منشور (${counts.approved})`],
          ["rejected", `مرفوض (${counts.rejected})`],
          ["all", "الكل"]
        ].map(([k, label]) => (
          <button key={k} className={`chip${tab === k ? " on" : ""}`} onClick={() => setTab(k)}>
            {label}
          </button>
        ))}
      </div>

      <div className="admin-list">
        {filtered.map((p) => (
          <article className="admin-row" key={p.id}>
            <img className="admin-thumb" src={p.photo_url || "/ph_blank.jpg"} alt="" />
            <div className="admin-info">
              <strong>{p.name}</strong>
              <small>
                {[p.rel, p.city, p.birth && `ميلاد ${p.birth}`, p.death && `وفاة ${p.death}`]
                  .filter(Boolean)
                  .join(" · ") || "من غير بيانات إضافية"}
              </small>
              <small className="admin-bio">{p.bio || "—"}</small>
              <small>
                الحالة: {p.status === "approved" ? "منشور" : p.status === "rejected" ? "مرفوض" : "قيد المراجعة"}
                {" · "}طلب الخصوصية: {p.privacy === "me" ? "أنا فقط" : p.privacy === "family" ? "العائلة والأصدقاء" : "أي زائر"}
                {" · "}تسبيح: {p.tasbih}
              </small>
            </div>
            <div className="admin-actions">
              {p.status !== "approved" && (
                <button className="btn solid sm" disabled={busy === p.id} onClick={() => act("person", p.id, "approved")}>
                  موافقة
                </button>
              )}
              {p.status !== "rejected" && (
                <button className="btn ghost sm" disabled={busy === p.id} onClick={() => act("person", p.id, "rejected")}>
                  رفض
                </button>
              )}
              <label className="btn ghost sm upload-btn">
                صور
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  hidden
                  onChange={(e) => addPhotos(p.id, e.target.files)}
                />
              </label>
              <button className="btn ghost sm danger" disabled={busy === p.id} onClick={() => act("person", p.id, "delete")}>
                حذف
              </button>
            </div>
          </article>
        ))}
        {filtered.length === 0 && <div className="ph-box">مفيش حاجة هنا.</div>}
      </div>

      <h2 className="admin-h2">دعوات قيد المراجعة ({messages.length})</h2>
      <div className="admin-list">
        {messages.map((m) => (
          <article className="admin-row msg" key={m.id}>
            <div className="admin-info">
              <strong>{m.person_name || "—"}</strong>
              <small>{m.who || "زائر"}</small>
              <p>{m.body}</p>
            </div>
            <div className="admin-actions">
              <button className="btn solid sm" disabled={busy === m.id} onClick={() => act("message", m.id, "approved")}>
                موافقة
              </button>
              <button className="btn ghost sm" disabled={busy === m.id} onClick={() => act("message", m.id, "rejected")}>
                رفض
              </button>
            </div>
          </article>
        ))}
        {messages.length === 0 && <div className="ph-box">مفيش دعوات قيد المراجعة.</div>}
      </div>
    </>
  );
}
