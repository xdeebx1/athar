import "./globals.css";

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://athar-ten-indol.vercel.app";

export const metadata = {
  metadataBase: new URL(SITE),
  title: {
    default: "أثر — مساحة لذكرى من نحب",
    template: "%s — أثر"
  },
  description: "مساحة هادئة نحفظ فيها صور من أحببنا وأسماءهم وحكاياتهم، ويبقى الدعاء لهم أثرًا لا ينقطع.",
  applicationName: "أثر",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icon-192.png", type: "image/png", sizes: "192x192" },
      { url: "/icon-512.png", type: "image/png", sizes: "512x512" }
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }]
  },
  manifest: "/manifest.webmanifest",
  openGraph: {
    type: "website",
    locale: "ar_EG",
    siteName: "أثر",
    title: "أثر — مساحة لذكرى من نحب",
    description: "مساحة هادئة نحفظ فيها صور من أحببنا وأسماءهم وحكاياتهم، ويبقى الدعاء لهم أثرًا لا ينقطع.",
    url: SITE,
    images: [{ url: "/og/athar.png", width: 1200, height: 630, alt: "أثر" }]
  },
  twitter: {
    card: "summary_large_image",
    title: "أثر — مساحة لذكرى من نحب",
    description: "مساحة هادئة نحفظ فيها صور من أحببنا وأسماءهم وحكاياتهم.",
    images: ["/og/athar.png"]
  }
};

export const viewport = {
  themeColor: "#141310"
};

export default function RootLayout({ children }) {
  return (
    <html lang="ar" dir="rtl">
      <body>{children}</body>
    </html>
  );
}
