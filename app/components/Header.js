import Link from "next/link";

export default function Header({ active = "feed" }) {
  const item = (key, href, label) => (
    <Link href={href} aria-current={active === key ? "page" : undefined}>
      {label}
    </Link>
  );
  return (
    <header className="top">
      <div className="top-inner">
        <Link className="brand" href="/">أثر</Link>
        <nav className="main" aria-label="التنقل الرئيسي">
          {item("feed", "/", "الرئيسية")}
          {item("search", "/search", "بحث")}
          {item("about", "/about", "عن أثر")}
          <Link href="/add" className="btn-add" aria-current={active === "add" ? "page" : undefined}>إضافة شخص</Link>
        </nav>
      </div>
    </header>
  );
}
