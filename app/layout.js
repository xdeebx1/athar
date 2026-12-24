import "./globals.css";

export const metadata = {
  title: "أثر — مساحة لذكرى من نحب",
  description: "مساحة هادئة نحفظ فيها صور من أحببنا وأسماءهم وحكاياتهم، ويبقى الدعاء لهم أثرًا لا ينقطع."
};

export default function RootLayout({ children }) {
  return (
    <html lang="ar" dir="rtl">
      <body>{children}</body>
    </html>
  );
}
