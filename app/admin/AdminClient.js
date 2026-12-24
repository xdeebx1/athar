"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import PersonEditor from "./PersonEditor";
import { ar } from "../../lib/fmt";

const I = {
  ok: <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5 10 17.5 19 7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>,
  no: <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7 7 17" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>,
  back: <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 7 4 12l5 5M4 12h11a5 5 0 0 1 0 10" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg>,
  pen: <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4L20 8l-4-4L4 16v4Z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" /><path d="M14.5 5.5 18.5 9.5" fill="none" stroke="currentColor" strokeWidth="1.6" /></svg>,
  img: <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="4.5" width="17" height="15" rx="2.5" fill="none" stroke="currentColor" strokeWidth="1.6" /><circle cx="9" cy="10" r="1.6" fill="currentColor" /><path d="M4.5 17.5 10 12l3.5 3.5L16 13l3.5 4.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>,
  trash: <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 7h14M10 7V5h4v2M7 7l1 13h8l1-13" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
};

const LABEL = { approved: "منشور", rejected: "مرفوض", pending: "قيد المراجعة" };

export default function AdminClient({ people, messages, albums = {} }) {
  const router = useRouter();
  const [busy, setBusy] = useState("");
  const [tab, setTab] = useState("pending");
  const [editing, setEditing] = useState("");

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
          ["pending", `قيد المراجعة ${ar(counts.pending)}`],
          ["approved", `منشور ${ar(counts.approved)}`],
          ["rejected", `مرفوض ${ar(counts.rejected)}`],
          ["all", "الكل"]
        ].map(([k, label]) => (
          <button key={k} className={`chip${tab === k ? " on" : ""}`} onClick={() => setTab(k)}>
            {label}
          </button>
        ))}
      </div>

      <div className="admin-list">
        {filtered.map((p) => {
          const meta = [
            p.rel,
            p.city,
            p.birth && `ميلاد ${ar(p.birth)}`,
            p.death && `وفاة ${ar(p.death)}`,
            p.tasbih ? `${ar(p.tasbih)} تسبيحة` : ""
          ]
            .filter(Boolean)
            .join(" · ");
          return (
            <div key={p.id}>
              <article className={`admin-row${editing === p.id ? " open" : ""}`}>
                <img className="admin-thumb" src={p.photo_url || "/ph_blank.jpg"} alt="" />
                <div className="admin-info">
                  <div className="admin-name-line">
                    <strong>{p.name}</strong>
                    <span className={`pill ${p.status}`}>{LABEL[p.status] || p.status}</span>
                    {p.privacy && p.privacy !== "public" && (
                      <span className="pill ghost">{p.privacy === "me" ? "أنا فقط" : "العائلة والأصدقاء"}</span>
                    )}
                  </div>
                  <small className="admin-meta">{meta || "من غير بيانات إضافية"}</small>
                  {p.bio && <small className="admin-bio">{p.bio}</small>}
                </div>
                <div className="admin-tools">
                  {p.status === "pending" && (
                    <button className="icon-btn ok" title="موافقة" disabled={busy === p.id} onClick={() => act("person", p.id, "approved")}>
                      {I.ok}
                    </button>
                  )}
                  {p.status === "pending" ? (
                    <button className="icon-btn" title="رفض" disabled={busy === p.id} onClick={() => act("person", p.id, "rejected")}>
                      {I.no}
                    </button>
                  ) : (
                    <button className="icon-btn" title="إرجاع لقيد المراجعة" disabled={busy === p.id} onClick={() => act("person", p.id, "pending")}>
                      {I.back}
                    </button>
                  )}
                  <button
                    className={`icon-btn${editing === p.id ? " on" : ""}`}
                    title="تعديل"
                    onClick={() => setEditing(editing === p.id ? "" : p.id)}
                  >
                    {I.pen}
                  </button>
                  <label className="icon-btn" title="إضافة صور للألبوم">
                    {I.img}
                    <input type="file" accept="image/*" multiple hidden onChange={(e) => addPhotos(p.id, e.target.files)} />
                  </label>
                  <button
                    className="icon-btn quiet del"
                    title="حذف الشخص"
                    disabled={busy === p.id}
                    onClick={() => {
                      if (confirm(`حذف ${p.name} نهائيًا؟`)) act("person", p.id, "delete");
                    }}
                  >
                    {I.trash}
                  </button>
                </div>
              </article>
              {editing === p.id && <PersonEditor person={p} album={albums[p.id] || []} />}
            </div>
          );
        })}
        {filtered.length === 0 && <div className="ph-box">مفيش حاجة هنا.</div>}
      </div>

      <h2 className="admin-h2">دعوات قيد المراجعة ({ar(messages.length)})</h2>
      <div className="admin-list">
        {messages.map((m) => (
          <article className="admin-row msg" key={m.id}>
            <div className="admin-info">
              <div className="admin-name-line">
                <strong>{m.person_name || "—"}</strong>
                <span className="pill pending">قيد المراجعة</span>
              </div>
              <small className="admin-meta">{m.who || "زائر"}</small>
              <p>{m.body}</p>
            </div>
            <div className="admin-tools">
              <button className="icon-btn ok" title="موافقة" disabled={busy === m.id} onClick={() => act("message", m.id, "approved")}>
                {I.ok}
              </button>
              <button className="icon-btn quiet del" title="رفض" disabled={busy === m.id} onClick={() => act("message", m.id, "rejected")}>
                {I.no}
              </button>
            </div>
          </article>
        ))}
        {messages.length === 0 && <div className="ph-box">مفيش دعوات قيد المراجعة.</div>}
      </div>
    </>
  );
}
