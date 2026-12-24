"use client";
import { useState } from "react";
import { ar, num } from "../../lib/fmt";

const DHIKR = (male) => [
  { t: "سُبْحَانَ اللهِ", n: 33 },
  { t: "لَا إِلَٰهَ إِلَّا اللهُ", n: 100 },
  {
    t: male ? "اللَّهُمَّ ارْحَمْهُ وَاغْفِرْ لَهُ" : "اللَّهُمَّ ارْحَمْهَا وَاغْفِرْ لَهَا",
    n: 1
  },
  {
    t: male ? "اللَّهُمَّ اجْعَلْ قَبْرَهُ رَوْضَةً" : "اللَّهُمَّ اجْعَلْ قَبْرَهَا رَوْضَةً",
    n: 1
  }
];
const CIRC = 2 * Math.PI * 92;

export default function Tasbih({ personId, initial, male, children }) {
  const [total, setTotal] = useState(initial || 0);
  const [idx, setIdx] = useState(0);
  const [session, setSession] = useState(0);
  const [hist, setHist] = useState([]);
  const [toast, setToast] = useState("");
  const dhikr = DHIKR(male);
  const target = dhikr[idx].n;
  const pron = male ? "له" : "لها";
  const poss = male ? "رصيده" : "رصيدها";

  const send = (n) =>
    fetch("/api/tasbih", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ id: personId, n })
    }).catch(() => {});

  const flash = (m) => {
    setToast(m);
    setTimeout(() => setToast(""), 2400);
  };

  const tap = () => {
    const next = session >= target ? 1 : session + 1;
    setHist((h) => [...h, session]);
    setSession(next);
    setTotal((t) => t + 1);
    send(1);
    if (next === target) flash("تمّت الدورة — تقبّل الله");
  };

  const undo = () => {
    if (!hist.length) return;
    const prev = hist[hist.length - 1];
    setHist((h) => h.slice(0, -1));
    setSession(prev);
    setTotal((t) => Math.max(0, t - 1));
    send(-1);
  };

  const reset = () => {
    setSession(0);
    setHist([]);
  };

  const offset = CIRC * (1 - Math.min(session / target, 1));

  return (
    <section className="tasbih-card" id="tasbih">
      <div className="tc-head">
        <div>
          <h2>أهدِ {male ? "له" : "لها"} تسبيحة</h2>
          <p>كل تسبيحة تُكتب صدقة جارية {pron}، وتُضاف إلى {poss} في هذه الصفحة.</p>
        </div>
        <div className="tc-total">
          <b>{num(total)}</b>
          <span>تسبيحة أُهديت {male ? "له" : "لها"}</span>
        </div>
      </div>

      <div className="tc-body">
        <div className="tc-left">
          <div className="dhikr-select" role="group" aria-label="اختر الذكر">
            {dhikr.map((d, i) => (
              <button
                key={i}
                aria-pressed={i === idx}
                onClick={() => {
                  setIdx(i);
                  setSession(0);
                  setHist([]);
                }}
              >
                {d.t}
              </button>
            ))}
          </div>
          <div className="ring-wrap">
            <svg viewBox="0 0 200 200" aria-hidden="true">
              <circle className="track" cx="100" cy="100" r="92" />
              <circle
                className="progress"
                cx="100"
                cy="100"
                r="92"
                style={{ strokeDasharray: CIRC, strokeDashoffset: offset }}
              />
            </svg>
            <div className="count">
              <output>{ar(session)}</output>
              <small>{target === 1 ? "دعوة" : `من ${ar(target)}`}</small>
            </div>
          </div>
          <button className="tap" onClick={tap}>سبّح</button>
          <div className="tap-row">
            <button onClick={undo}>تراجع</button>
            <button onClick={reset}>إعادة الضبط</button>
          </div>
        </div>
        <div className="tc-right">
          <h3>دعوات المحبين</h3>
          {children}
        </div>
      </div>
      <div className={`toast${toast ? " show" : ""}`} role="status">{toast}</div>
    </section>
  );
}
