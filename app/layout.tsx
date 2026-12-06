import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { Heebo } from "next/font/google";
import "@/src/marketing/shahar/marketing-base.css";
import "@/src/marketing/shahar/shahar.css";

// SBS Games sets the system sans; Heebo is the Hebrew stand-in.
const brandFont = Heebo({
  subsets: ["hebrew", "latin"],
  weight: ["400", "600", "700", "800"],
  variable: "--shahar-font",
  display: "swap",
});

export const metadata: Metadata = {
  // Canonical deploy origin (resolves OG/twitter image URLs). Reslugs with the site.
  metadataBase: new URL("https://bar-for-shahar.vercel.app"),
  title: "בר משה, בשביל שחר בר",
  description:
    "בילדר AI ומפתח Full-stack: משחקים, כלים ומוצרים שבניתי, בעמוד אחד בשביל שחר.",
  // Private application page, never index it.
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: "#eef5f9",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="he" dir="rtl" className={brandFont.variable}>
      <body>
        {/* Visit beacon: reports one hit per session to the bar-for-companies
            gallery. data-bar-for-id is re-slugged by new-bar-for.mjs. */}
        <Script
          src="https://bar-for-companies.vercel.app/track.js"
          data-bar-for-id="shahar"
          strategy="afterInteractive"
        />
        {children}
      </body>
    </html>
  );
}
