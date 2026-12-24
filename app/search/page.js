import Link from "next/link";
import Header from "../components/Header";
import Footer from "../components/Footer";
import Frame from "../components/Frame";
import { searchPeople } from "../../lib/db";
import { num, yearsOf } from "../../lib/fmt";

export const dynamic = "force-dynamic";

export default async function Search({ searchParams }) {
  const sp = await searchParams;
  const q = (sp?.q || "").toString();
  const list = await searchPeople(q);

  return (
    <>
      <Header active="search" />
      <main>
        <section className="view active">
          <div className="search-wrap">
            <form className="search-box" action="/search" method="get">
              <svg viewBox="0 0 24 24" aria-hidden="true" className="mag">
                <circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" strokeWidth="1.6" />
                <path d="M16.5 16.5 21 21" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
              <input
                className="search-field"
                id="q"
                name="q"
                defaultValue={q}
                placeholder="اكتب الاسم…"
                autoComplete="off"
                aria-label="ابحث بالاسم"
              />
              <button className="btn solid" type="submit">ابحث</button>
            </form>
            <p className="search-meta">
              {q ? (
                list.length ? (
                  <>
                    <b>{num(list.length)}</b> نتيجة لـ «{q}»
                  </>
                ) : (
                  ""
                )
              ) : (
                <>
                  كل الأسماء — <b>{num(list.length)}</b> ذكرى
                </>
              )}
            </p>
          </div>

          <div className="results">
            {list.map((p) => (
              <Link className="result" href={`/p/${p.id}`} key={p.id}>
                <Frame photo={p.photo_url} name={p.name} cls="thumb" />
                <div className="rt">
                  <strong>{p.name}</strong>
                  {(yearsOf(p) || p.city || p.rel) && (
                    <small>
                      {yearsOf(p)}
                      {p.city ? <> <i /> {p.city}</> : null}
                      {p.rel ? <> <i /> {p.rel}</> : null}
                    </small>
                  )}
                </div>
                <span className="ropen">افتح الصفحة ←</span>
              </Link>
            ))}
            {list.length === 0 && q && (
              <div className="empty">
                <h3>لا توجد نتائج لـ «{q}»</h3>
                <p>تأكد من كتابة الاسم، أو أضف هذا الشخص إلى أثر.</p>
                <Link className="btn solid" href="/add">أضف ذكرى جديدة</Link>
              </div>
            )}
            {list.length > 0 && (
              <div className="search-cta">
                لم تجد من تبحث عنه؟
                <Link className="btn ghost" href="/add">أضف ذكرى جديدة</Link>
              </div>
            )}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
