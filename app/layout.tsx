import type { Metadata } from "next";
import { Source_Sans_3 } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import "./salus-cinematic.css";
import "./salus-statue.css";
import "./salus-library.css";
import "./salus-practice-about.css";
import "./shared-header.css";
import "./brand-system.css";
import { salusIntroBootScript, salusIntroCriticalCss } from "../components/salus/motion-config";
import { siteUrl } from "./site";
import SiteShell from "../components/SiteShell";
import LegalDisclaimer from "../components/LegalDisclaimer";

const sourceSans = Source_Sans_3({
  subsets: ["latin"],
  display: "swap",
  style: ["normal", "italic"],
  fallback: ["Arial", "sans-serif"],
  variable: "--font-source-sans",
});

export const metadata: Metadata = {
  title: {
    default: "SALUS LAW | Legal Counsel",
    template: "%s | SALUS LAW",
  },
  description:
    "SALUS LAW is a professional legal and consulting firm delivering thoughtful representation and practical legal guidance.",
  metadataBase: siteUrl ? new URL(siteUrl) : undefined,
  openGraph: { title: "SALUS LAW", description: "Clarity, protection, and practical legal guidance.", type: "website", locale: "en_IN" },
  icons: {
    icon: [
      
      { url: "/favicon-16.png?v=salus-logomark", sizes: "16x16", type: "image/png" },
      { url: "/favicon-32.png?v=salus-logomark", sizes: "32x32", type: "image/png" },
      { url: "/favicon-48.png?v=salus-logomark", sizes: "48x48", type: "image/png" },
    ],
    shortcut: "/favicon.ico?v=salus-logomark",
    apple: { url: "/favicon-180.png?v=salus-logomark", sizes: "180x180" },
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html suppressHydrationWarning lang="en" className={`${sourceSans.className} ${sourceSans.variable}`} data-scroll-behavior="smooth">
      <head>
        <style dangerouslySetInnerHTML={{ __html: salusIntroCriticalCss }} />
      </head>
      <body>
        <Script id="salus-intro-boot" strategy="beforeInteractive" dangerouslySetInnerHTML={{ __html: salusIntroBootScript }} />
        <SiteShell>{children}</SiteShell>
        <LegalDisclaimer />
      </body>
    </html>
  );
}
