"use client";
import Link from "next/link";
import { Check, GitCompareArrows, Plus } from "lucide-react";
import { duyur } from "@/components/Duyuru";
import { YonRozeti } from "@/components/ProgramKarti";
import { BARAJ, puanTuruDal, puanYaz, type DalKod } from "@/lib/dus";
import { kiyasDegistir, listeDegistir, puanSayi, useKiyas, useListe, usePuan } from "@/lib/store";

/** Program sayfasındaki etkileşimli kutu: listeye ekle, karşılaştır, kayıtlı puanla yön */
export function ProgramIslem({ slug, dal, taban, tabanDonem }: { slug: string; dal: DalKod; taban: number | null; tabanDonem: string | null }) {
  const liste = useListe();
  const kiyas = useKiyas();
  const puan = usePuan();
  const tur = puanTuruDal(dal);
  const benim = puanSayi(puan[tur]);
  const listede = liste.includes(slug), kiyasta = kiyas.includes(slug);
  return (
    <div className="kart">
      <div className="flex flex-wrap gap-2">
        <button type="button" aria-pressed={listede} onClick={() => { if (!listeDegistir(slug)) duyur("Tercih listeniz dolu: en fazla 30 program."); }}
          className={listede ? "dugme-ana" : "dugme-sade"}>
          {listede ? <Check size={18} aria-hidden="true" /> : <Plus size={18} aria-hidden="true" />}{listede ? "Tercih listemde" : "Tercih listeme ekle"}
        </button>
        <button type="button" aria-pressed={kiyasta} onClick={() => { if (!kiyasDegistir(slug)) duyur("En fazla 3 program karşılaştırılabilir."); }}
          className={`dugme-sade ${kiyasta ? "border-gul text-gul" : ""}`}>
          <GitCompareArrows size={18} aria-hidden="true" />{kiyasta ? "Karşılaştırmada" : "Karşılaştırmaya ekle"}
        </button>
      </div>
      <div className="mt-4 border-t border-cizgi pt-4 text-[15px]">
        {benim == null ? (
          <p>Bu dalda <b>{tur} puanı</b> kullanılır. Puanınızı <Link href="/#puan" className="font-semibold text-gul underline underline-offset-4">ana sayfada</Link> girerseniz burada son dönemin en küçük puanıyla karşılaştırılır.</p>
        ) : (
          <div className="flex flex-wrap items-center gap-2">
            <span>{tur} puanınız <b className="sayi">{puanYaz(benim)}</b>{taban != null && <> · en küçük puan ({tabanDonem}) <b className="sayi">{puanYaz(taban)}</b></>}</span>
            {taban == null ? <span className="text-soluk">Son sonuçta yerleşen olmadığı için karşılaştırılacak puan yok.</span> : <YonRozeti puan={benim} taban={taban} />}
            {benim < BARAJ && <span className="w-full font-semibold text-gul">{BARAJ}&apos;in altındaki puanlar yerleştirmeye alınmaz (kılavuz md. 5.5).</span>}
          </div>
        )}
      </div>
    </div>
  );
}
