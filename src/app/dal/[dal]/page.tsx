import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AdSlot } from "@/components/AdSlot";
import { SayfaBandi } from "@/components/Kabuk";
import { Ld, kirinti } from "@/components/Ld";
import { Ozet } from "@/components/Ozet";
import { ProgramTablosu, ozetSayilar } from "@/components/ProgramTablosu";
import { puanTuruDal } from "@/lib/dus";
import { BASLIK_SINIRI, EK, pageMeta, sigdir } from "@/lib/site";
import { DAL_SAYFALARI } from "@/lib/veri";

export const dynamicParams = false;
export const generateStaticParams = () => DAL_SAYFALARI.map((d) => ({ dal: d.slug }));
const bul = async (params: Promise<{ dal: string }>) => { const s = (await params).dal; return DAL_SAYFALARI.find((d) => d.slug === s); };

export async function generateMetadata({ params }: { params: Promise<{ dal: string }> }): Promise<Metadata> {
  const d = await bul(params);
  if (!d) return {};
  const o = ozetSayilar(d.programlar);
  return pageMeta(
    sigdir(BASLIK_SINIRI, `${d.ad} DUS kadroları ve puanları${EK}`, `${d.ad} DUS kadroları${EK}`, `${d.ad} DUS kadroları`),
    `DUS ${d.ad}: 2026/2'de ${o.acik} programda ${o.kont} kontenjan. Üniversitelere göre kontenjanlar ve ÖSYM'nin açıkladığı en küçük puanlar.`,
    `/dal/${d.slug}/`,
  );
}

export default async function Sayfa({ params }: { params: Promise<{ dal: string }> }) {
  const d = await bul(params);
  if (!d) notFound();
  const o = ozetSayilar(d.programlar);
  const iller = new Set(d.programlar.map((p) => p.il)).size;
  return (
    <main>
      <Ld veri={kirinti([["Ana sayfa", "/"], [d.ad, `/dal/${d.slug}/`]])} />
      <SayfaBandi etiket="Uzmanlık dalı" baslik={`${d.ad} DUS kadroları`}
        aciklama={<>{d.programlar.length} program, {iller} il. Yerleştirmede <b>{puanTuruDal(d.kod)} puanı</b> kullanılır (kılavuz md. 4.2).</>} />
      <div className="mx-auto max-w-4xl px-4 py-8">
        <Ozet o={o} />
        <p className="mt-4 text-[15px] text-soluk">
          Aralık, 2026/2&apos;de en az bir adayın yerleştiği genel kontenjanlı programların en küçük puanlarıdır (bakanlık ve yabancı uyruklu kontenjanlar hariç). Tablo, en yeni kontenjan ve sonuç bilgisini gösterir;
          program adına dokunarak dört dönemlik ayrıntıyı ve kaynak belgeleri görebilirsiniz. ★: eşit puanlı adaylar birlikte yerleştirildi.
        </p>
        <h2 className="mt-8 mb-3 text-xl font-extrabold">Programlar</h2>
        <ProgramTablosu programlar={d.programlar} sutun="il" baslik={`${d.ad} programları`} />
        <AdSlot yer="icerik" />
        <h2 className="text-xl font-extrabold">Diğer dallar</h2>
        <ul className="mt-3 flex flex-wrap gap-2">
          {DAL_SAYFALARI.filter((x) => x.kod !== d.kod).map((x) => (
            <li key={x.kod}><Link href={`/dal/${x.slug}/`} className="dugme-sade px-4 text-[15px] font-semibold">{x.ad}</Link></li>
          ))}
        </ul>
      </div>
    </main>
  );
}
