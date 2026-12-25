import veri from "../veri/takvim.json" with { type: "json" };

/**
 * 2027-DUS takvimi: tarihler yalnız src/veri/takvim.json'dan gelir (ÖSYM sınav takvimi sayfası, ham kaydı data/raw'da).
 * tests/takvim.test.ts tarihleri ham HTML'den yeniden okuyup karşılaştırır. Saatli değerler "YYYY-AA-GGTSS:DD".
 */
export interface TakvimAdimi { id: string; ad: string; etiket: string; bas: string; bit: string | null }
export const TAKVIM = veri as { yil: number; sinav: string; kaynak: { ad: string; url: string; dosya: string; okundu: string }; adimlar: TakvimAdimi[] };
export const adim = (id: string) => TAKVIM.adimlar.find((a) => a.id === id)!;

const AY = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
const parca = (s: string) => { const [g, sa] = s.split("T"); const [y, a, d] = g!.split("-"); return { y: y!, a: a!, d: d!, sa }; };
/** "07.09.2027" */
export const noktali = (s: string) => { const p = parca(s); return `${p.d}.${p.a}.${p.y}`; };
/** "7 Eylül 2027" */
export const uzun = (s: string) => { const p = parca(s); return `${Number(p.d)} ${AY[Number(p.a) - 1]} ${p.y}`; };
const GUN = ["Pazar", "Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi"];
/** Haftanın günü (takvim tarihi; saat dilimi kaydırmaz): "Pazar" */
export const gun = (s: string) => { const p = parca(s); return GUN[new Date(Date.UTC(Number(p.y), Number(p.a) - 1, Number(p.d))).getUTCDay()]!; };
/** Tablo hücresi: "07.09.2027 – 15.09.2027", "23.09.2027 Perşembe (10.00–23.59)", "24.10.2027 Pazar" */
export function aralik(a: TakvimAdimi): string {
  const b = parca(a.bas);
  if (!a.bit) return `${noktali(a.bas)} ${gun(a.bas)}`;
  const s = parca(a.bit);
  if (b.sa && s.sa && a.bas.slice(0, 10) === a.bit.slice(0, 10)) return `${noktali(a.bas)} ${gun(a.bas)} (${b.sa.replace(":", ".")}–${s.sa.replace(":", ".")})`;
  return `${noktali(a.bas)} – ${noktali(a.bit)}`;
}
/** Kısa anlatım: "7–15 Eylül 2027" (aynı ayda), yoksa iki uzun tarih; tek gün "24 Ekim 2027 Pazar" */
export function kisaAralik(a: TakvimAdimi): string {
  if (!a.bit || a.bas.slice(0, 10) === a.bit.slice(0, 10)) return `${uzun(a.bas)} ${gun(a.bas)}`;
  const b = parca(a.bas), s = parca(a.bit);
  return b.a === s.a && b.y === s.y ? `${Number(b.d)}–${Number(s.d)} ${AY[Number(s.a) - 1]} ${s.y}` : `${uzun(a.bas)} – ${uzun(a.bit)}`;
}
