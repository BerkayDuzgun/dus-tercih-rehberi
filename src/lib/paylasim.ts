// Tercih listesinin paylaşım bağlantısı (Yenileme 20). Liste yalnız adreste taşınır; sunucuya hiçbir şey gitmez.
// Yeni biçim: /tercihlerim/?k=kod1-kod2-…  Her kod program adresinin (slug) 6 karakterlik özetidir:
// FNV-1a 32 bit, 36 tabanında. Adres kalıcı olduğu sürece kod da değişmez; çakışma olmadığını test denetler.
// Eski biçim (?l=adres1,adres2) okunmaya devam eder: daha önce paylaşılmış bağlantılar bozulmasın.
import { TERCIH_SINIRI } from "./dus";

const KOD_UZUNLUK = 6;
const KOD_ALANI = 36 ** KOD_UZUNLUK;
const KOD = /^[0-9a-z]{6}$/;
const ADRES = /^[a-z0-9]+(-[a-z0-9]+)*$/;

/** Program adresinin kısa kodu (6 karakter, [0-9a-z]) */
export function kisaKod(slug: string) {
  let h = 0x811c9dc5;
  for (let i = 0; i < slug.length; i++) { h ^= slug.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  return (h % KOD_ALANI).toString(36).padStart(KOD_UZUNLUK, "0");
}

export type Gelen = {
  /** "k": kısa kodlar (veri yüklenince adrese çevrilir), "l": doğrudan adresler */
  tur: "k" | "l";
  degerler: string[];
  /** Sınırı aşan, gösterilmeyen öğe sayısı */
  fazla: number;
  /** Biçimi bozuk öğe sayısı */
  bozuk: number;
};

/** Adresteki sorgudan paylaşılan listeyi okur; paylaşım yoksa null */
export function paylasimOku(sorgu: string): Gelen | null {
  const q = new URLSearchParams(sorgu);
  const k = q.get("k"), l = q.get("l");
  const [tur, ham, ayir, gecer] = k != null ? (["k", k, "-", (x: string) => KOD.test(x)] as const)
    : l != null ? (["l", l, ",", (x: string) => ADRES.test(x) && x.length <= 140] as const) : [null, "", "", () => false];
  if (!tur) return null;
  const parca = ham.split(ayir).map((x) => x.trim().toLowerCase()).filter(Boolean);
  const gecerli = [...new Set(parca.filter(gecer))];
  return { tur, degerler: gecerli.slice(0, TERCIH_SINIRI), fazla: Math.max(0, gecerli.length - TERCIH_SINIRI), bozuk: parca.filter((x) => !gecer(x)).length };
}

/** Okunan değerleri bilinen program adreslerine çevirir; bilinmeyenler atlanır (sıra korunur) */
export function adreslereCevir(g: Gelen, bilinen: Iterable<string>) {
  const kume = new Set(bilinen);
  if (g.tur === "l") return g.degerler.filter((s) => kume.has(s));
  const kodla = new Map<string, string>();
  for (const s of kume) kodla.set(kisaKod(s), s);
  return g.degerler.map((k) => kodla.get(k)).filter((s): s is string => !!s);
}

/** Paylaşım sorgusu: ?k=kod1-kod2 */
export const paylasimSorgusu = (slugs: string[]) => `?k=${slugs.map(kisaKod).join("-")}`;
