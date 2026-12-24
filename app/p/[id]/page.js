import fs from "node:fs";
import path from "node:path";
import Link from "next/link";
import { notFound } from "next/navigation";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import Frame from "../../components/Frame";
import ShareRow from "../../components/ShareRow";
import Tasbih from "../../components/Tasbih";
import MessageForm from "../../components/MessageForm";
import { getPerson, listPhotos, listMessages } from "../../../lib/db";
import { ar, num, yearsOf, isMale, DEF_BIO_M, DEF_BIO_F, DEF_STORY_M, DEF_STORY_F } from "../../../lib/fmt";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }) {
  const { id } = await params;
  const p = await getPerson(id);
  if (!p) return { title: "أثر" };
  const own = path.join(process.cwd(), "public", "og", `${id}.png`);
  const og = fs.existsSync(own) ? `/og/${id}.png` : p.photo_url || "/og/athar.png";
  const desc = p.bio || "مساحة لذكرى " + p.name + " — صوره ودعاء من يحبه.";
  return {
    title: p.name,
    description: desc,
    openGraph: {
      title: p.name,
      description: desc,
      type: "profile",
      url: `/p/${id}`,
      images: [{ url: og, width: 1200, height: 630, alt: p.name }]
    },
    twitter: { card: "summary_large_image", title: p.name, description: desc, images: [og] }
  };
}


export default async function PersonPage({ params }) {
  const { id } = await params;
  const p = await getPerson(id);
  if (!p || p.status !== "approved") notFound();

  const male = isMale(p);
  const years = yearsOf(p);
  const bio = p.bio || (male ? DEF_BIO_M : DEF_BIO_F);
  const story = p.story && p.story.length ? p.story : [male ? DEF_STORY_M : DEF_STORY_F];
  const moments = Array.isArray(p.moments) ? p.moments : [];
  const extras = (await listPhotos(p.id)).filter((ph) => ph.url !== p.photo_url);
  const messages = await listMessages(p.id);

  return (
    <>
      <Header active="feed" />
      <main>
        <section className="view active">
          <div className="profile-bar">
            <Link className="back" href="/">← الرئيسية</Link>
            <ShareRow personId={p.id} name={p.name} />
          </div>

          <div className="profile-top">
            <Frame photo={p.photo_url} name={p.name} cls="pframe" />
            <div className="ptext">
              <p className="eyebrow">{p.rel || "ذكرى"}{p.city ? " · " + p.city : ""}</p>
              <h1>{p.name}</h1>
              <div className="dates">
                {years ? (
                  <>
                    {p.birth ? <span>{ar(p.birth)}</span> : null}
                    {p.birth && p.death ? <em>—</em> : null}
                    {p.death ? <span>{ar(p.death)}</span> : null}
                  </>
                ) : (
                  <span className="quiet">لم تُسجَّل سنوات الميلاد والوفاة بعد</span>
                )}
              </div>
              <p className={`bio${p.bio ? "" : " soft"}`}>{bio}</p>
              <div className="actions">
                <a className="btn solid" href="#tasbih">أهدِ {male ? "له" : "لها"} تسبيحة</a>
              </div>
            </div>
          </div>

          <Tasbih personId={p.id} initial={p.tasbih || 0} male={male}>
            {messages.length ? (
              messages.map((m) => (
                <div className="message" key={m.id}>
                  <p>{m.body}</p>
                  <footer>{m.who || "زائر"}</footer>
                </div>
              ))
            ) : (
              <div className="empty-mini">لم يُكتب شيء بعد — كن أول من يترك دعوة.</div>
            )}
            <MessageForm personId={p.id} />
          </Tasbih>

          <section className="section">
            <h2>{male ? "حكايته" : "حكايتها"}</h2>
            <div className={`prose${p.story && p.story.length ? "" : " soft"}`}>
              {story.map((s, i) => (
                <p key={i}>{s}</p>
              ))}
            </div>
          </section>

          <section className="section">
            <h2>لحظات</h2>
            {moments.length ? (
              <div className="moments">
                {moments.map((m, i) => (
                  <article className="moment" key={i}>
                    {m.year ? <time>{ar(m.year)}</time> : null}
                    {m.title ? <h4>{m.title}</h4> : null}
                    {m.body ? <p>{m.body}</p> : null}
                  </article>
                ))}
              </div>
            ) : (
              <div className="ph-box">لم تُضَف لحظات بعد.</div>
            )}
          </section>

          <section className="section">
            <h2>صور</h2>
            {extras.length ? (
              <div className="photos">
                {extras.map((g, i) => (
                  <div className="ph" key={g.id}>
                    <Frame photo={g.url} name={p.name} cls="gframe" alt={`صورة ${i + 1}`} />
                    <span>{g.caption || `صورة ${ar(i + 1)}`}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="ph-box">لم تُضَف صور بعد.</div>
            )}
          </section>
        </section>
      </main>
      <Footer />
    </>
  );
}
