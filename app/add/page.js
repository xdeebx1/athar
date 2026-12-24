import Header from "../components/Header";
import Footer from "../components/Footer";
import AddForm from "./AddForm";

export const metadata = { title: "إضافة شخص — أثر" };

export default function AddPage() {
  return (
    <>
      <Header active="add" />
      <main>
        <section className="view active">
          <AddForm />
        </section>
      </main>
      <Footer />
    </>
  );
}
