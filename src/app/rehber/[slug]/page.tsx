import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { AdSlot } from "@/components/AdSlot";
import { SayfaBandi } from "@/components/Kabuk";
import { Ld, kirinti } from "@/components/Ld";
import { BARAJ, DALLAR, TERCIH_SINIRI, puanYaz } from "@/lib/dus";
import { REHBER, REHBER_TARIHI, type RehberSlug } from "@/lib/rehber";
import { BASLIK_SINIRI, EK, SITE, pageMeta, sigdir } from "@/lib/site";
import { PROGRAMLAR, belge } from "@/lib/veri";

export const dynamicParams = false;
export const generateStaticParams = () => REHBER.map((r) => ({ slug: r.slug }));
const bul = async (params: Promise<{ slug: string }>) => { const s = (await params).slug; return REHBER.find((r) => r.slug === s); };

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const r = await bul(params);
  return r ? pageMeta(sigdir(BASLIK_SINIRI, `${r.baslik}${EK}`, `${r.kisa}${EK}`, r.kisa), r.aciklama, `/rehber/${r.slug}/`) : {};
}

const KILAVUZ = belge("2026-2", "kilavuz")!;
const TERCIH = belge("2026-2", "tercih")!;
const SONUC = belge("2026-2", "sonuc")!;
/** Kaynak satırı: belge adı, madde ve PDF sayfası */
function Kaynak({ children }: { children: ReactNode }) {
  return <p className="border-l-4 border-ardic bg-ardic-acik/60 py-2 pr-3 pl-4 text-[15px]">Kaynak: {children}</p>;
}
const Kilavuz = ({ md, s }: { md: string; s: number }) => (
  <><a href={KILAVUZ.adres} rel="noopener">2026-DUS 2. Dönem Başvuru Kılavuzu</a>, md. {md} (PDF sayfa {s})</>
);

function Puan() {
  return (
    <>
      <p>
        DUS&apos;ta tek bir puan yoktur. ÖSYM her aday için iki ağırlıklı puan hesaplar: <b>Klinik Bilimler Puanı (K)</b> ve{" "}
        <b>Temel Bilimler Puanı (T)</b>. Hangi puanın kullanılacağı uzmanlık dalına göre değişir.
      </p>
      <h2>Hesap adımları</h2>
      <ol>
        <li>Her testte (Temel Bilimler Testi TBT ve Klinik Bilimler Testi KBT) ham puan bulunur: doğru sayısından yanlış sayısının dörtte biri çıkarılır.</li>
        <li>Ham puanlar, her test için ayrı ayrı, ortalaması 50 ve standart sapması 10 olan standart puanlara dönüştürülür.</li>
        <li>İki standart puan aşağıdaki ağırlıklarla toplanır.</li>
      </ol>
      <div tabIndex={0} role="region" aria-label="Tablo (yana kaydırılabilir)" className="my-4 overflow-x-auto rounded-2xl border border-cizgi bg-yuzey">
        <table className="w-full text-[15px]">
          <caption className="sr-only">K ve T puanının ağırlıkları</caption>
          <thead className="border-b border-cizgi bg-marka-acik/50">
            <tr><th scope="col" className="px-3 py-2 text-left">Puan</th><th scope="col" className="px-3 py-2 text-left">TBT standart puanı</th><th scope="col" className="px-3 py-2 text-left">KBT standart puanı</th></tr>
          </thead>
          <tbody>
            <tr className="border-b border-cizgi"><th scope="row" className="px-3 py-2 text-left">K puanı</th><td className="sayi px-3 py-2">0,4</td><td className="sayi px-3 py-2">0,6</td></tr>
            <tr><th scope="row" className="px-3 py-2 text-left">T puanı</th><td className="sayi px-3 py-2">0,6</td><td className="sayi px-3 py-2">0,4</td></tr>
          </tbody>
        </table>
      </div>
      <p>Yani K = 0,4 × TBT + 0,6 × KBT ve T = 0,6 × TBT + 0,4 × KBT (TBT ve KBT burada standart puanlardır).</p>
      <h2>Hangi dalda hangi puan?</h2>
      <p>
        Yerleştirmede <b>Oral Patoloji</b> dalı için <b>T puanı</b>, diğer bütün diş hekimliği uzmanlık dalları için <b>K puanı</b> kullanılır.
        Bu sitede “Puanınızla hangi programlar?” aracı da her programı dalına göre doğru puanla karşılaştırır.
      </p>
      <ul>
        {DALLAR.map((d) => <li key={d.kod}>{d.ad}: {d.kod === "oralpatoloji" ? "T" : "K"} puanı</li>)}
      </ul>
      <Kaynak><Kilavuz md="4.2" s={26} /></Kaynak>
      <h2>Netten puan neden hesaplanamaz?</h2>
      <p>
        Standart puana dönüşüm, o oturumdaki bütün adayların ortalamasına ve standart sapmasına bağlıdır. ÖSYM bu değerleri yayımlamadığı
        için doğru ve yanlış sayısından K ya da T puanı güvenilir biçimde hesaplanamaz. Bu yüzden sitede net hesaplayıcı yoktur; puanınızı ÖSYM
        sonuç belgenizden alıp yazmanız gerekir. Başka sitelerdeki “net → puan” hesapları bir varsayıma dayanır.
      </p>
      <h2>Baraj</h2>
      <p>
        Yerleştirmede esas alınan puanı {BARAJ} ya da daha yüksek olan adaylar tercih yapabilir; {BARAJ}&apos;in altındakiler yerleştirmeye alınmaz.
        Ayrıntı için <Link href="/rehber/tercih-kurallari/">tercih kuralları</Link> yazısına bakın.
      </p>
    </>
  );
}

function Kurallar() {
  return (
    <>
      <h2>Kimler tercih yapabilir?</h2>
      <p>
        DUS puanı (yerleştirmede esas alınan ağırlıklı mesleki bilgi sınavı puanı) <b>{BARAJ} ya da daha yüksek</b> olan adaylar tercih yapabilir.
        Puanı {BARAJ}&apos;ten düşük olanlar yerleştirme işlemine alınmaz.
      </p>
      <Kaynak><Kilavuz md="5.5" s={27} /></Kaynak>
      <h2>En fazla kaç tercih?</h2>
      <p>
        Adaylar <b>en fazla {TERCIH_SINIRI} tercih</b> yapabilir; bütün tercih haklarını kullanmak zorunda değildir. Yeterli puan alındığında tercih sırası
        da önem kazandığı için kılavuz, programların en çok istenenden başlayarak sıralanmasını önerir.
      </p>
      <Kaynak><Kilavuz md="5.5" s={27} />; aynı kılavuz md. 5.7 (PDF sayfa 28)</Kaynak>
      <h2>Yabancı dil şartı</h2>
      <p>
        Yerleştirme yapılabilmesi için yabancı dil yeterliliği aranır: İngilizce, Fransızca ya da Almancadan YDS&apos;de ya da Bakanlık veya YÖK&apos;ün
        yaptığı veya yaptırdığı sınavda 100 üzerinden en az 50 puan, ya da ÖSYM&apos;nin buna denk saydığı uluslararası bir belge. Sonuçlar sınav tarihinden
        itibaren beş yıl geçerlidir. Bu şartı sağlamayanlar yerleştirilse bile atamaları yapılmaz.
      </p>
      <Kaynak><Kilavuz md="1.5" s={4} />; aynı kılavuz md. 5.3 (PDF sayfa 27)</Kaynak>
      <h2>Genel ve yabancı uyruklu kontenjanlar</h2>
      <p>
        T.C. uyruklu adaylar ile T.C. uyruğunun yanında başka uyruğu da olan adaylar yalnız <b>genel</b> kontenjanları tercih edebilir.
        Yabancı uyruklu kontenjanlar, uyruğundan biri T.C. olmayan yabancı uyruklu adaylar içindir. Mavi kartlı, K.K.T.C. uyruklu ve Türk soylu
        adaylar için ayrı kurallar vardır.
      </p>
      <Kaynak><Kilavuz md="5.7" s={28} /></Kaynak>
      <h2>Bakanlık kontenjanları</h2>
      <p>
        İçişleri Bakanlığı ve Millî Savunma Bakanlığı adına açılan kontenjanları yalnız bu bakanlıkların sınavdan önce kimlik bilgilerini ÖSYM&apos;ye
        bildirdiği personel tercih edebilir. Başkaları bu kontenjanlara yerleşse bile ataması yapılmaz. Misafir Askerî Personel (MAP) kontenjanları da
        yalnız MSB&apos;nin bildirdiği adaylar içindir.
      </p>
      <Kaynak><Kilavuz md="5.10 ve 5.11" s={29} /></Kaynak>
      <h2>Özel koşullar</h2>
      <p>
        Özel koşullar, kurumların belirlediği ve yazılı sınavla ölçülemeyen niteliklerdir. Koşulu taşımadan bir programa yerleşen adayı program kabul
        etmez ve aday yerleşmeden doğan bütün haklarını kaybeder. Her programın özel koşulları, program sayfasında tercih kılavuzundaki metniyle gösterilir.
      </p>
      <Kaynak><Kilavuz md="5.7" s={28} />; <a href={TERCIH.adres} rel="noopener">2026-DUS 2. Dönem Tercih Kılavuzu</a>, “Özel Koşul ve Açıklamalar”</Kaynak>
      <h2>Eşit puan</h2>
      <p>
        Puanlar eşitse, o dalı daha üst sırada tercih etmiş adaya öncelik verilir. Puanı ve tercih sırası aynı olan adaylar programa birlikte
        yerleştirilir; bu yüzden bazı programlarda yerleşen sayısı kontenjandan fazladır.
      </p>
      <Kaynak><Kilavuz md="5.8" s={29} /></Kaynak>
    </>
  );
}

function Tablo() {
  const birlikte = PROGRAMLAR.filter((p) => p.sonuclar["2026-2"]?.birlikte).length;
  const ornek = PROGRAMLAR.find((p) => p.sonuclar["2026-2"]?.birlikte && p.sonuclar["2026-2"].kontenjan === 1);
  const os = ornek?.sonuclar["2026-2"];
  return (
    <>
      <p>
        Her yerleştirmeden sonra ÖSYM, “Yerleştirme Sonuçlarına İlişkin En Küçük ve En Büyük Puanlar” belgesini yayımlar. Bu sitedeki “en küçük puan”
        bilgisi bu belgelerden alınır. Belgede her program için şu sütunlar vardır:
      </p>
      <dl>
        <dt>Program kodu</dt>
        <dd>ÖSYM&apos;nin o dönemdeki kodu. Kodlar her dönem yeniden verilir: aynı kod başka bir dönemde başka bir programı gösterebilir. Bu sitede bu yüzden dönemler kodla değil, programın adı ve kontenjan türüyle eşleştirilir.</dd>
        <dt>Program adı</dt>
        <dd>“ÜNİVERSİTE/Fakülte/DAL” biçiminde.</dd>
        <dt>Kontenjan türü</dt>
        <dd>Genel ya da Yabancı Uyruklu.</dd>
        <dt>Kontenjan, yerleşen aday sayısı, boş kalan kontenjan</dt>
        <dd>Normalde kontenjan = yerleşen + boş kalan.</dd>
        <dt>En küçük ve en büyük puan</dt>
        <dd>O programa yerleşen adayların en düşük ve en yüksek puanı (Oral Patoloji&apos;de T, diğer dallarda K puanı).</dd>
      </dl>
      <h2>Yıldızlı satırlar (2*)</h2>
      <p>
        Yerleşen sayısının yanında yıldız varsa, yerleşen sayısı kontenjandan fazladır: puanı ve tercih sırası aynı olan adaylar programa birlikte
        yerleştirilmiştir. 2026/2&apos;de {birlikte} programda böyle oldu.
        {ornek && os && <> Örneğin <Link href={`/program/${ornek.slug}/`}>{ornek.kurum}, {DALLAR.find((d) => d.kod === ornek.dal)!.ad}</Link> programında kontenjan 1, yerleşen {os.yerlesen}; en küçük ve en büyük puan aynı ({puanYaz(os.enKucuk)}).</>}
        {" "}Bu sitede bu satırlar ★ ile gösterilir.
      </p>
      <Kaynak>
        <a href={SONUC.adres} rel="noopener">2026-DUS 2. Dönem en küçük ve en büyük puanlar</a> belgesinin dipnotu (Tıpta ve Diş Hekimliğinde Uzmanlık Eğitimi
        Yönetmeliği md. 13/4, Resmî Gazete 3 Eylül 2022, sayı 31942); <Kilavuz md="5.8" s={29} />
      </Kaynak>
      <h2>“--” işareti</h2>
      <p>
        Puan sütunlarında “--” varsa o programa kimse yerleşmemiştir; kontenjanın tamamı boş kalmıştır. Bu bir eksik veri değildir. Sitede “yerleşen yok”
        olarak gösterilir. Böyle bir programın tabanı “45” demek değildir: o dönem kimse tercih etmemiş ya da yerleşmemiş olabilir.
      </p>
      <h2>Bu tablo neyi söylemez?</h2>
      <ul>
        <li>Yeni dönemin tabanını: kontenjan, aday sayısı ve tercihler her dönem değişir.</li>
        <li>Ek yerleştirme sonuçlarını: bu sitedeki puanlar ana yerleştirmeye aittir.</li>
      </ul>
      <p>Bu yüzden sitedeki “tabanın üstünde / altında / sınırda” göstergeleri yalnızca geçmiş dönemle bir karşılaştırmadır, tahmin değildir.</p>
    </>
  );
}

function Takvim() {
  const satir = [
    ["Başvuru", "07.09.2027 – 15.09.2027"],
    ["Geç başvuru", "23.09.2027 (10.00–23.59)"],
    ["Sınav", "24.10.2027"],
    ["Sonuç", "18.11.2027"],
  ];
  return (
    <>
      <p>ÖSYM sınav takviminde 2027 için tek bir DUS oturumu yer alıyor. Tarihler şöyle:</p>
      <div tabIndex={0} role="region" aria-label="Tablo (yana kaydırılabilir)" className="my-4 overflow-x-auto rounded-2xl border border-cizgi bg-yuzey">
        <table className="w-full text-[15px]">
          <caption className="sr-only">2027-DUS takvimi</caption>
          <tbody>
            {satir.map(([a, t]) => (
              <tr key={a} className="border-b border-cizgi last:border-0"><th scope="row" className="px-3 py-2.5 text-left">{a}</th><td className="sayi px-3 py-2.5">{t}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
      <Kaynak><a href="https://www.osym.gov.tr/" rel="noopener">ÖSYM sınav takvimi</a> (osym.gov.tr), 24.12.2026&apos;da okundu.</Kaynak>
      <p>
        Tercih tarihleri ve kontenjan tablosu, sonuçlardan sonra ÖSYM&apos;nin tercih kılavuzuyla duyurulur; şu an yayımlanmış değildir. ÖSYM takvimi
        değiştirebilir: başvurudan önce osym.gov.tr&apos;deki güncel takvime ve 2027-DUS başvuru kılavuzuna bakın.
      </p>
      <p>
        Başvuru döneminde yabancı dil belgenizin geçerliliğini de denetleyin: beş yıllık süre, ilgili dönemin başvurusunun ilk gününe göre hesaplanır
        (<Link href="/rehber/tercih-kurallari/">tercih kuralları</Link>).
      </p>
    </>
  );
}

const ICERIK: Record<RehberSlug, () => ReactNode> = {
  "dus-puani-k-ve-t": Puan,
  "tercih-kurallari": Kurallar,
  "en-kucuk-puan-tablosu": Tablo,
  "2027-dus-takvimi": Takvim,
};

export default async function Sayfa({ params }: { params: Promise<{ slug: string }> }) {
  const r = await bul(params);
  if (!r) notFound();
  const Icerik = ICERIK[r.slug];
  const yol = `/rehber/${r.slug}/`;
  return (
    <main>
      <Ld veri={{ "@graph": [
        kirinti([["Ana sayfa", "/"], ["Rehber", "/rehber/"], [r.baslik, yol]]),
        { "@type": "Article", headline: r.baslik, description: r.aciklama, inLanguage: "tr", datePublished: REHBER_TARIHI, dateModified: REHBER_TARIHI,
          mainEntityOfPage: SITE.url + yol, author: { "@type": "Organization", name: SITE.name, url: SITE.url + "/" }, publisher: { "@type": "Organization", name: SITE.name, url: SITE.url + "/" } },
      ] }} />
      <SayfaBandi etiket="Rehber" baslik={r.baslik} aciklama={r.ozet} />
      <article className="metin">
        <Icerik />
        <AdSlot yer="icerik" />
        <h2>Diğer yazılar</h2>
        <ul>
          {REHBER.filter((x) => x.slug !== r.slug).map((x) => <li key={x.slug}><Link href={`/rehber/${x.slug}/`}>{x.baslik}</Link></li>)}
        </ul>
        <p className="text-[15px] text-soluk">Son güncelleme: 24 Aralık 2026. Bir hata görürseniz <Link href="/iletisim/">bildirin</Link>.</p>
      </article>
    </main>
  );
}
