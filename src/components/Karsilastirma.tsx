"use client";
import Link from "next/link";
import { useMemo } from "react";
import { X } from "lucide-react";
import { puanFor, YonRozeti } from "@/components/ProgramKarti";
import { DONEMLER, DONEM_AD, KIYAS_SINIRI, TUR_AD, dalBul, puanTuruDal, puanYaz, type ProgramOzet } from "@/lib/dus";
import { useProgramlar } from "@/lib/istemciVeri";
import { listeDegistir, useKiyas, useListe, usePuan, yaz } from "@/lib/store";
import { duyur } from "@/components/Duyuru";

/** En fazla 3 programı yan yana gösterir. Masaüstünde sütun, telefonda programlar alt alta kart olur. */
export function Karsilastirma() {
  const kiyas = useKiyas();
  const veri = useProgramlar(kiyas.length > 0);
  const liste = useListe();
  const puan = usePuan();
  const harita = useMemo(() => (Array.isArray(veri) ? new Map(veri.map((p) => [p.s, p])) : null), [veri]);
  const secili = harita ? kiyas.map((s) => harita.get(s)).filter((x): x is ProgramOzet => !!x) : [];

  if (veri === "hata") return <p className="kart">Program listesi yüklenemedi. Bağlantınızı denetleyip sayfayı yenileyin.</p>;
  if (kiyas.length === 0) {
    return (
      <div className="kart text-center">
        <p className="text-lg font-bold">Karşılaştırılacak program yok.</p>
        <p className="mt-1 text-soluk">Arama sonuçlarında ya da program sayfasında “Karşılaştır” düğmesiyle en fazla {KIYAS_SINIRI} program ekleyin.</p>
        <Link href="/" className="dugme-ana mt-4">Program ara</Link>
      </div>
    );
  }
  if (!harita) return <p aria-live="polite">Yükleniyor…</p>;

  const satirlar: [string, (p: ProgramOzet) => React.ReactNode][] = [
    ["Dal", (p) => dalBul(p.d)!.ad],
    ["İl", (p) => p.il],
    ["Kontenjan türü", (p) => (p.t !== "uni" ? TUR_AD[p.t] : p.y ? "Yabancı uyruklu" : "Genel")],
    ["Puan türü", (p) => `${puanTuruDal(p.d)} puanı`],
    ["Kontenjan", (p) => <span className="sayi">{p.k ?? "—"} <span className="text-[13px] text-soluk">{DONEM_AD[p.kd]}</span></span>],
    ...DONEMLER.map((d, i) => [`En küçük puan ${DONEM_AD[d]}`, (p: ProgramOzet) => {
      const g = p.g[i];
      return g === 0 ? <span className="text-soluk">belgede yok</span> : g == null ? <span className="text-soluk">yerleşen yok</span> : <span className="sayi font-bold">{puanYaz(g)}</span>;
    }] as [string, (p: ProgramOzet) => React.ReactNode]),
    ["Puanınıza göre", (p) => {
      const b = puanFor(p, puan);
      if (b == null) return <span className="text-soluk">{puanTuruDal(p.d)} puanınızı ana sayfada girin</span>;
      if (p.r?.e == null) return <span className="text-soluk">Son sonuçta yerleşen yok</span>;
      return <YonRozeti puan={b} taban={p.r.e} />;
    }],
    ["Özel koşul", (p) => (p.o ? "Var (program sayfasında)" : "Yok")],
  ];

  const cikar = (s: string) => yaz("kiyas", kiyas.filter((x) => x !== s));
  const listeDugme = (p: ProgramOzet) => (
    <button type="button" aria-pressed={liste.includes(p.s)} onClick={() => { if (!listeDegistir(p.s)) duyur("Tercih listeniz dolu: en fazla 30 program."); }}
      className={liste.includes(p.s) ? "dugme-ana px-4 text-[15px]" : "dugme-sade px-4 text-[15px]"}>
      {liste.includes(p.s) ? "Listede" : "Listeye ekle"}
    </button>
  );

  return (
    <div>
      {/* Telefon: her program bir kart */}
      <ul className="grid gap-4 md:hidden">
        {secili.map((p) => (
          <li key={p.s} className="kart relative overflow-hidden pl-6">
            <span aria-hidden="true" className="absolute inset-y-0 left-0 w-1.5" style={{ background: dalBul(p.d)!.renk }} />
            <h2 className="text-[17px] font-extrabold"><Link href={`/program/${p.s}/`} className="underline-offset-4 hover:text-gul hover:underline">{p.u}</Link></h2>
            <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-[15px]">
              {satirlar.map(([ad, f]) => (
                <div key={ad} className="contents"><dt className="text-soluk">{ad}</dt><dd>{f(p)}</dd></div>
              ))}
            </dl>
            <div className="mt-4 flex flex-wrap gap-2">
              {listeDugme(p)}
              <button type="button" onClick={() => cikar(p.s)} className="dugme-sade px-4 text-[15px] text-gul"><X size={16} aria-hidden="true" /> Çıkar</button>
            </div>
          </li>
        ))}
      </ul>
      <div tabIndex={0} role="region" aria-label="Karşılaştırma tablosu (yana kaydırılabilir)" className="hidden overflow-x-auto rounded-2xl border border-cizgi bg-yuzey md:block">
        <table className="w-full min-w-[640px] table-fixed text-[15px]">
          <caption className="sr-only">Seçilen programların karşılaştırması</caption>
          <thead>
            <tr className="border-b border-cizgi">
              <td className="w-40 p-3" />
              {secili.map((p) => (
                <th key={p.s} scope="col" className="p-3 text-left align-top">
                  <span aria-hidden="true" className="mb-2 block h-1.5 w-10 rounded-full" style={{ background: dalBul(p.d)!.renk }} />
                  <Link href={`/program/${p.s}/`} className="flex min-h-11 items-center font-extrabold underline-offset-4 hover:text-gul hover:underline">{p.u}</Link>
                  <span className="block text-[14px] font-semibold text-soluk">{dalBul(p.d)!.ad}</span>
                  <button type="button" onClick={() => cikar(p.s)} className="dugme mt-1 -ml-3 px-3 text-[14px] text-gul">
                    <X size={16} aria-hidden="true" /> Çıkar
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {satirlar.map(([ad, f]) => (
              <tr key={ad} className="border-b border-cizgi last:border-0">
                <th scope="row" className="p-3 text-left align-top text-[14px] font-bold text-soluk">{ad}</th>
                {secili.map((p) => <td key={p.s} className="p-3 align-top">{f(p)}</td>)}
              </tr>
            ))}
            <tr>
              <th scope="row" className="p-3 text-left text-[14px] font-bold text-soluk">Tercih listesi</th>
              {secili.map((p) => (
                <td key={p.s} className="p-3">{listeDugme(p)}</td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-[15px] text-soluk">
        “Belgede yok”: program o dönemin en küçük/en büyük puan belgesinde yok ya da (Gülhane 2025) güvenle eşleştirilemedi. “Puanınıza göre”
        satırı en yeni sonuçla karşılaştırır; tahmin değildir.
      </p>
      <button type="button" onClick={() => yaz("kiyas", [])} className="dugme-sade mt-4 text-gul">Karşılaştırmayı temizle</button>
    </div>
  );
}
