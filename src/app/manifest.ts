import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";

export const dynamic = "force-static";

/** out/manifest.webmanifest. Görseller scripts/kimlik.cjs ile üretilir.
 *  Kısayollar (Hesapla, Tercihlerim; simgeler public/kisayol-*.png hazır) ve ekran görüntüleri, sayfaları açılınca (Faz 2) eklenir:
 *  manifest var olmayan bir adrese yönlendirmez. */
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
  };
}
