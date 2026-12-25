/** İstemci ve sunucuda ortak, veriden bağımsız tanımlar: dallar, iller, yön, biçim. */

export const DONEMLER = ["2026-2", "2026-1", "2025-2", "2025-1"] as const;
export type Donem = (typeof DONEMLER)[number];
export const SON_DONEM: Donem = "2026-2";
export const DONEM_AD: Record<Donem, string> = { "2026-2": "2026/2", "2026-1": "2026/1", "2025-2": "2025/2", "2025-1": "2025/1" };

/** Kılavuz md. 5.5: puanı 45'in altında olanlar yerleştirmeye alınmaz; en fazla 30 tercih */
export const BARAJ = 45;
export const TERCIH_SINIRI = 30;
export const KIYAS_SINIRI = 3;
/** Kullanıcının puanı tabana bu kadar yakınsa "sınırda, kesin değil" (sitenin kendi eşiği, rehberde açıklanır) */
export const SINIR_PAYI = 0.5;

export type DalKod = "cerrahi" | "radyoloji" | "pedodonti" | "endodonti" | "ortodonti" | "periodontoloji" | "protetik" | "restoratif" | "oralpatoloji";
/** Belgedeki büyük harfli ad → kod, okunur ad, adres parçası. Sıra: belgedeki alfabetik sıra */
export const DALLAR: { kod: DalKod; belge: string; ad: string; slug: string; renk: string }[] = [
  { kod: "cerrahi", belge: "AĞIZ, DİŞ VE ÇENE CERRAHİSİ", ad: "Ağız, Diş ve Çene Cerrahisi", slug: "agiz-dis-ve-cene-cerrahisi", renk: "var(--color-dal-cerrahi)" },
  { kod: "radyoloji", belge: "AĞIZ, DİŞ VE ÇENE RADYOLOJİSİ", ad: "Ağız, Diş ve Çene Radyolojisi", slug: "agiz-dis-ve-cene-radyolojisi", renk: "var(--color-dal-radyoloji)" },
  { kod: "pedodonti", belge: "ÇOCUK DİŞ HEKİMLİĞİ", ad: "Çocuk Diş Hekimliği", slug: "cocuk-dis-hekimligi", renk: "var(--color-dal-pedodonti)" },
  { kod: "endodonti", belge: "ENDODONTİ", ad: "Endodonti", slug: "endodonti", renk: "var(--color-dal-endodonti)" },
  { kod: "ortodonti", belge: "ORTODONTİ", ad: "Ortodonti", slug: "ortodonti", renk: "var(--color-dal-ortodonti)" },
  { kod: "periodontoloji", belge: "PERİODONTOLOJİ", ad: "Periodontoloji", slug: "periodontoloji", renk: "var(--color-dal-periodontoloji)" },
  { kod: "protetik", belge: "PROTETİK DİŞ TEDAVİSİ", ad: "Protetik Diş Tedavisi", slug: "protetik-dis-tedavisi", renk: "var(--color-dal-protetik)" },
  { kod: "restoratif", belge: "RESTORATİF DİŞ TEDAVİSİ", ad: "Restoratif Diş Tedavisi", slug: "restoratif-dis-tedavisi", renk: "var(--color-dal-restoratif)" },
  { kod: "oralpatoloji", belge: "ORAL PATOLOJİ", ad: "Oral Patoloji", slug: "oral-patoloji", renk: "var(--color-dal-diger)" },
];
export const dalBul = (kod: string) => DALLAR.find((d) => d.kod === kod);
/** Kılavuz md. 4.2: Oral Patoloji T (Temel Bilimler), diğer dallar K (Klinik Bilimler) puanıyla */
export const puanTuruDal = (dal: DalKod): "K" | "T" => (dal === "oralpatoloji" ? "T" : "K");

/** Kurum türü: belgedeki "Tür" sütunu. ÜNİ ve YBU üniversite kadrosudur; diğerleri yalnız ilgili kurumun bildirdiği adaylara açıktır */
export type TurKod = "uni" | "icisleri" | "msb" | "map";
export const TUR_AD: Record<TurKod, string> = { uni: "Üniversite kadrosu", icisleri: "İçişleri Bakanlığı", msb: "Millî Savunma Bakanlığı", map: "Misafir Askerî Personel" };

/** Türkçe küçük harf ve adres parçası */
export const kucuk = (s: string) => s.replace(/İ/g, "i").replace(/I/g, "ı").toLocaleLowerCase("tr");
export function slugla(s: string) {
  const t: Record<string, string> = { ç: "c", ğ: "g", ı: "i", ö: "o", ş: "s", ü: "u", â: "a", î: "i", û: "u" };
  return kucuk(s).replace(/[çğıöşüâîû]/g, (c) => t[c]!).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}
/** "KAHRAMAN MARAŞ" → "Kahramanmaraş" gibi; kaynak değer veride aynen kalır */
const IL_ESLE: Record<string, string> = { AFYON: "Afyonkarahisar", "KAHRAMAN MARAŞ": "Kahramanmaraş" };
export function ilAdi(ham: string) {
  const u = ham.toLocaleUpperCase("tr");
  if (IL_ESLE[u]) return IL_ESLE[u];
  return u.split(/\s+/).map((w) => w.charAt(0) + kucuk(w.slice(1))).join(" ");
}

/** Belgede kimi kurum adları büyük harfle yazılmış ("BAŞKENT ÜNİVERSİTESİ Diş …"): yalnız tamamı büyük sözcükler düzeltilir */
const KUCUK_SOZ = new Set(["VE", "İLE"]);
const sozcuk = (w: string) => (KUCUK_SOZ.has(w) ? kucuk(w) : w.charAt(0) + kucuk(w.slice(1)));
export const kurumAdi = (s: string) =>
  s.split(" ").map((w) => (w.length > 1 && /\p{Lu}/u.test(w) && w === w.toLocaleUpperCase("tr") ? w.split("-").map(sozcuk).join("-") : w)).join(" ");
/** Başlıklarda kısa ad: "… Diş Hekimliği Fakültesi" atılır */
export const kisaKurum = (s: string) => s.replace(/ Diş Hekimliği Fakültesi/, "");

export const puanYaz = (x: number | null | undefined, basamak = 3) =>
  x == null ? "—" : x.toLocaleString("tr-TR", { minimumFractionDigits: basamak, maximumFractionDigits: basamak });

/** Kullanıcının puanını son dönemin en küçük puanıyla karşılaştırır. Yalnız geçmiş dönem bilgisidir; tahmin değildir. */
export type Yon = "ustunde" | "sinirda" | "altinda";
export function yon(puan: number | null, taban: number | null): Yon | null {
  if (puan == null || taban == null) return null;
  if (Math.abs(puan - taban) < SINIR_PAYI) return "sinirda";
  return puan > taban ? "ustunde" : "altinda";
}
export const YON_AD: Record<Yon, string> = { ustunde: "Tabanın üstünde", sinirda: "Sınırda, kesin değil", altinda: "Tabanın altında" };
export const YON_RENK: Record<Yon, string> = { ustunde: "var(--color-ardic)", sinirda: "#b45309", altinda: "var(--color-gul)" };

/** İstemciye giden sade program kaydı (/data/programlar.json) */
export type ProgramOzet = {
  s: string; // slug (kalıcı adres)
  u: string; // kurum (okunur ad)
  il: string;
  d: DalKod;
  t: TurKod;
  y: boolean; // yabancı uyruklu kontenjanı
  k: number | null; // en yeni kontenjan tablosundaki kontenjan
  kd: Donem; // o tablonun dönemi
  /** en yeni sonuç: en küçük, en büyük, yerleşen, kontenjan, birlikte yerleştirme, dönem; hiç sonuç satırı yoksa null */
  r: { e: number | null; b: number | null; n: number; c: number; x: boolean; d: Donem } | null;
  o: boolean; // özel koşul var
  /** DONEMLER sırasıyla en küçük puan: sayı; null = o dönem yerleşen yok; 0 = o dönemin belgesinde yok ya da eşleştirilemedi */
  g: (number | null)[];
  /** ek yerleştirme sonucu olan program (yalnız varsa yazılır) */
  e?: 1;
};

/** Türkçe karşılaştırıcı bir kez kurulur (localeCompare her çağrıda yenisini kurar, yavaştır) */
export const trSira = new Intl.Collator("tr").compare;
/** Sıralama: en küçük puana göre (puanı olmayanlar sonda), eşitlikte kurum adı */
export function sirala(liste: ProgramOzet[], tur: "taban-azalan" | "taban-artan" | "ad") {
  return liste.sort((a, b) => {
    if (tur === "ad") return trSira(a.u, b.u) || (a.d < b.d ? -1 : a.d > b.d ? 1 : 0) || Number(a.y) - Number(b.y);
    const x = a.r?.e ?? null, y = b.r?.e ?? null;
    if (x == null || y == null) return x == null ? (y == null ? trSira(a.u, b.u) || (a.s < b.s ? -1 : a.s > b.s ? 1 : 0) : 1) : -1;
    return (tur === "taban-azalan" ? y - x : x - y) || (a.s < b.s ? -1 : a.s > b.s ? 1 : 0);
  });
}

/**
 * Arama anahtarı: Türkçe büyük/küçük harf, şapka ve Türkçe harf farkını yok sayar ("saglik" → "Sağlık").
 * ı ayrıştırmayla (NFD) i'ye dönmez, ayrıca çevrilir.
 */
export const aramaAnahtari = (s: string) => kucuk(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ı/g, "i");
