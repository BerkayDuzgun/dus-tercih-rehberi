import type { Metadata, Viewport } from "next";
import { Nunito_Sans, Space_Mono } from "next/font/google";
import type { ReactNode } from "react";
import { HizmetCalisani } from "@/components/HizmetCalisani";
import { Kabuk } from "@/components/Kabuk";
import { REKLAM, SITE, VERI_HAZIR } from "@/lib/site";
import "./globals.css";

const nunito = Nunito_Sans({ subsets: ["latin", "latin-ext"], variable: "--font-nunito" });
const mono = Space_Mono({ subsets: ["latin", "latin-ext"], weight: ["400", "700"], variable: "--font-space-mono" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  applicationName: SITE.name,
  title: { default: SITE.name, template: "%s" },
  icons: {
    icon: [{ url: `${SITE.base}/favicon.svg`, type: "image/svg+xml" }, { url: `${SITE.base}/favicon-48.png`, sizes: "48x48", type: "image/png" }, { url: `${SITE.base}/favicon.ico`, sizes: "16x16 32x32" }],
    apple: `${SITE.base}/apple-touch-icon.png`,
  },
  appleWebApp: { capable: true, title: SITE.name, statusBarStyle: "default" },
  // iOS puanları ve kodları telefon numarası sanıp bağlantıya çevirmesin
  formatDetection: { telephone: false, address: false, email: false },
  // Faz 0: veri doğrulanana kadar arama motorlarına kapalı (src/lib/site.ts VERI_HAZIR)
  ...(VERI_HAZIR ? {} : { robots: { index: false, follow: true } }),
  ...(REKLAM.istemci ? { other: { "google-adsense-account": REKLAM.istemci } } : {}),
};
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  colorScheme: "light dark",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#9D174D" },
    { media: "(prefers-color-scheme: dark)", color: "#9D174D" },
  ],
};
export default function Yerlesim({ children }: { children: ReactNode }) {
  return (
    <html lang="tr" className={`${nunito.variable} ${mono.variable}`}>
      <body className="font-sans"><Kabuk>{children}</Kabuk><HizmetCalisani /></body>
    </html>
  );
}
