import type { MetadataRoute } from "next";
import { REHBER, REHBER_TARIHI } from "@/lib/rehber";
import { ICERIK_TARIHI, PAGES, SITE } from "@/lib/site";
import { DAL_SAYFALARI, IL_SAYFALARI, PROGRAMLAR, VERI_TARIHI, ince } from "@/lib/veri";

export const dynamic = "force-static";

/** lastmod: metin sayfalarında içeriğin, veri sayfalarında verinin son değiştiği gün. noindex sayfalar (ince program sayfası) girmez. */
export default function sitemap(): MetadataRoute.Sitemap {
  const u = (p: string, t: string) => ({ url: SITE.url + p, lastModified: t });
  return [
    ...PAGES.map((p) => u(p, p === "/" ? VERI_TARIHI : ICERIK_TARIHI)),
    ...REHBER.map((r) => u(`/rehber/${r.slug}/`, REHBER_TARIHI)),
    ...DAL_SAYFALARI.map((d) => u(`/dal/${d.slug}/`, VERI_TARIHI)),
    ...IL_SAYFALARI.map((i) => u(`/il/${i.slug}/`, VERI_TARIHI)),
    ...PROGRAMLAR.filter((p) => !ince(p)).map((p) => u(`/program/${p.slug}/`, VERI_TARIHI)),
  ];
}
