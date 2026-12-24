import { PROGRAMLAR, VERI_TARIHI, ozet } from "@/lib/veri";

export const dynamic = "force-static";

/** İstemci araçlarının (arama, tercih listesi, karşılaştırma) okuduğu sade liste. Kurum adları bir kez yazılır, programlar sırasıyla gösterir. */
export function GET() {
  const kurumlar = [...new Set(PROGRAMLAR.map((p) => p.kurum))];
  const sira = new Map(kurumlar.map((k, i) => [k, i]));
  const programlar = PROGRAMLAR.map((p) => { const o = ozet(p); return { ...o, u: sira.get(o.u)! }; });
  return Response.json({ v: VERI_TARIHI, kurumlar, programlar });
}
