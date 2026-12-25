import type { Metadata } from "next";
import { KaynakNotu } from "@/components/KaynakNotu";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AdSlot } from "@/components/AdSlot";
import { SayfaBandi } from "@/components/Kabuk";
import { Ld, kirinti } from "@/components/Ld";
import { Ozet } from "@/components/Ozet";
import { ProgramTablosu, ozetSayilar } from "@/components/ProgramTablosu";
import { DONEM_AD, puanTuruDal, puanYaz } from "@/lib/dus";
import { BASLIK_SINIRI, EK, pageMeta, sigdir } from "@/lib/site";
import { DAL_SAYFALARI, dalDonemOzeti } from "@/lib/veri";

const yuzde = (x: number | null) => (x == null ? "—" : `%${(x * 100).toLocaleString("tr-TR", { maximumFractionDigits: 1 })}`);
const bag = "font-semibold text-gul underline decoration-cizgi-koyu underline-offset-4 hover:decoration-gul";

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
      <SayfaBandi genislik="max-w-4xl" etiket="Uzmanlık dalı" baslik={`${d.ad} DUS kadroları`}
        aciklama={<>{d.programlar.length} program, {iller} il. Yerleştirmede <b>{puanTuruDal(d.kod)} puanı</b> kullanılır (kılavuz md. 4.2).</>} />
      <div className="mx-auto max-w-4xl px-4 py-8">
        <Ozet o={o} />
        <p className="mt-4 max-w-[75ch] text-[15px] text-soluk">
          Aralık, 2026/2&apos;de en az bir adayın yerleştiği genel kontenjanlı programların en küçük puanlarıdır (bakanlık ve yabancı uyruklu kontenjanlar hariç). Tablo, en yeni kontenjan ve sonuç bilgisini gösterir;
          program adını seçerek dört dönemlik ayrıntıyı ve kaynak belgeleri görebilirsiniz. ★: eşit puanlı adaylar birlikte yerleştirildi.
        </p>
        <DonemOzeti kod={d.kod} ad={d.ad} />
        <h2 className="mt-8 mb-3 text-xl font-extrabold">Programlar</h2>
        <ProgramTablosu programlar={d.programlar} sutun="il" baslik={`${d.ad} programları`} />
        <KaynakNotu />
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

/** Dört dönemin olgusal özeti: ÖSYM sonuç belgelerinden hesaplanır, yorum içermez */
function DonemOzeti({ kod, ad }: { kod: Parameters<typeof dalDonemOzeti>[0]; ad: string }) {
  const o = dalDonemOzeti(kod);
  const son = o[0]!;
  return (
    <section aria-labelledby="donem-ozet" className="mt-10">
      <h2 id="donem-ozet" className="text-xl font-extrabold">Dört dönemin özeti</h2>
      <p className="mt-1 max-w-[75ch] text-[15px] text-soluk">ÖSYM&apos;nin en küçük ve en büyük puan belgelerindeki {ad} satırlarından hesaplandı; bütün kontenjan türleri dahil, ek yerleştirme hariç.</p>
      <div tabIndex={0} role="region" aria-label={`${ad} dönem özeti tablosu`} className="mt-4 overflow-x-auto rounded-2xl border border-cizgi bg-yuzey">
        <table className="tablo">
          <caption className="sr-only">{ad}: dönemlere göre kontenjan, yerleşen, boş kalan ve en küçük puan aralığı</caption>
          <thead>
            <tr><th scope="col">Dönem</th><th scope="col">Program</th><th scope="col">Kontenjan</th><th scope="col">Yerleşen</th><th scope="col">Boş kalan</th><th scope="col">En küçük puan aralığı (genel)</th></tr>
          </thead>
          <tbody>
            {o.map((x) => (
              <tr key={x.donem}>
                <th scope="row">{DONEM_AD[x.donem]}</th>
                <td data-label="Program" className="sayi">{x.satir}</td>
                <td data-label="Kontenjan" className="sayi">{x.kont}</td>
                <td data-label="Yerleşen" className="sayi">{x.yerlesen}</td>
                <td data-label="Boş kalan" className="sayi">{x.bos} <small>({yuzde(x.bosOran)}){x.bos > x.kont - x.yerlesen ? " ¹" : ""}{x.yerlesenYok ? ` · ${x.yerlesenYok} programda yerleşen yok` : ""}</small></td>
                <td data-label="En küçük puan aralığı (genel)" className="sayi">{x.min == null ? "—" : `${puanYaz(x.min, 2)}–${puanYaz(x.max, 2)}`}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-[14px] text-soluk">
        Program: belgedeki satır sayısı (yabancı uyruklu kontenjanı ayrı satırdır). Yerleşen, eşit puanlı adaylar birlikte yerleştirildiğinde kontenjanı aşabilir;
        bu yüzden boş kalan sayısı kontenjan eksi yerleşenden büyük olabilir (¹: o dönem bir programda birlikte yerleştirme olurken başka bir programda kontenjan boş kaldı).
        Aralık yalnız üniversitelerin genel kontenjanlarından; 2025 belgelerinde kurum türü yazmadığı için Gülhane satırları aralığa girmez.
      </p>
      {son.enYuksek.length > 0 && (
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {([["En yüksek en küçük puan", son.enYuksek], ["En düşük en küçük puan", son.enDusuk]] as const).map(([b, l]) => (
            <div key={b} className="kart">
              <h3 className="font-bold">{b} ({DONEM_AD[son.donem]}, genel)</h3>
              <ol className="mt-2 list-decimal space-y-1 pl-5 text-[15px]">
                {l.map(({ p, e }) => <li key={p.slug}><Link href={`/program/${p.slug}/`} prefetch={false} className={bag}>{p.kurum}</Link> <span className="sayi">{puanYaz(e)}</span></li>)}
              </ol>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
