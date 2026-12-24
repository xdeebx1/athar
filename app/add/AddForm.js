"use client";
import { useRef, useState } from "react";
import Link from "next/link";
import { DEF_BIO_M, DEF_BIO_F, FEMALE_RELS } from "../../lib/fmt";


export default function AddForm() {
  const [preview, setPreview] = useState("");
  const [rel, setRel] = useState("جدّ");
  const [gender, setGender] = useState("m");
  const [genderTouched, setGenderTouched] = useState(false);
  const [bio, setBio] = useState(DEF_BIO_M);
  const [bioTouched, setBioTouched] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const fileRef = useRef(null);
  const formRef = useRef(null);

  const onRel = (v) => {
    setRel(v);
    const fem = FEMALE_RELS.includes(v);
    if (!genderTouched) setGender(fem ? "f" : "m");
    if (!bioTouched || bio === DEF_BIO_M || bio === DEF_BIO_F) {
      setBio(fem ? DEF_BIO_F : DEF_BIO_M);
    }
  };

  const onGender = (v) => {
    setGender(v);
    setGenderTouched(true);
    if (!bioTouched || bio === DEF_BIO_M || bio === DEF_BIO_F) {
      setBio(v === "f" ? DEF_BIO_F : DEF_BIO_M);
    }
  };

  const onFile = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const r = new FileReader();
    r.onload = () => setPreview(String(r.result));
    r.readAsDataURL(f);
  };

  const submit = async (e) => {
    e.preventDefault();
    const form = formRef.current;
    const name = form.name.value.trim();
    if (!name) {
      setError("الاسم مطلوب");
      form.name.focus();
      return;
    }
    setBusy(true);
    setError("");
    const fd = new FormData(form);
    fd.set("bio", bio);
    fd.set("gender", gender);
    const res = await fetch("/api/people", { method: "POST", body: fd });
    setBusy(false);
    if (res.ok) {
      setDone(true);
    } else {
      const j = await res.json().catch(() => ({}));
      setError(j.error || "تعذّر الحفظ، جرّب تاني.");
    }
  };

  if (done) {
    return (
      <div className="form-wrap">
        <div className="done-box">
          <h1>تم الإرسال</h1>
          <p>الإضافة وصلت وهي قيد المراجعة، وتظهر في الموقع بعد الموافقة عليها.</p>
          <div className="form-actions">
            <Link className="btn solid" href="/">الرئيسية</Link>
            <Link className="btn ghost" href="/add">إضافة شخص آخر</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="form-wrap">
      <div className="form-head">
        <p className="eyebrow">ذكرى جديدة</p>
        <h1>إضافة شخص</h1>
        <p className="sub">صورة، اسم، وحكاية قصيرة… وتبقى الذكرى صدقة جارية له.</p>
        <p className="form-legend">
          الحقول المعلَّمة <em className="tag req">مطلوب</em> لازم تتكتب، والباقي{" "}
          <em className="tag opt">اختياري</em> — سيبها فاضية لو مش عارفها.
        </p>
      </div>

      <form className="person" ref={formRef} onSubmit={submit}>
        <div className="upload-row">
          <label className="upload" htmlFor="f-photo">
            <div className={`frame uph${preview ? " has" : ""}`}>
              <div className="inner">
                {preview ? <img src={preview} alt="معاينة الصورة" /> : <span className="plus">+</span>}
                <span className="edge" aria-hidden="true" />
              </div>
            </div>
            <div className="up-txt">
              <strong>
                صورة الشخص <em className="tag opt">اختياري</em>
              </strong>
              <span>اسحب الصورة هنا أو اضغط للاختيار</span>
              <small>تظهر جوه الإطار الذهبي بالحافة السودا · JPG أو PNG — حتى ٨ ميجابايت</small>
              <small className="up-note">من غير صورة؟ تظهر صورة فاضية هادية في مكانها.</small>
            </div>
            <input id="f-photo" name="photo" type="file" accept="image/*" hidden onChange={onFile} />
          </label>
        </div>

        <div className="field">
          <label htmlFor="f-name">
            الاسم الكامل <em className="tag req">مطلوب</em>
          </label>
          <input id="f-name" name="name" required placeholder="مثال: سعاد عبد الرحمن" />
        </div>

        <div className="two">
          <div className="field">
            <label htmlFor="f-birth">
              سنة الميلاد <em className="tag opt">اختياري</em>
            </label>
            <input id="f-birth" name="birth" inputMode="numeric" placeholder="١٩٤٨" />
          </div>
          <div className="field">
            <label htmlFor="f-death">
              سنة الوفاة <em className="tag opt">اختياري</em>
            </label>
            <input id="f-death" name="death" inputMode="numeric" placeholder="٢٠١٩" />
          </div>
        </div>

        <div className="two">
          <div className="field">
            <label htmlFor="f-rel">
              صلة القرابة <em className="tag opt">اختياري</em>
            </label>
            <select id="f-rel" name="rel" value={rel} onChange={(e) => onRel(e.target.value)}>
              <option>أب</option>
              <option>أم</option>
              <option>جدّ</option>
              <option>جدّة</option>
              <option>أخ</option>
              <option>أخت</option>
              <option>عمّ / خال</option>
              <option>عمّة / خالة</option>
              <option>جار</option>
              <option>صديق</option>
              <option>معلّم</option>
              <option>أخرى</option>
            </select>
          </div>
          <div className="field">
            <label htmlFor="f-gender">النوع</label>
            <select id="f-gender" name="gender" value={gender} onChange={(e) => onGender(e.target.value)}>
              <option value="m">ذكر</option>
              <option value="f">أنثى</option>
            </select>
          </div>
        </div>

        <div className="field">
          <label htmlFor="f-city">
            المدينة <em className="tag opt">اختياري</em>
          </label>
          <input id="f-city" name="city" placeholder="الإسكندرية" />
        </div>

        <div className="field">
          <label htmlFor="f-bio">
            نبذة قصيرة <em className="tag opt">اختياري</em>
          </label>
          <textarea
            id="f-bio"
            name="bio"
            rows={4}
            value={bio}
            onChange={(e) => {
              setBio(e.target.value);
              setBioTouched(true);
            }}
          />
          <span className="hint">
            النص الافتراضي جاهز جوه الخانة — عدّله أو سيبه زي ما هو، ويظهر تحت الاسم في صفحته.
          </span>
        </div>

        <div className="field">
          <label htmlFor="f-photos">
            صور إضافية للألبوم <em className="tag opt">اختياري</em>
          </label>
          <input id="f-photos" name="photos" type="file" accept="image/*" multiple className="file-plain" />
          <span className="hint">زي صورة الفاتحة أو صورة قديمة — تظهر في قسم «صور» في صفحته.</span>
        </div>

        <div className="field">
          <label htmlFor="f-privacy">من يستطيع رؤية الصفحة؟</label>
          <select id="f-privacy" name="privacy" defaultValue="public">
            <option value="public">أي زائر للمنصة</option>
            <option value="family">العائلة والأصدقاء المعتمدون</option>
            <option value="me">أنا فقط</option>
          </select>
          <span className="hint">الطلب بيظهر للأدمن وقت المراجعة.</span>
        </div>

        {error && <p className="form-error">{error}</p>}

        <div className="form-actions">
          <button className="btn solid" type="submit" disabled={busy}>
            {busy ? "…جارٍ الحفظ" : "حفظ الذكرى"}
          </button>
          <Link className="btn ghost" href="/">إلغاء</Link>
        </div>
        <p className="privacy">تُراجع المساهمات قبل النشر، ويمكن طلب إزالتها في أي وقت.</p>
      </form>
    </div>
  );
}
