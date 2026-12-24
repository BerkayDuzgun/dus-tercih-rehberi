"use client";
import { useEffect, useState } from "react";
import { SITE } from "./site";
import type { ProgramOzet } from "./dus";

type Ham = { v: string; kurumlar: string[]; programlar: (Omit<ProgramOzet, "u"> & { u: number })[] };
let bekleyen: Promise<ProgramOzet[]> | null = null;
let hazir: ProgramOzet[] | null = null;

function yukle() {
  bekleyen ??= fetch(`${SITE.base}/data/programlar.json`)
    .then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json() as Promise<Ham>; })
    .then((h) => (hazir = h.programlar.map((p) => ({ ...p, u: h.kurumlar[p.u] ?? "" }))))
    .catch((e) => { bekleyen = null; throw e; });
  return bekleyen;
}

/** Bütün programların sade listesi. null: yükleniyor; "hata": okunamadı */
export function useProgramlar(): ProgramOzet[] | null | "hata" {
  const [d, setD] = useState<ProgramOzet[] | null | "hata">(hazir);
  useEffect(() => {
    if (hazir) return;
    let iptal = false;
    yukle().then((x) => { if (!iptal) setD(x); }, () => { if (!iptal) setD("hata"); });
    return () => { iptal = true; };
  }, []);
  return d;
}
