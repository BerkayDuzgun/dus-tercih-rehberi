"use client";
import { useSyncExternalStore } from "react";
import { KIYAS_SINIRI, TERCIH_SINIRI } from "./dus";

/** Tarayıcıda "dus:" ön ekiyle saklanan kalıcı durum. Sunucuya hiçbir şey gönderilmez.
 *  Anahtarlar: cerez, liste (en çok 30 program adresi), kiyas (en çok 3), puan ({K, T} metin olarak). */
const PREFIX = "dus:";
const dinleyen = new Set<() => void>();
const bellek = new Map<string, { ham: string | null; deger: unknown }>();

/** Eski sürümden kalan ya da elle bozulmuş kayıtlar varsayılana döner: sayfa çökmez */
const adresler = (n: number) => (x: unknown) => Array.isArray(x) && x.length <= n && x.every((s) => typeof s === "string" && /^[a-z0-9-]{3,140}$/.test(s));
const GECERLI: Record<string, (x: unknown) => boolean> = {
  cerez: (x) => x === "kabul" || x === "gerekli" || x === "bekliyor",
  liste: adresler(TERCIH_SINIRI),
  kiyas: adresler(KIYAS_SINIRI),
  puan: (x) => typeof x === "object" && x !== null && typeof (x as Puan).K === "string" && typeof (x as Puan).T === "string",
};
export type Puan = { K: string; T: string };

function oku<T>(ad: string, bos: T): T {
  let ham: string | null = null;
  try { ham = localStorage.getItem(PREFIX + ad); } catch { return (bellek.get(ad)?.deger as T) ?? bos; }
  const b = bellek.get(ad);
  if (b && b.ham === ham) return b.deger as T;
  let deger = bos;
  try {
    if (ham !== null) { const x: unknown = JSON.parse(ham); if (GECERLI[ad]?.(x) ?? true) deger = x as T; }
  } catch { /* bozuk kayıt: varsayılan */ }
  bellek.set(ad, { ham, deger });
  return deger;
}
export function yaz<T>(ad: string, deger: T) {
  const ham = JSON.stringify(deger);
  try { localStorage.setItem(PREFIX + ad, ham); } catch { /* gizli mod: yalnızca bellekte */ }
  bellek.set(ad, { ham, deger });
  dinleyen.forEach((f) => f());
}
function abone(f: () => void) {
  dinleyen.add(f);
  window.addEventListener("storage", f);
  return () => { dinleyen.delete(f); window.removeEventListener("storage", f); };
}
function kalici<T>(ad: string, bos: T) {
  return () => useSyncExternalStore(abone, () => oku(ad, bos), () => bos);
}

export const useOnay = kalici<"kabul" | "gerekli" | "bekliyor">("cerez", "bekliyor");

const BOS: string[] = [];
const PUAN_BOS: Puan = { K: "", T: "" };
export const useListe = kalici<string[]>("liste", BOS);
export const useKiyas = kalici<string[]>("kiyas", BOS);
export const usePuan = kalici<Puan>("puan", PUAN_BOS);
export const listeOku = () => oku<string[]>("liste", BOS);
export const kiyasOku = () => oku<string[]>("kiyas", BOS);

/** Listeye ekler ya da çıkarır; dolu listeye ekleme yapılmaz (false döner) */
export function listeDegistir(slug: string): boolean {
  const l = listeOku();
  if (l.includes(slug)) { yaz("liste", l.filter((x) => x !== slug)); return true; }
  if (l.length >= TERCIH_SINIRI) return false;
  yaz("liste", [...l, slug]);
  return true;
}
export function kiyasDegistir(slug: string): boolean {
  const l = kiyasOku();
  if (l.includes(slug)) { yaz("kiyas", l.filter((x) => x !== slug)); return true; }
  if (l.length >= KIYAS_SINIRI) return false;
  yaz("kiyas", [...l, slug]);
  return true;
}
/** Girilen metni puana çevirir: "62,5" ya da "62.5"; 0–100 dışı ya da boş → null */
export function puanSayi(s: string): number | null {
  const t = s.trim().replace(",", ".");
  if (!/^\d{1,3}(\.\d{1,5})?$/.test(t)) return null;
  const x = Number(t);
  return x >= 0 && x <= 100 ? x : null;
}
