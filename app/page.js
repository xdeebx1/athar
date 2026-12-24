import Link from "next/link";
import Header from "./components/Header";
import Footer from "./components/Footer";
import Frame from "./components/Frame";
import { listPeople, stats } from "../lib/db";
import { num, yearsOf } from "../lib/fmt";

export const dynamic = "force-dynamic";

const GROUPS = {
  all: () => true,
  family: (p) => ["أب", "أم", "جدّ", "جدّة", "أخ", "أخت", "عمّ / خال", "عمّة / خالة"].includes(p.rel),
  neighbors: (p) => p.rel === "جار",
  friends: (p) => ["صديق", "معلّم"].includes(p.rel)
};

export default async function Home({ searchParams }) {
  const sp = await searchParams;
  const tab = GROUPS[sp?.tab] ? sp.tab : "all";
  const all = await listPeople({ status: "approved" });
  const people = all.filter(GROUPS[tab]);
  const s = await stats();
  const chips = [
    ["all", "الكل"],
    ["family", "العائلة"],
    ["neighbors", "الجيران"],
    ["friends", "الأصدقاء"]
  ];

  return (
    <>
      <Header active="feed" />
      <main>
        <section className="view active">
          <div className="hero">
            <div className="orn">
              <span className="l" />
              <svg className="star" viewBox="0 0 40 40" aria-hidden="true">
                <g fill="none" stroke="#B98A3C" strokeWidth="1.4">
                  <rect x="9" y="9" width="22" height="22" />
                  <rect x="9" y="9" width="22" height="22" transform="rotate(45 20 20)" />
                </g>
                <circle cx="20" cy="20" r="2.4" fill="#B98A3C" />
              </svg>
              <span className="r" />
            </div>
            <p className="eyebrow">صدقة جارية</p>
            <h1>الأثر الطيب لا يرحل</h1>
            <p className="lede">
              مساحة هادئة نحفظ فيها صور من أحببنا وأسماءهم وحكاياتهم، ويبقى الدعاء لهم أثرًا لا ينقطع.
            </p>
            <div className="cta-row">
              <Link className="btn solid" href="/add">أضف ذكرى جديدة</Link>
              <Link className="btn ghost" href="/search">ابحث عن شخص</Link>
            </div>
            <div className="hero-stats">
              <span>
                <b>{num(s.people)}</b> أسماء محفوظة
              </span>
              {s.tasbih > 0 && (
                <>
                  <i />
                  <span>
                    <b>{num(s.tasbih)}</b> تسبيحة مُهداة
                  </span>
                </>
              )}
            </div>
          </div>

          <div className="feed-head">
            <h2>ذكريات</h2>
            <div className="chips">
              {chips.map(([key, label]) => (
                <Link key={key} href={key === "all" ? "/" : `/?tab=${key}`} className={`chip${tab === key ? " on" : ""}`}>
                  {label}
                </Link>
              ))}
            </div>
          </div>

          <div className="grid" id="feed-grid">
            {people.map((p) => (
              <Link className="card" href={`/p/${p.id}`} key={p.id} aria-label={`${p.name}${yearsOf(p) ? " — " + yearsOf(p) : ""}`}>
                <Frame photo={p.photo_url} name={p.name} withPlate />
              </Link>
            ))}
            {people.length === 0 && (
              <div className="ph-box">لا توجد أسماء في هذا القسم بعد.</div>
            )}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
