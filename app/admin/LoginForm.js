"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginForm() {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const router = useRouter();

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ password })
    });
    setBusy(false);
    if (res.ok) {
      router.refresh();
    } else {
      const j = await res.json().catch(() => ({}));
      setError(j.error || "كلمة السر غلط");
    }
  };

  return (
    <form className="login-box" onSubmit={submit}>
      <h1>لوحة الإدارة</h1>
      <p>الصفحة دي لصاحب الموقع بس.</p>
      <div className="field">
        <label htmlFor="pw">كلمة السر</label>
        <input
          id="pw"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="current-password"
          required
        />
      </div>
      {error && <p className="form-error">{error}</p>}
      <button className="btn solid" type="submit" disabled={busy}>
        {busy ? "…" : "دخول"}
      </button>
    </form>
  );
}
