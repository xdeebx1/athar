"use client";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";

const RELS = ["جدّ", "جدّة", "أب", "أم", "أخ", "أخت", "عمّ / خال", "عمّة / خالة", "جار", "صديق", "معلّم", "أخرى"];
const FEMALE_RELS = ["أم", "جدّة", "أخت", "عمّة / خالة"];

export default function PersonEditor({ person, album = [] }) {
  const router = useRouter();
  const [f, setF] = useState({
    name: person.name || "",
    rel: person.rel || "",
    city: person.city || "",
    birth: person.birth || "",
    death: person.death || "",
    bio: person.bio || "",
    story: (person.story || []).join("\n\n"),
    moments: person.moments || []
  });
  const [busy, setBusy] = useState("");
  const [msg, setMsg] = useState("");
  const [preview, setPreview] = useState(person.photo_url || "");
  const mainRef = useRef(null);
  const albumRef = useRef(null);

  const set = (k, v) => setF((s) => ({ ...s, [k]: v }));
  const setMoment = (i, k, v) =>
    setF((s) => {
      const m = s.moments.slice();
      m[i] = { ...m[i], [k]: v };
      return { ...s, moments: m };
    });

  const save = async () => {
    if (!f.name.trim()) {
      setMsg("الاسم مطلوب");
      return;
    }
    setBusy("save");
    setMsg("");
    const res = await fetch(`/api/people/${person.id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ ...f, moments: f.moments.filter((m) => m.title || m.body || m.year) })
    });
    setBusy("");
    if (res.ok) {
      setMsg("اتحفظ ونُشر فورًا");
      router.refresh();
    } else {
      const j = await res.json().catch(() => ({}));
      setMsg(j.error || "تعذّر الحفظ");
    }
  };

  const changeMain = async (file) => {
    if (!file) return;
    setBusy("main");
    setMsg("");
    setPreview(URL.createObjectURL(file));
    const fd = new FormData();
    fd.append("photo", file);
    const res = await fetch(`/api/people/${person.id}/main-photo`, { method: "POST", body: fd });
    setBusy("");
    if (res.ok) {
      setMsg("الصورة الأساسية اتغيّرت");
      router.refresh();
    } else {
      const j = await res.json().catch(() => ({}));
      setMsg(j.error || "تعذّر تغيير الصورة");
    }
  };

  const addAlbum = async (files) => {
    if (!files || !files.length) return;
    setBusy("album");
    const fd = new FormData();
    for (const x of files) fd.append("photos", x);
    await fetch(`/api/people/${person.id}/photos`, { method: "POST", body: fd });
    setBusy("");
    router.refresh();
  };

  const delAlbum = async (photoId) => {
    setBusy("album");
    await fetch(`/api/people/${person.id}/photos?photoId=${encodeURIComponent(photoId)}`, { method: "DELETE" });
    setBusy("");
    router.refresh();
  };

  return (
    <div className="ae">
      <div className="ae-head">
        <strong>تعديل بيانات {person.name}</strong>
        <span className={`pill ${person.status}`}>
          {person.status === "approved" ? "منشور" : person.status === "rejected" ? "مرفوض" : "قيد المراجعة"}
        </span>
      </div>

      <div className="ae-photo">
        <div className="ae-photo-preview">
          {preview ? <img src={preview} alt="" /> : <span>مفيش صورة</span>}
        </div>
        <div className="ae-photo-actions">
          <button className="btn ghost sm" type="button" disabled={busy === "main"} onClick={() => mainRef.current?.click()}>
            {busy === "main" ? "بيغيّر…" : "تغيير الصورة الأساسية"}
          </button>
          <input ref={mainRef} type="file" accept="image/*" hidden onChange={(e) => changeMain(e.target.files?.[0])} />
          <small>الصورة القديمة بتنزل الألبوم تلقائيًا.</small>
        </div>
      </div>

      <div className="ae-grid">
        <div className="field">
          <label>الاسم</label>
          <input value={f.name} onChange={(e) => set("name", e.target.value)} />
        </div>
        <div className="field">
          <label>صلة القرابة</label>
          <input list="rel-list" value={f.rel} onChange={(e) => set("rel", e.target.value)} />
          <datalist id="rel-list">
            {RELS.map((r) => (
              <option key={r} value={r} />
            ))}
          </datalist>
        </div>
        <div className="field">
          <label>المدينة</label>
          <input value={f.city} onChange={(e) => set("city", e.target.value)} />
        </div>
        <div className="field">
          <label>سنة الميلاد</label>
          <input value={f.birth} onChange={(e) => set("birth", e.target.value)} inputMode="numeric" />
        </div>
        <div className="field">
          <label>سنة الوفاة</label>
          <input value={f.death} onChange={(e) => set("death", e.target.value)} inputMode="numeric" />
        </div>
      </div>

      <div className="field">
        <label>النبذة</label>
        <textarea value={f.bio} onChange={(e) => set("bio", e.target.value)} />
      </div>

      <div className="field">
        <label>
          الحكاية <span className="hint">سيب سطر فاضي بين كل فقرة</span>
        </label>
        <textarea value={f.story} onChange={(e) => set("story", e.target.value)} />
      </div>

      <div className="ae-moments">
        <div className="ae-moments-head">
          <strong>لحظات</strong>
          <button
            className="btn ghost sm"
            type="button"
            onClick={() => setF((s) => ({ ...s, moments: [...s.moments, { year: "", title: "", body: "" }] }))}
          >
            + أضف لحظة
          </button>
        </div>
        {f.moments.length === 0 && <small className="hint">مفيش لحظات مضافة.</small>}
        {f.moments.map((m, i) => (
          <div className="ae-moment" key={i}>
            <input
              className="ae-year"
              placeholder="السنة"
              value={m.year || ""}
              onChange={(e) => setMoment(i, "year", e.target.value)}
            />
            <input placeholder="العنوان" value={m.title || ""} onChange={(e) => setMoment(i, "title", e.target.value)} />
            <textarea placeholder="التفاصيل" value={m.body || ""} onChange={(e) => setMoment(i, "body", e.target.value)} />
            <button
              className="icon-btn quiet"
              type="button"
              title="مسح اللحظة"
              onClick={() => setF((s) => ({ ...s, moments: s.moments.filter((_, j) => j !== i) }))}
            >
              ✕
            </button>
          </div>
        ))}
      </div>

      <div className="ae-album">
        <div className="ae-moments-head">
          <strong>صور الألبوم ({album.length})</strong>
          <button className="btn ghost sm" type="button" disabled={busy === "album"} onClick={() => albumRef.current?.click()}>
            + أضف صور
          </button>
          <input ref={albumRef} type="file" accept="image/*" multiple hidden onChange={(e) => addAlbum(e.target.files)} />
        </div>
        {album.length === 0 ? (
          <small className="hint">مفيش صور في الألبوم.</small>
        ) : (
          <div className="ae-album-grid">
            {album.map((ph) => (
              <div className="ae-album-item" key={ph.id}>
                <img src={ph.url} alt="" />
                <button className="ae-del" type="button" title="مسح الصورة" onClick={() => delAlbum(ph.id)}>
                  ✕
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="ae-foot">
        <button className="btn solid sm" type="button" disabled={busy === "save"} onClick={save}>
          {busy === "save" ? "بيحفظ…" : "حفظ ونشر"}
        </button>
        {msg && <small className="ae-msg">{msg}</small>}
      </div>
    </div>
  );
}
