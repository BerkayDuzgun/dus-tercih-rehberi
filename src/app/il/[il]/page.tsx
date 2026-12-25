import type { Metadata } from "next";
import { KaynakNotu } from "@/components/KaynakNotu";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AdSlot } from "@/components/AdSlot";
import { SayfaBandi } from "@/components/Kabuk";
import { Ld, kirinti } from "@/components/Ld";
import { Ozet } from "@/components/Ozet";
import { ProgramTablosu, ozetSayilar } from "@/components/ProgramTablosu";
import { DALLAR } from "@/lib/dus";
import { BASLIK_SINIRI, EK, pageMeta, sigdir } from "@/lib/site";
import { IL_SAYFALARI } from "@/lib/veri";

export const dynamicParams = false;
export const generateStaticParams = () => IL_SAYFALARI.map((i) => ({ il: i.slug }));
const bul = async (params: Promise<{ il: string }>) => { const s = (await params).il; return IL_SAYFALARI.find((i) => i.slug === s); };

export async function generateMetadata({ params }: { params: Promise<{ il: string }> }): Promise<Metadata> {
  const i = await bul(params);
  if (!i) return {};
  const o = ozetSayilar(i.programlar);
  return pageMeta(
    sigdir(BASLIK_SINIRI, `${i.ad} DUS kadroları ve en küçük puanlar${EK}`, `${i.ad} DUS kadroları ve puanları${EK}`, `${i.ad} DUS kadroları${EK}`),
    `${i.ad} ilinde DUS: 2026/2'de ${o.acik} programda ${o.kont} kontenjan. Dallara göre programlar ve ÖSYM'nin açıkladığı en küçük puanlar.`,
    `/il/${i.slug}/`,
  );
}

export default async function Sayfa({ params }: { params: Promise<{ il: string }> }) {
  const i = await bul(params);
  if (!i) notFound();
  const o = ozetSayilar(i.programlar);
  const kurum = new Set(i.programlar.map((p) => p.kurum.replace(/, .*$/, ""))).size;
  return (
    <main>
      <Ld veri={kirinti([["Ana sayfa", "/"], [i.ad, `/il/${i.slug}/`]])} />
      <SayfaBandi genislik="max-w-4xl" etiket="İl" baslik={`${i.ad} DUS kadroları`} aciklama={`${i.programlar.length} program, ${kurum} fakülte.`} />
      <div className="mx-auto max-w-4xl px-4 py-8">
        <Ozet o={o} />
        <h2 className="mt-8 text-xl font-extrabold">Dallara göre</h2>
        <ul className="mt-3 flex flex-wrap gap-2">
          {DALLAR.map((d) => ({ d, n: i.programlar.filter((p) => p.dal === d.kod).length })).filter((x) => x.n).map(({ d, n }) => (
            <li key={d.kod} className="inline-flex items-center gap-2 rounded-full border border-cizgi bg-yuzey px-3 py-1.5 text-[15px]">
              <span aria-hidden="true" className="size-2.5 rounded-full" style={{ background: d.renk }} />{d.ad} <span className="sayi text-soluk">{n}</span>
            </li>
          ))}
        </ul>
        <h2 className="mt-8 mb-3 text-xl font-extrabold">Programlar</h2>
        <ProgramTablosu programlar={i.programlar} sutun="dal" baslik={`${i.ad} programları`} />
        <p className="mt-3 text-[15px] text-soluk">★: eşit puanlı adaylar birlikte yerleştirildi. Ayrıntı ve kaynak belgeler için program adını seçin.</p>
        <KaynakNotu />
        <AdSlot yer="icerik" />
        <h2 className="text-xl font-extrabold">Diğer iller</h2>
        <ul className="mt-3 flex flex-wrap gap-2">
          {IL_SAYFALARI.filter((x) => x.slug !== i.slug).map((x) => (
            <li key={x.slug}><Link href={`/il/${x.slug}/`} className="dugme-sade px-4 text-[15px] font-semibold">{x.ad}</Link></li>
          ))}
        </ul>
      </div>
    </main>
  );
}
