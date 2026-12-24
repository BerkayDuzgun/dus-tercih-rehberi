"use client";
import { useEffect, useState } from "react";

/** Kısa bildirim (ör. "Listeniz dolu"). Ekran okuyucuya role=status ile okunur, 4 sn sonra kalkar. */
const OLAY = "dus-duyuru";
export const duyur = (metin: string) => window.dispatchEvent(new CustomEvent(OLAY, { detail: metin }));

export function Duyuru() {
  const [m, setM] = useState("");
  useEffect(() => {
    let t: ReturnType<typeof setTimeout> | undefined;
    const f = (e: Event) => { setM((e as CustomEvent<string>).detail); clearTimeout(t); t = setTimeout(() => setM(""), 4000); };
    window.addEventListener(OLAY, f);
    return () => { window.removeEventListener(OLAY, f); clearTimeout(t); };
  }, []);
  return (
    <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-[calc(5.5rem+env(safe-area-inset-bottom))] z-40 flex justify-center px-4 md:bottom-6">
      {m && <p className="giris-anim rounded-full bg-murekkep px-5 py-2.5 text-[15px] font-semibold text-zemin shadow-yumusak">{m}</p>}
    </div>
  );
}
