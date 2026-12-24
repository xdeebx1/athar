import Header from "../components/Header";
import Footer from "../components/Footer";

export const metadata = { title: "عن أثر" };

export default function About() {
  return (
    <>
      <Header active="about" />
      <main>
        <section className="view active">
          <div className="about-wrap">
            <p className="eyebrow">عن أثر</p>
            <h1>لماذا أثر؟</h1>
            <p>
              كل من رحل عنا ترك شيئًا: كلمة، عادة، طبقًا في العيد، أو طريقة في النظر إلى الحياة. أثر مكان
              لحفظ هذا الشيء، وتذكّر صاحبه بالدعاء.
            </p>
            <p>
              الصفحة مجانية بالكامل، ولا تحتاج إلى تسجيل. أضف اسمًا وصورة، واجعل لكل من تحب صدقة جارية يدعو
              بها زائرو الموقع.
            </p>
            <p>
              كل إضافة تُراجع قبل النشر، حفاظًا على حرمة الأسماء والصور.
            </p>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
