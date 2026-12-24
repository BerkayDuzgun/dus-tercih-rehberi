import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";

export const dynamic = "force-static";

/** out/manifest.webmanifest. Görseller scripts/kimlik.cjs ile üretilir. */
export default function manifest(): MetadataRoute.Manifest {
  const b = SITE.base;
  return {
    id: `${b}/`, name: "Diş Uzman Yolu – DUS tercih rehberi", short_name: "Diş Uzman Yolu",
    description: "ÖSYM verisiyle DUS kadroları, taban puanları ve tercih listesi taslağı.",
    lang: "tr", dir: "ltr", start_url: `${b}/?kaynak=pwa`, scope: `${b}/`, display: "standalone",
    background_color: "#FDF9F7", theme_color: "#9D174D", categories: ["education", "medical"],
    icons: [
      { src: `${b}/icon-192.png`, type: "image/png", sizes: "192x192", purpose: "any" },
      { src: `${b}/icon-512.png`, type: "image/png", sizes: "512x512", purpose: "any" },
      { src: `${b}/icon-maskable-512.png`, type: "image/png", sizes: "512x512", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Puanınızla hangi programlar?", short_name: "Puanla ara", url: `${b}/?kaynak=kisayol#puan`, icons: [{ src: `${b}/kisayol-hesapla.png`, sizes: "96x96", type: "image/png" }] },
      { name: "Tercih listem", short_name: "Tercihlerim", url: `${b}/tercihlerim/?kaynak=kisayol`, icons: [{ src: `${b}/kisayol-tercihlerim.png`, sizes: "96x96", type: "image/png" }] },
    ],
  };
}
