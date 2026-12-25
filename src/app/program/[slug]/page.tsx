import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AdSlot } from "@/components/AdSlot";
import { SayfaBandi } from "@/components/Kabuk";
import { Ld, kirinti } from "@/components/Ld";
import { ProgramIslem } from "@/components/ProgramIslem";
import { Fragment } from "react";
import { DONEMLER, DONEM_AD, TUR_AD, dalBul, puanTuruDal, puanYaz, slugla } from "@/lib/dus";
import { metaAciklama, metaBaslik, programAdi } from "@/lib/meta";
import { pageMeta } from "@/lib/site";
import { DAL_SAYFALARI, IL_SAYFALARI, PROGRAM, PROGRAMLAR, belge, ince, kontenjanSayi, sonSonuc, yayimTarihi, yayimYaz, type Program } from "@/lib/veri";
import { ilgiliProgramlar, type IlgiliAday } from "@/lib/ilgili";

export const dynamicParams = false;
export function generateStaticParams() {
  return PROGRAMLAR.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = PROGRAM.get((await params).slug);
  if (!p) return {};
  const m = pageMeta(metaBaslik(p), metaAciklama(p), `/program/${p.slug}/`);
  return ince(p) ? { ...m, robots: { index: false, follow: true } } : m;
}

/** İlgili bağlantı seçimi için bütün programların dar özeti (derlemede bir kez) */
const ADAYLAR: IlgiliAday[] = PROGRAMLAR.map((x) => {
  const r = sonSonuc(x);
  return { slug: x.slug, kurum: x.kurum, il: x.il, dal: x.dal, yabanci: x.yabanci, son: r ? { donem: r.donem, enKucuk: r.enKucuk } : null, dizinde: !ince(x) };
});
const ADAY = new Map(ADAYLAR.map((a) => [a.slug, a]));

const bag = "font-semibold text-gul underline decoration-cizgi-koyu underline-offset-4 hover:decoration-gul";

export default async function Sayfa({ params }: { params: Promise<{ slug: string }> }) {
  const p = PROGRAM.get((await params).slug);
  if (!p) notFound();
  const dal = dalBul(p.dal)!;
  const tur = puanTuruDal(p.dal);
  const r = sonSonuc(p);
  const dalSayfa = DAL_SAYFALARI.find((d) => d.kod === p.dal);
  const ilSayfa = IL_SAYFALARI.find((i) => i.ad === p.il);
  const tablolar = DONEMLER.filter((d) => p.kontenjanlar[d]);
  const birlikte = DONEMLER.some((d) => p.sonuclar[d]?.birlikte);
  // İlgili programlar: aynı kurum, aynı ilde aynı dal, başka illerde yakın puanlı aynı dal (en çok 8)
  const ilgili = ilgiliProgramlar(ADAY.get(p.slug)!, ADAYLAR);
  const gruplar = ([
    ["ilgili-kurum", `${p.kurum} içinde`, ilgili.kurum],
    ["ilgili-il", `${p.il} ilinde ${dal.ad}`, ilgili.il],
    ["ilgili-yakin", `Başka illerde, en küçük puanı yakın ${dal.ad} programları`, ilgili.yakin],
  ] as const).filter(([, , l]) => l.length > 0);
  const ekVar = DONEMLER.some((d) => p.ek[d]);
  const KAYNAK_AD = { kontenjan: "kontenjan tablosu", sonuc: "en küçük ve en büyük puanlar", ekKontenjan: "ek yerleştirme kontenjan tablosu", ekSonuc: "ek yerleştirme en küçük ve en büyük puanlar" } as const;
  const kaynaklar = DONEMLER.flatMap((d) => (["kontenjan", "sonuc", "ekKontenjan", "ekSonuc"] as const).flatMap((rol) => {
    const b = belge(d, rol);
    const sayfa = { kontenjan: p.kontenjanlar[d]?.sayfa, sonuc: p.sonuclar[d]?.sayfa, ekKontenjan: p.ek[d]?.kontenjanSayfa, ekSonuc: p.ek[d]?.sayfa }[rol];
    return b && sayfa ? [{ d, rol, b, sayfa }] : [];
  }));

  return (
    <main>
      <Ld veri={kirinti([["Ana sayfa", "/"], ...(dalSayfa ? [[dal.ad, `/dal/${dal.slug}/`] as [string, string]] : []), [programAdi(p), `/program/${p.slug}/`]])} />
      <SayfaBandi genislik="max-w-3xl" etiket={`${dal.ad} · ${p.il}`} baslik={programAdi(p)}>
        <div className="mt-4 flex flex-wrap gap-2 text-[14px] font-bold">
          <span className="rounded-full bg-yuzey px-3 py-1">{tur} puanıyla yerleştirme</span>
          <span className="rounded-full bg-yuzey px-3 py-1">{p.tur === "uni" ? (p.yabanci ? "Yabancı uyruklu kontenjanı" : "Genel kontenjan") : TUR_AD[p.tur]}</span>
        </div>
      </SayfaBandi>

      <div className="mx-auto max-w-3xl px-4 py-8">
        <ProgramIslem slug={p.slug} dal={p.dal} taban={r?.enKucuk ?? null} tabanDonem={r ? DONEM_AD[r.donem] : null} />

        <section aria-labelledby="puan-baslik" className="mt-10">
          <h2 id="puan-baslik" className="text-xl font-extrabold">Dönemlere göre en küçük ve en büyük puanlar</h2>
          <p className="mt-1 text-soluk">ÖSYM&apos;nin yerleştirme sonuçlarına ilişkin en küçük ve en büyük puan belgelerinden. Puanlar {tur} puanıdır.</p>
          <div tabIndex={0} role="region" aria-label="Dönemlere göre puan tablosu" className="mt-4 overflow-x-auto rounded-2xl border border-cizgi bg-yuzey">
            <table className="tablo">
              <caption className="sr-only">{programAdi(p)}: dönemlere göre kontenjan, yerleşen ve puanlar</caption>
              <thead>
                <tr><th scope="col">Dönem</th><th scope="col">Kontenjan</th><th scope="col">Yerleşen</th><th scope="col">Boş</th><th scope="col">En küçük</th><th scope="col">En büyük</th></tr>
              </thead>
              <tbody>
                {DONEMLER.map((d) => {
                  const s = p.sonuclar[d];
                  const e = p.ek[d];
                  return (
                    <Fragment key={d}>
                    <tr>
                      <th scope="row">{DONEM_AD[d]}</th>
                      {s ? (
                        <>
                          <td data-label="Kontenjan" className="sayi">{s.kontenjan}</td>
                          <td data-label="Yerleşen" className="sayi">{s.yerlesen}{s.birlikte && <span aria-label=", birlikte yerleştirme"> ★</span>}</td>
                          <td data-label="Boş" className="sayi">{s.bos}</td>
                          <td data-label="En küçük" className="sayi font-bold">{s.enKucuk == null ? <span className="font-normal text-soluk">— yerleşen yok</span> : puanYaz(s.enKucuk)}</td>
                          <td data-label="En büyük" className="sayi">{s.enBuyuk == null ? <span className="text-soluk">—</span> : puanYaz(s.enBuyuk)}</td>
                        </>
                      ) : (
                        <td colSpan={5} className="text-soluk">
                          {p.eslesmedi.includes(d) ? "Önceki dönemle eşleştirilemedi (aşağıdaki nota bakın)." : "Bu dönemin belgesinde bu program yok."}
                        </td>
                      )}
                    </tr>
                    {e && (
                      <tr className="border-l-4 border-l-ardic bg-ardic-acik/40">
                        <th scope="row" className="font-semibold"><span className="text-ardic">{DONEM_AD[d]} ek yerleştirme</span><span className="block text-[13px] font-normal text-soluk">ayrı tur, taban sayılmaz</span></th>
                        <td data-label="Ek kontenjan" className="sayi">{e.kontenjan}</td>
                        <td data-label="Yerleşen" className="sayi">{e.yerlesen}{e.birlikte && <span aria-label=", birlikte yerleştirme"> ★</span>}</td>
                        <td data-label="Boş" className="sayi">{e.bos}</td>
                        <td data-label="En küçük" className="sayi">{e.enKucuk == null ? <span className="text-soluk">— yerleşen yok</span> : puanYaz(e.enKucuk)}</td>
                        <td data-label="En büyük" className="sayi">{e.enBuyuk == null ? <span className="text-soluk">—</span> : puanYaz(e.enBuyuk)}</td>
                      </tr>
                    )}
                    </Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
          <ul className="mt-3 space-y-1 text-[15px] text-soluk">
            {birlikte && <li>★ Yerleşen sayısı kontenjandan fazla: eşit puanlı adaylar birlikte yerleştirildi (puanı ve tercih sırası aynı olan adaylar, kılavuz md. 5.8).</li>}
            {ekVar && (
              <li>
                <strong className="text-murekkep">Ek yerleştirme</strong> satırı ayrı bir turdur: ana yerleştirmeden sonra boş kalan
                kontenjanlara, o dönem hiçbir programa yerleşmemiş adaylar arasından yapılır (başvuru kılavuzu böl. 7). Puanı az
                adayın tercihiyle oluşur (çoğu zaman tek bir adayın puanıdır); bu yüzden ana yerleştirmenin en küçük puanı yerine kullanılmaz.{" "}
                <Link href="/rehber/ek-tercih/" className={bag}>Ek tercih nasıl işler?</Link>
              </li>
            )}
            {DONEMLER.some((d) => (p.sonuclar[d] && p.sonuclar[d].enKucuk == null) || (p.ek[d] && p.ek[d].enKucuk == null)) && <li>“— yerleşen yok”: belgede puan yerine “--” yazıyor; o dönem bu programa kimse yerleşmedi.</li>}
            {p.eslesmedi.length > 0 && <li>Gülhane&apos;de aynı dalda hem üniversite hem bakanlık kontenjanı var; 2025 belgelerinde kontenjan türü yazmadığı için hangi satırın bu programa ait olduğu bilinemez. Yanlış eşleştirme yapmamak için bu dönemler boş bırakıldı.</li>}
            <li>Bu bir tahmin değildir: yeni dönemde kontenjan ve aday sayısı değişince en küçük puan da değişir.</li>
          </ul>
        </section>

        <section aria-labelledby="kont-baslik" className="mt-10">
          <h2 id="kont-baslik" className="text-xl font-extrabold">Kontenjan ve özel koşullar</h2>
          <div className="mt-4 space-y-4">
            {tablolar.map((d) => {
              const k = p.kontenjanlar[d]!;
              return (
                <div key={d} className="kart">
                  <h3 className="font-bold">{DONEM_AD[d]} kontenjan tablosu</h3>
                  <dl className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1 text-[15px] sm:grid-cols-3">
                    <div><dt className="text-soluk">Kontenjan</dt><dd className="sayi text-lg font-bold">{kontenjanSayi(p, k) ?? "—"}</dd></div>
                    <div><dt className="text-soluk">ÖSYM program kodu</dt><dd className="sayi text-lg font-bold">{k.kod}</dd></div>
                    <div><dt className="text-soluk">Puan türü</dt><dd className="sayi text-lg font-bold">{k.puanTuru}</dd></div>
                  </dl>
                  {k.ozel.length > 0 ? (
                    <div className="mt-3 border-t border-cizgi pt-3 text-[15px]">
                      <p className="font-bold">Özel koşul ve açıklamalar</p>
                      <ul className="mt-1 space-y-2">
                        {k.ozel.map((o) => <li key={o.no}><span className="sayi font-bold">Bk. {o.no}</span> {o.metin || "Metin tercih kılavuzunda."}</li>)}
                      </ul>
                    </div>
                  ) : <p className="mt-3 border-t border-cizgi pt-3 text-[15px] text-soluk">Bu dönem için özel koşul belirtilmemiş.</p>}
                </div>
              );
            })}
          </div>
          <p className="mt-3 text-[15px] text-soluk">
            Program kodu dönemden döneme değişebilir (aynı da kalabilir); tercih yaparken o dönemin ÖSYM kontenjan tablosundaki kodu kullanın.
            2027 kontenjanları henüz yayımlanmadı.
          </p>
        </section>

        <AdSlot yer="icerik" />

        <section aria-labelledby="kaynak-baslik" className="mt-10">
          <h2 id="kaynak-baslik" className="text-xl font-extrabold">Kaynak belgeler</h2>
          <ul className="mt-3 space-y-1.5 text-[15px]">
            {kaynaklar.map(({ d, rol, b, sayfa }) => (
              <li key={`${d}-${rol}`}>
                <a href={`${b.adres}#page=${sayfa}`} className={bag} rel="noopener">{`ÖSYM ${DONEM_AD[d]} ${KAYNAK_AD[rol]}`}</a>, sayfa {sayfa}; yayım tarihi: {yayimYaz(yayimTarihi(d, rol))}
              </li>
            ))}
          </ul>
        </section>

        {(gruplar.length > 0 || dalSayfa || ilSayfa) && (
          <section aria-labelledby="ilgili-baslik" className="mt-10">
            <h2 id="ilgili-baslik" className="text-xl font-extrabold">İlgili sayfalar</h2>
            {gruplar.map(([id, baslik, liste]) => (
              <Fragment key={id}>
                <h3 id={id} className="mt-5 text-[15px] font-bold text-soluk">{baslik}</h3>
                <ul aria-labelledby={id} className="mt-2 space-y-2">
                  {liste.map((a) => <IlgiliSatir key={a.slug} x={PROGRAM.get(a.slug)!} a={a} kurumsuz={id === "ilgili-kurum"} />)}
                </ul>
              </Fragment>
            ))}
            <p className="mt-4 flex flex-wrap gap-2">
              {dalSayfa && <Link href={`/dal/${dal.slug}/`} className="dugme-sade text-[15px]">Bütün {dal.ad} programları</Link>}
              {ilSayfa && <Link href={`/il/${slugla(p.il)}/`} className="dugme-sade text-[15px]">{p.il} programları</Link>}
            </p>
          </section>
        )}
      </div>
    </main>
  );
}

/** Bir ilgili program: ad ve yalnızca veri (en yeni en küçük puan ve dönemi) */
function IlgiliSatir({ x, a, kurumsuz }: { x: Program; a: IlgiliAday; kurumsuz: boolean }) {
  // Kurum grubunda başlık kurumu zaten söylüyor: bağlantıda yalnız dal (ve kontenjan türü)
  const ad = kurumsuz ? programAdi(x).slice(x.kurum.length + 2) : programAdi(x);
  return (
    <li>
      <Link href={`/program/${x.slug}/`} prefetch={false} className={bag}>{ad}</Link>
      <span className="block text-[14px] text-soluk">
        {a.son ? <>en küçük puan <span className="sayi">{puanYaz(a.son.enKucuk)}</span> · {DONEM_AD[a.son.donem]}</> : "yerleştirme sonucu yok"}
      </span>
    </li>
  );
}
