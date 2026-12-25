import Link from "next/link";
import { JsGerekli } from "@/components/JsGerekli";
import { KaynakNotu } from "@/components/KaynakNotu";
import { Arama } from "@/components/Arama";
import { Ld } from "@/components/Ld";
import { DALLAR, DONEM_AD, SON_DONEM, sirala } from "@/lib/dus";
import { REHBER } from "@/lib/rehber";
import { SITE, pageMeta } from "@/lib/site";
import { DAL_SAYFALARI, IL_SAYFALARI, ILLER, PROGRAMLAR, ozet } from "@/lib/veri";

export const metadata = pageMeta(
  "DUS kadroları ve en küçük puanlar – Diş Uzman Yolu",
  `DUS kadrolarını dala ve ile göre arayın, ${PROGRAMLAR.length} programın ÖSYM'nin açıkladığı en küçük puanlarını puanınızla karşılaştırın, tercih listenizi hazırlayın.`,
  "/",
);

const bag = "font-semibold text-gul underline decoration-cizgi-koyu underline-offset-4 hover:decoration-gul";

export default function Sayfa() {
  // Aramanın varsayılan süzgeci: genel kontenjan (Arama VARSAYILAN ile aynı)
  const genel = PROGRAMLAR.filter((p) => p.tur === "uni" && !p.yabanci);
  const ilk = sirala(genel.map(ozet), "taban-azalan").slice(0, 24);
  const acik = PROGRAMLAR.filter((p) => p.kontenjanlar[SON_DONEM]).length;
  return (
    <main>
      <Ld veri={{ "@type": "WebSite", name: SITE.name, url: SITE.url + "/", inLanguage: "tr" }} />
      <div className="border-b border-cizgi bg-marka-acik">
        <div className="mx-auto max-w-6xl px-4 pt-8 pb-8 md:pt-12 md:pb-10">
          <p className="text-[13px] font-bold tracking-wide text-gul uppercase">DUS tercih rehberi</p>
          <h1 className="mt-1.5 max-w-3xl text-[2rem] leading-tight font-extrabold md:text-5xl">Uzmanlık tercihinizi resmî verilerle planlayın</h1>
          <p className="mt-3 max-w-2xl text-lg text-soluk">
            {DONEM_AD[SON_DONEM]} döneminde {acik} programda uzmanlık öğrencisi kadrosu açıldı; aramada son dört dönemin {genel.length} genel kontenjan programı var. Kadroları dala ve ile göre arayın,
            ÖSYM&apos;nin açıkladığı en küçük puanları kendi puanınızla karşılaştırın, tercih listenizi taslak olarak hazırlayın.
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 pt-8">
        <JsGerekli arac="Arama ve puan karşılaştırması" />
        <Arama ilk={ilk} iller={ILLER.map((i) => i.ad)} toplam={genel.length} />
        <KaynakNotu />

        <section aria-labelledby="dal-baslik" className="mt-14">
          <h2 id="dal-baslik" className="text-xl font-extrabold">Uzmanlık dallarına göre</h2>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {DALLAR.filter((d) => DAL_SAYFALARI.some((x) => x.kod === d.kod)).map((d) => (
              <li key={d.kod}>
                <Link prefetch={false} href={`/dal/${d.slug}/`} className="kart flex min-h-11 items-center gap-3 py-4 font-bold hover:border-gul md:py-4">
                  <span aria-hidden="true" className="size-3 shrink-0 rounded-full" style={{ background: d.renk }} />
                  {d.ad}
                  <span className="sayi ml-auto text-[15px] font-normal text-soluk">{PROGRAMLAR.filter((p) => p.dal === d.kod).length}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="il-baslik" className="mt-12">
          <h2 id="il-baslik" className="text-xl font-extrabold">İllere göre</h2>
          <ul className="mt-4 flex flex-wrap gap-2">
            {IL_SAYFALARI.map((i) => (
              <li key={i.slug}>
                <Link prefetch={false} href={`/il/${i.slug}/`} className="dugme-sade px-4 text-[15px] font-semibold">
                  {i.ad} <span className="sayi text-soluk">{i.programlar.length}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="rehber-baslik" className="mt-12">
          <h2 id="rehber-baslik" className="text-xl font-extrabold">Tercihten önce okuyun</h2>
          <ul className="mt-4 grid gap-3 md:grid-cols-2">
            {REHBER.map((r) => (
              <li key={r.slug} className="kart">
                <h3 className="font-bold"><Link prefetch={false} href={`/rehber/${r.slug}/`} className="hover:text-gul hover:underline">{r.baslik}</Link></h3>
                <p className="mt-1 text-[15px] text-soluk">{r.ozet}</p>
              </li>
            ))}
          </ul>
          <p className="mt-6 text-[15px] text-soluk">
            Veriler ÖSYM&apos;nin 2025 ve 2026 dönemlerine ait kontenjan tabloları ve en küçük/en büyük puan belgelerinden alınmıştır.
            Belgelerin listesi <Link href="/hakkinda/" className={bag}>Hakkında</Link> sayfasındadır.
          </p>
        </section>
      </div>
    </main>
  );
}
