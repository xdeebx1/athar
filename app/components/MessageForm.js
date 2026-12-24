"use client";
import { useState } from "react";

export default function MessageForm({ personId }) {
  const [who, setWho] = useState("");
  const [body, setBody] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!body.trim()) return;
    setBusy(true);
    const res = await fetch("/api/messages", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ personId, who, body })
    });
    setBusy(false);
    if (res.ok) {
      setBody("");
      setWho("");
      setMsg("شكرًا — دعوتك قيد المراجعة وتظهر قريبًا.");
    } else {
      setMsg("تعذّر الإرسال، جرّب تاني.");
    }
    setTimeout(() => setMsg(""), 4000);
  };

  return (
    <form className="write" onSubmit={submit}>
      <input
        className="who"
        value={who}
        onChange={(e) => setWho(e.target.value)}
        placeholder="اسمك (اختياري)"
        aria-label="اسمك"
      />
      <textarea
        value={body}
        onChange={(e) => setBody(e.target.value)}
        placeholder="اكتب دعوة أو ذكرى…"
        required
      />
      <div className="row">
        <small>{msg || "تظهر بعد المراجعة."}</small>
        <button className="btn solid" type="submit" disabled={busy}>
          {busy ? "…" : "أرسل"}
        </button>
      </div>
    </form>
  );
}
