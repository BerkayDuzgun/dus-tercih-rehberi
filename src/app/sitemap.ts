import type { MetadataRoute } from "next";
import { ICERIK_TARIHI, PAGES, SITE } from "@/lib/site";

export const dynamic = "force-static";

/** lastmod: metin sayfalarında içeriğin son değiştiği gün. Veri sayfaları Faz 2'de verinin yayım tarihiyle eklenir. */
export default function sitemap(): MetadataRoute.Sitemap {
  return PAGES.map((p) => ({ url: SITE.url + p, lastModified: ICERIK_TARIHI }));
}
