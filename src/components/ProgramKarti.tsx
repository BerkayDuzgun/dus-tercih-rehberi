"use client";
import Link from "next/link";
import { Check, GitCompareArrows, Plus } from "lucide-react";
import { DONEM_AD, TUR_AD, dalBul, puanTuruDal, puanYaz, yon, YON_AD, YON_RENK, type ProgramOzet } from "@/lib/dus";
import { duyur } from "@/components/Duyuru";
import { kiyasDegistir, listeDegistir, puanSayi, useKiyas, useListe, usePuan } from "@/lib/store";

/** Kullanıcının puanını programın puan türüne göre seçer (Oral Patoloji T, diğerleri K) */
export function puanFor(p: { d: ProgramOzet["d"] }, puan: { K: string; T: string }) {
  return puanSayi(puan[puanTuruDal(p.d)]);
}

export function YonRozeti({ puan, taban }: { puan: number | null; taban: number | null }) {
  const y = yon(puan, taban);
  if (!y) return null;
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-cizgi bg-yuzey px-2.5 py-0.5 text-[14px] font-bold" style={{ color: YON_RENK[y] }}>
      <span aria-hidden="true" className="size-2 rounded-full" style={{ background: YON_RENK[y] }} />
      {YON_AD[y]}
    </span>
  );
}

export function Rozet({ children }: { children: React.ReactNode }) {
  return <span className="inline-flex items-center rounded-full bg-marka-acik px-2.5 py-0.5 text-[13px] font-bold text-gul">{children}</span>;
}

/** Arama sonucu kartı: sol şerit dal rengi; başlık programın kalıcı sayfasına gider */
export function ProgramKarti({ p }: { p: ProgramOzet }) {
  const liste = useListe();
  const kiyas = useKiyas();
  const puan = usePuan();
  const dal = dalBul(p.d)!;
  const listede = liste.includes(p.s);
  const kiyasta = kiyas.includes(p.s);
  const benim = puanFor(p, puan);
  return (
    <li className="kart relative flex flex-col overflow-hidden pl-6 md:pl-7">
      <span aria-hidden="true" className="absolute inset-y-0 left-0 w-1.5" style={{ background: dal.renk }} />
      <p id={`kart-ust-${p.s}`} className="text-[14px] font-bold text-soluk">{dal.ad} · {p.il}</p>
      <h3 id={`kart-${p.s}`} className="mt-1 text-[17px] leading-snug font-extrabold">
        <Link prefetch={false} href={`/program/${p.s}/`} className="underline-offset-4 hover:text-gul hover:underline">{p.u}</Link>
      </h3>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {p.t !== "uni" && <Rozet>{TUR_AD[p.t]}</Rozet>}
        {p.y && <Rozet>Yabancı uyruklu</Rozet>}
        {p.o && <Rozet>Özel koşul</Rozet>}
        {puanTuruDal(p.d) === "T" && <Rozet>T puanı</Rozet>}
        {p.e && <Rozet>Ek yerleştirme sonucu var</Rozet>}
      </div>
      <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1 text-[15px]">
        <div>
          <dt className="text-soluk">En küçük puan{p.r ? ` (${DONEM_AD[p.r.d]})` : ""}</dt>
          <dd className="sayi text-lg font-bold">{p.r ? (p.r.e == null ? "yerleşen yok" : puanYaz(p.r.e)) : "—"}</dd>
        </div>
        <div>
          <dt className="text-soluk">Kontenjan ({DONEM_AD[p.kd]})</dt>
          <dd className="sayi text-lg font-bold">{p.k ?? "—"}</dd>
        </div>
      </dl>
      {p.r?.x && <p className="mt-1 text-[14px] text-soluk">★ Eşit puanlı adaylar birlikte yerleştirildi.</p>}
      {benim != null && <div className="mt-2"><YonRozeti puan={benim} taban={p.r?.e ?? null} /></div>}
      <div className="mt-auto flex flex-wrap gap-2 pt-4">
        <button type="button" onClick={() => { if (!listeDegistir(p.s)) duyur("Tercih listeniz dolu: en fazla 30 program."); }}
          aria-pressed={listede} aria-describedby={`kart-${p.s} kart-ust-${p.s}`} className={listede ? "dugme-ana px-4 text-[15px]" : "dugme-sade px-4 text-[15px]"}>
          {listede ? <Check size={18} aria-hidden="true" /> : <Plus size={18} aria-hidden="true" />}
          {listede ? "Listede" : "Listeye ekle"}
        </button>
        <button type="button" onClick={() => { if (!kiyasDegistir(p.s)) duyur("En fazla 3 program karşılaştırılabilir."); }}
          aria-pressed={kiyasta} aria-describedby={`kart-${p.s} kart-ust-${p.s}`} className={`dugme-sade px-4 text-[15px] ${kiyasta ? "border-gul text-gul" : ""}`}>
          <GitCompareArrows size={18} aria-hidden="true" />
          {kiyasta ? "Karşılaştırmada" : "Karşılaştır"}
        </button>
      </div>
    </li>
  );
}
