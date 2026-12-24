const AR = "٠١٢٣٤٥٦٧٨٩";
export const ar = (v) => String(v).replace(/[0-9]/g, (d) => AR[+d]);
export const num = (n) => ar(Number(n || 0).toLocaleString("en-US"));
export const yearsOf = (p) =>
  p.birth && p.death ? `${ar(p.birth)} — ${ar(p.death)}` : p.death ? ar(p.death) : "";
export const FEMALE_RELS = ["أم", "جدّة", "أخت", "عمّة / خالة", "زوجة", "بنت", "ابنة", "خالة", "عمّة"];
export const isMale = (p) => (p.gender ? p.gender === "m" : !FEMALE_RELS.includes(p.rel));
export const DEF_BIO_M =
  "كان له أثر في حياة من حوله، وذكراه باقية في قلوب من أحبوه. هذه المساحة لتسجيل نبذة عن حياته يكتبها من يعرفه.";
export const DEF_BIO_F =
  "كان لها أثر في حياة من حولها، وذكراها باقية في قلوب من أحبوه. هذه المساحة لتسجيل نبذة عن حياتها يكتبها من يعرفها.";
export const DEF_STORY_M =
  "هذه المساحة لحكاية حياته كما يرويها من عرفه: المواقف الصغيرة، والكلمات التي لا تُنسى، والتفاصيل التي تجعل الذكرى قريبة. تُكتب الحكاية هنا وتبقى محفوظة لمن يأتي بعد.";
export const DEF_STORY_F =
  "هذه المساحة لحكاية حياتها كما يرويها من عرفها: المواقف الصغيرة، والكلمات التي لا تُنسى، والتفاصيل التي تجعل الذكرى قريبة. تُكتب الحكاية هنا وتبقى محفوظة لمن يأتي بعد.";
