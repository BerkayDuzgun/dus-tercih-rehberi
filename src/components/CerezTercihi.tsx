"use client";
import { useEffect, useState } from "react";
import { useOnay, yaz } from "@/lib/store";

const AD = { kabul: "reklam çerezlerini kabul ettiniz", gerekli: "reklam çerezlerini reddettiniz", bekliyor: "henüz bir seçim yapmadınız" } as const;

/** Çerez politikasında: şimdiki tercihi gösterir, bandı yeniden açar */
export function CerezTercihi() {
  const onay = useOnay();
  const [hazir, setHazir] = useState(false);
  useEffect(() => setHazir(true), []);
  return (
    <p data-testid="cerez-tercihi">
      Şu anki seçiminiz: <strong>{hazir ? AD[onay] : "…"}</strong>.{" "}
      <button type="button" className="dugme-sade mt-2 sm:mt-0" disabled={!hazir || onay === "bekliyor"} onClick={() => yaz("cerez", "bekliyor")}>
        Seçimimi değiştir
      </button>
    </p>
  );
}
