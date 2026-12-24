/**
 * Yalnız sunucu (derleme) tarafı: public/data/dus.json'dan program varlıklarını kurar.
 * Program kodları dönemden döneme aynı programı göstermez (DATA_SOURCES.md); varlık anahtarı ve sayfa adresi
 * üniversite + fakülteye özgü ad + dal + kurum türü + kontenjan türünden kurulur. Kod yalnız dönem içi birleştirmede kullanılır.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { DALLAR, DONEMLER, ilAdi, kurumAdi, kucuk, slugla, type DalKod, type Donem, type ProgramOzet, type TurKod } from "./dus";

type HamProgram = { donem: string; kod: string; tur: string; il: string; kurum: string; dal: string; puanTuru: string; genel: number | null; ybu: number | null; ozel: number[]; sayfa: number };
type HamSonuc = { donem: string; kod: string; ad: string; kontenjanTuru: string; kontenjan: number; yerlesen: number; birlikte: boolean; bos: number; enKucuk: number | null; enBuyuk: number | null; sayfa: number };
const V = JSON.parse(readFileSync(join(process.cwd(), "public/data/dus.json"), "utf8")) as { olusturuldu: string; donemler: Record<string, { ad: string; notlar?: Record<string, string> }>; programlar: HamProgram[]; sonuclar: HamSonuc[]; belgeler: { donem: string; rol: string; dosya: string; adres: string; sha256: string }[] };

export type Sonuc = { donem: Donem; kod: string; kontenjan: number; yerlesen: number; birlikte: boolean; bos: number; enKucuk: number | null; enBuyuk: number | null; sayfa: number };
export type Kontenjan = { donem: Donem; kod: string; genel: number | null; ybu: number | null; ozel: { no: number; metin: string }[]; sayfa: number; puanTuru: string };
export type Program = {
  slug: string; anahtar: string; kurum: string; universite: string; il: string; ilHam: string; dal: DalKod; tur: TurKod; turHam: string; yabanci: boolean;
  kontenjanlar: Partial<Record<Donem, Kontenjan>>; sonuclar: Partial<Record<Donem, Sonuc>>;
  /** Eşleştirilemeyen dönemler: o dönemde bu ada birden çok satır düştü ya da kurum türü belgede yok (Gülhane) */
  eslesmedi: Donem[];
};

const dalKod = (belge: string) => {
  const d = DALLAR.find((x) => x.belge === belge);
  if (!d) throw new Error(`bilinmeyen dal: ${belge}`);
  return d.kod;
};
const turKod = (t: string): TurKod => (t === "İçişleri Bakanlığı" ? "icisleri" : t === "MSB" ? "msb" : t === "MAP" ? "map" : "uni");

/** Sonuç belgesindeki "ÜNİVERSİTE/Fakülte (İL)/DAL" adından eşleştirme anahtarı: üniversite + fakülteye özgü sözcükler + dal */
function adAnahtari(ad: string) {
  const p = ad.split("/");
  const uni = p[0]!.trim(), dal = p[p.length - 1]!.trim();
  const uniSoz = new Set(kucuk(uni).split(/\s+/));
  const ozel = kucuk(p.slice(1, -1).join(" ").replace(/\([^)]*\)/g, " "))
    .split(/[\s,]+/).filter((w) => w && !uniSoz.has(w) && !["diş", "hekimliği", "fakültesi"].includes(w)).join(" ");
  return { uni, ozel, dal };
}
const anahtar = (ad: string, yabanci: boolean, tur: TurKod) => {
  const a = adAnahtari(ad);
  return `${kucuk(a.uni)}|${a.ozel}|${a.dal}|${tur}|${yabanci ? "yu" : "g"}`;
};

function kur(): Program[] {
  const harita = new Map<string, Program>();
  const kontenjan = new Map(V.programlar.map((p) => [`${p.donem}|${p.kod}`, p]));
  // 1) 2026 dönemleri: kontenjan tablosu var, kurum türü bilinir
  for (const donem of DONEMLER) {
    const satirlar = V.sonuclar.filter((s) => s.donem === donem);
    const tabloVar = V.programlar.some((p) => p.donem === donem);
    const sayac = new Map<string, number>();
    const hazir = satirlar.map((s) => {
      const k = kontenjan.get(`${donem}|${s.kod}`);
      const yabanci = s.kontenjanTuru === "Yabancı Uyruklu";
      // Kurum türü yalnız kontenjan tablosundan bilinir; 2025'te yok
      const tur = k ? turKod(k.tur) : "uni";
      const a = anahtar(s.ad, yabanci, tur);
      sayac.set(a, (sayac.get(a) ?? 0) + 1);
      return { s, k, yabanci, tur, a };
    });
    for (const { s, k, yabanci, tur, a } of hazir) {
      const gulhane = /gülhane/.test(kucuk(s.ad));
      const belirsiz = sayac.get(a)! > 1 || (!tabloVar && gulhane);
      let p = harita.get(a);
      if (!p) {
        // Varlık yalnız kontenjan tablosu olan (2026) dönemlerden kurulur; 2025 satırları yalnız eğilim olarak eklenir
        if (!k) continue;
        const ak = adAnahtari(s.ad);
        p = {
          slug: "", anahtar: a, kurum: kurumAdi(k.kurum), universite: ak.uni, il: ilAdi(k.il), ilHam: k.il, dal: dalKod(k.dal), tur, turHam: k.tur, yabanci,
          kontenjanlar: {}, sonuclar: {}, eslesmedi: [],
        };
        harita.set(a, p);
      }
      if (belirsiz) { if (!p.eslesmedi.includes(donem)) p.eslesmedi.push(donem); continue; }
      p.sonuclar[donem] = { donem, kod: s.kod, kontenjan: s.kontenjan, yerlesen: s.yerlesen, birlikte: s.birlikte, bos: s.bos, enKucuk: s.enKucuk, enBuyuk: s.enBuyuk, sayfa: s.sayfa };
      if (k) {
        const notlar = V.donemler[donem]?.notlar ?? {};
        p.kontenjanlar[donem] = { donem, kod: k.kod, genel: k.genel, ybu: k.ybu, puanTuru: k.puanTuru, sayfa: k.sayfa, ozel: k.ozel.map((no) => ({ no, metin: notlar[String(no)] ?? "" })) };
      }
    }
  }
  // 2025'te eşleşmeyen Gülhane satırları: o dönemde Gülhane'nin aynı daldaki her varlığına "eşleştirilemedi" düşülür
  for (const donem of DONEMLER) {
    if (V.programlar.some((p) => p.donem === donem)) continue;
    for (const s of V.sonuclar.filter((x) => x.donem === donem && /gülhane/.test(kucuk(x.ad)))) {
      const ak = adAnahtari(s.ad);
      for (const p of harita.values())
        if (kucuk(p.universite) === kucuk(ak.uni) && p.anahtar.includes("gülhane") && DALLAR.find((d) => d.kod === p.dal)!.belge === ak.dal && !p.sonuclar[donem] && !p.eslesmedi.includes(donem)) p.eslesmedi.push(donem);
    }
  }
  // Kalıcı adres: üniversite + fakülteye özgü ad + dal + (kurum türü) + (yabancı uyruklu)
  const liste = [...harita.values()];
  for (const p of liste) {
    const [, ozel] = p.anahtar.split("|");
    p.slug = [slugla(p.universite), ozel ? slugla(ozel) : "", DALLAR.find((d) => d.kod === p.dal)!.slug, p.tur !== "uni" ? p.tur : "", p.yabanci ? "yabanci-uyruklu" : ""].filter(Boolean).join("-");
  }
  const tekrar = liste.filter((p, i) => liste.findIndex((q) => q.slug === p.slug) !== i);
  if (tekrar.length) throw new Error(`aynı adres: ${tekrar.map((p) => p.slug).join(", ")}`);
  return liste.sort((a, b) => a.universite.localeCompare(b.universite, "tr") || a.dal.localeCompare(b.dal) || Number(a.yabanci) - Number(b.yabanci));
}

export const PROGRAMLAR = kur();
export const PROGRAM = new Map(PROGRAMLAR.map((p) => [p.slug, p]));
export const VERI_TARIHI = V.olusturuldu;
export const DONEM_ADI = (d: Donem) => V.donemler[d]?.ad ?? d;
export const BELGELER = V.belgeler;
export const belge = (donem: Donem, rol: "kontenjan" | "sonuc" | "kilavuz" | "tercih") => V.belgeler.find((b) => b.donem === donem && b.rol === rol);

/** En yeni kontenjan tablosu (2026/2, yoksa 2026/1) */
export const sonTablo = (p: Program) => (DONEMLER.map((d) => p.kontenjanlar[d]).find(Boolean))!;
export const kontenjanSayi = (p: Program, k: Kontenjan) => (p.yabanci ? k.ybu : k.genel);
/** En yeni sonuç satırı */
export const sonSonuc = (p: Program) => DONEMLER.map((d) => p.sonuclar[d]).find(Boolean) ?? null;
export function ozet(p: Program): ProgramOzet {
  const r = sonSonuc(p);
  const k = sonTablo(p);
  return {
    s: p.slug, u: p.kurum, il: p.il, d: p.dal, t: p.tur, y: p.yabanci, k: kontenjanSayi(p, k), kd: k.donem,
    r: r ? { e: r.enKucuk, b: r.enBuyuk, n: r.yerlesen, c: r.kontenjan, x: r.birlikte, d: r.donem } : null,
    o: k.ozel.length > 0,
    g: DONEMLER.map((d) => { const s = p.sonuclar[d]; return s ? s.enKucuk : 0; }),
  };
}
/** Hiçbir dönemde puan oluşmamış program sayfası ince içeriktir: noindex, site haritasında yok */
export const ince = (p: Program) => !DONEMLER.some((d) => p.sonuclar[d]?.enKucuk != null);

/** İl sayfaları: en az 3 programı olan iller (daha azı ince sayfa olur; o programlar dal ve arama sayfalarında) */
export const IL_SINIRI = 3;
export const ILLER = [...new Set(PROGRAMLAR.map((p) => p.il))].sort((a, b) => a.localeCompare(b, "tr"))
  .map((ad) => ({ ad, slug: slugla(ad), programlar: PROGRAMLAR.filter((p) => p.il === ad) }));
export const IL_SAYFALARI = ILLER.filter((i) => i.programlar.length >= IL_SINIRI);

/** Dal sayfaları: en az 3 programı olan dallar (Oral Patoloji'de yalnız bir program var; o program kendi sayfasında) */
export const DAL_SAYFALARI = DALLAR.map((d) => ({ ...d, programlar: PROGRAMLAR.filter((p) => p.dal === d.kod) })).filter((d) => d.programlar.length >= 3);
