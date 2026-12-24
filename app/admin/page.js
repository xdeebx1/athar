import Header from "../components/Header";
import Footer from "../components/Footer";
import LoginForm from "./LoginForm";
import AdminClient from "./AdminClient";
import LogoutButton from "./LogoutButton";
import { isAdmin } from "../../lib/auth";
import { listPeople, listPendingMessages, listPhotos } from "../../lib/db";

export const dynamic = "force-dynamic";
export const metadata = { title: "لوحة الإدارة — أثر", robots: { index: false } };

export default async function AdminPage() {
  const ok = await isAdmin();
  if (!ok) {
    return (
      <>
        <Header active="none" />
        <main>
          <section className="view active">
            <LoginForm />
          </section>
        </main>
        <Footer />
      </>
    );
  }
  const people = await listPeople({ status: "all" });
  const messages = await listPendingMessages();
  const albums = {};
  for (const p of people) albums[p.id] = await listPhotos(p.id);
  return (
    <>
      <Header active="none" />
      <main>
        <section className="view active">
          <div className="admin-wrap">
            <div className="admin-head">
              <h1>لوحة الإدارة</h1>
              <LogoutButton />
            </div>
            <AdminClient people={people} messages={messages} albums={albums} />
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
