/** Program sayfalarının adı, arama sonucu başlığı (≤60) ve açıklaması (≤155). Birim testi: tests/veri.test.ts */
import { DONEM_AD, TUR_AD, dalBul, kisaKurum, puanYaz, type DalKod } from "./dus";
import { ACIKLAMA_SINIRI, BASLIK_SINIRI, EK, sigdir } from "./site";
import { kontenjanSayi, sonSonuc, sonTablo, type Program } from "./veri";

/** "Kurum: Dal" ve gerekirse kontenjan türü */
export function programAdi(p: Program) {
  const ek = [p.tur !== "uni" ? TUR_AD[p.tur] : "", p.yabanci ? "yabancı uyruklu" : ""].filter(Boolean).join(", ");
  return `${p.kurum}, ${dalBul(p.dal)!.ad}${ek ? ` (${ek})` : ""}`;
}

/** Arama sonucu başlığı (≤60): ad önce tam denenir, sığmazsa kurum, dal ve tür adım adım kısaltılır. h1 her zaman tam addır. */
const DAL_KISA: Partial<Record<DalKod, string>> = { cerrahi: "ADÇ Cerrahisi", radyoloji: "ADÇ Radyolojisi", pedodonti: "Pedodonti", protetik: "Protetik Diş Ted.", restoratif: "Restoratif Diş Ted." };
const TUR_KISA: Record<string, string> = { icisleri: "İçişleri", msb: "MSB", map: "MAP" };
export function metaBaslik(p: Program) {
  const k0 = kisaKurum(p.kurum).replace(/,/g, "");
  const kurumlar = [k0, k0.replace("Sağlık Bilimleri Üniversitesi", "SBÜ").replace(/ Üniversitesi/, " Üniv."),
    k0.replace("Sağlık Bilimleri Üniversitesi", "SBÜ").replace(/ Üniversitesi/, " Ü.").replace(/ Kuvvetleri Komutanlığı/, " K.K.")];
  const dal = dalBul(p.dal)!.ad;
  const dallar = [dal, DAL_KISA[p.dal] ?? dal];
  const ekler = [[p.tur !== "uni" ? TUR_AD[p.tur] : "", p.yabanci ? "yabancı uyruklu" : ""], [p.tur !== "uni" ? TUR_KISA[p.tur]! : "", p.yabanci ? "YU" : ""]]
    .map((e) => { const x = e.filter(Boolean).join(", "); return x ? ` (${x})` : ""; });
  const adaylar: string[] = [];
  for (const k of kurumlar) for (const d of dallar) for (const e of ekler) for (const son of [` DUS puanları${EK}`, EK, " DUS puanları", " DUS", ""]) adaylar.push(`${k} ${d}${e}${son}`);
  return sigdir(BASLIK_SINIRI, ...adaylar);
}
export function metaAciklama(p: Program) {
  const r = sonSonuc(p), k = sonTablo(p), ks = kontenjanSayi(p, k);
  const veri = `${DONEM_AD[k.donem]} kontenjanı ${ks ?? "—"}${r ? `, ${DONEM_AD[r.donem]} en küçük puanı ${r.enKucuk == null ? "oluşmadı (yerleşen yok)" : puanYaz(r.enKucuk)}` : ""}.`;
  const son = " ÖSYM belgelerinden dört dönemlik kontenjan ve puanlar.";
  return sigdir(ACIKLAMA_SINIRI, `${programAdi(p)}: ${veri}${son}`, `${metaBaslik(p).replace(EK, "").replace(/ DUS puanları$/, "")}: ${veri}${son}`, `${metaBaslik(p).replace(EK, "").replace(/ DUS puanları$/, "")}: ${veri}`);
}

