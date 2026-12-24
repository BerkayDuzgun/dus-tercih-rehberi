"use client";
import { useSyncExternalStore } from "react";

/** Tarayıcıda "dus:" ön ekiyle saklanan kalıcı durum. Sunucuya hiçbir şey gönderilmez.
 *  Faz 0'da yalnız çerez tercihi var; tercih listesi ve karşılaştırma Faz 2'de eklenir. */
const PREFIX = "dus:";
const dinleyen = new Set<() => void>();
const bellek = new Map<string, { ham: string | null; deger: unknown }>();

/** Eski sürümden kalan ya da elle bozulmuş kayıtlar varsayılana döner: sayfa çökmez */
const GECERLI: Record<string, (x: unknown) => boolean> = {
  cerez: (x) => x === "kabul" || x === "gerekli" || x === "bekliyor",
};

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
