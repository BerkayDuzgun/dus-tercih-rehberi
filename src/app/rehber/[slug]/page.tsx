import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { AdSlot } from "@/components/AdSlot";
import { SayfaBandi } from "@/components/Kabuk";
import { Ld, kirinti } from "@/components/Ld";
import { BARAJ, DALLAR, DONEM_AD, TERCIH_SINIRI, dalBul, puanYaz } from "@/lib/dus";
import { REHBER, type RehberSlug } from "@/lib/rehber";
import { BASLIK_SINIRI, EK, SITE, pageMeta, sigdir } from "@/lib/site";
import { EK_PROGRAMLAR, PROGRAMLAR, belge, dalDonemOzeti, ekSatirlari } from "@/lib/veri";
import { TAKVIM, adim, aralik, noktali } from "@/lib/takvim";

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
        <dd>ÖSYM&apos;nin o dönemdeki kodu. Kodlar her dönemin tablosunda yeniden verilir: bir programın kodu aynı kalabilir ya da değişebilir; aynı kod başka bir dönemde başka bir programı da gösterebilir. Bu sitede bu yüzden dönemler kodla değil, programın adı ve kontenjan türüyle eşleştirilir.</dd>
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
        <li>
          Ek yerleştirme sonuçlarını: ek yerleştirmenin ayrı bir belgesi vardır. Bu sitedeki en küçük puanlar ana yerleştirmeye aittir; ek yerleştirme
          sonuçları program sayfalarında ayrı satırda gösterilir (<Link href="/rehber/ek-tercih/">ek tercih</Link>).
        </li>
      </ul>
      <p>Bu yüzden sitedeki “tabanın üstünde / altında / sınırda” göstergeleri yalnızca geçmiş dönemle bir karşılaştırmadır, tahmin değildir.</p>
    </>
  );
}

function Takvim() {
  const satir = TAKVIM.adimlar.map((a) => [a.ad, aralik(a)]);
  return (
    <>
      <p>ÖSYM sınav takviminde {TAKVIM.yil} için tek bir DUS oturumu yer alıyor. Tarihler şöyle:</p>
      <div tabIndex={0} role="region" aria-label="Tablo (yana kaydırılabilir)" className="my-4 overflow-x-auto rounded-2xl border border-cizgi bg-yuzey">
        <table className="w-full text-[15px]">
          <caption className="sr-only">{TAKVIM.sinav} takvimi</caption>
          <tbody>
            {satir.map(([a, t]) => (
              <tr key={a} className="border-b border-cizgi last:border-0"><th scope="row" className="px-3 py-2.5 text-left">{a}</th><td className="px-3 py-2.5 tabular-nums">{t}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
      <Kaynak><a href={TAKVIM.kaynak.url} rel="noopener">{TAKVIM.kaynak.ad}</a> (osym.gov.tr), okunma: {noktali(TAKVIM.kaynak.okundu)}.</Kaynak>
      <p>
        Tercih tarihleri ve kontenjan tablosu, sonuçlardan sonra ÖSYM&apos;nin tercih kılavuzuyla duyurulur; şu an yayımlanmış değildir. ÖSYM takvimi
        değiştirebilir: başvurudan önce osym.gov.tr&apos;deki güncel takvime ve {TAKVIM.sinav} başvuru kılavuzuna bakın.
      </p>
      <p>
        Başvuru döneminde yabancı dil belgenizin geçerliliğini de denetleyin: beş yıllık süre, ilgili dönemin başvurusunun ilk gününe göre hesaplanır
        (<Link href="/rehber/tercih-kurallari/">tercih kuralları</Link>).
      </p>
    </>
  );
}

const KILAVUZ1 = belge("2026-1", "kilavuz")!;
const EK_TERCIH = belge("2026-1", "ekTercih")!;
const EK_SONUC = belge("2026-1", "ekSonuc")!;
const EK_KONT = belge("2026-1", "ekKontenjan")!;
const TERCIH1 = belge("2026-1", "tercih")!;

function Sira() {
  return (
    <>
      <p>
        DUS&apos;ta yerleştirme bilgisayarla ve tek seferde yapılır. ÖSYM adayları puanlarına, tercih sıralarına ve programların kontenjanlarına göre
        yerleştirir. Bu ilkenin pratikteki anlamı basittir: <b>puanınızın yettiği ilk tercihinize yerleşirsiniz</b>; ondan sonraki tercihlerinize sıra gelmez.
      </p>
      <Kaynak><Kilavuz md="5.2" s={27} /></Kaynak>
      <h2>Puan üstünlüğü ve tercih sırası</h2>
      <p>
        Bir programın kontenjanları, o programı tercih eden adaylar arasından puanı en yüksek olanlarla doldurulur. Siz bir programa yetecek puanı
        aldıysanız, o program listenizde kaçıncı sıradaysa oraya yerleşirsiniz; listede daha aşağıda kalan programlar değerlendirilmez. Kılavuzun ifadesiyle,
        “yeterli puan alınması koşuluyla tercih sırası da önem kazanmaktadır”; bu yüzden tercihleri en çok istediğiniz programdan başlayarak sıralamak
        sizin yararınızadır.
      </p>
      <Kaynak><Kilavuz md="5.7" s={28} /></Kaynak>
      <h2>Eşit puan</h2>
      <p>
        Puanlar eşitse, o uzmanlık dalını daha üst sırada tercih etmiş adaya öncelik verilir. Puanı da tercih sırası da aynı olan adaylar birlikte
        yerleştirilir; ÖSYM belgelerinde yerleşen sayısının yanındaki yıldız bunu gösterir.
      </p>
      <Kaynak><Kilavuz md="5.8" s={29} /></Kaynak>
      <h2>Sık yapılan sıralama hataları</h2>
      <ul>
        <li>
          <b>“Garanti” programı en üste koymak.</b> Puanınızın rahatça yettiği bir programı listenin başına koyarsanız oraya yerleşirsiniz; altındaki, daha
          çok istediğiniz programlara sıra gelmez. Garanti olarak düşündüğünüz programlar listenin sonunda durmalıdır.
        </li>
        <li>
          <b>Yalnız tabanı yüksek programları yazmak.</b> Bütün tercihleriniz geçmiş en küçük puanların üstündeyse hiçbir programa yerleşememe olasılığı
          artar. En fazla {TERCIH_SINIRI} tercih hakkınız var; hepsini kullanmak zorunda değilsiniz ama listenin sonuna puanınızın yettiği birkaç program eklemek
          bu olasılığı azaltır.
        </li>
        <li>
          <b>Yanlış puanla karşılaştırmak.</b> Oral Patoloji&apos;ye T puanıyla, diğer dallara K puanıyla yerleştirilir (<Link href="/rehber/dus-puani-k-ve-t/">K ve T puanı</Link>).
        </li>
        <li>
          <b>Tercih edemeyeceğiniz kontenjanı yazmak.</b> Yabancı uyruklu ve bakanlık kontenjanlarını yalnız belirli adaylar tercih edebilir
          (<Link href="/rehber/ozel-kosullar/">özel koşullar</Link>).
        </li>
      </ul>
      <h2>Bu sitedeki uyarılar</h2>
      <p>
        <Link href="/tercihlerim/">Tercih listeniz</Link> sayfası, girdiğiniz puanı her programın son en küçük puanıyla karşılaştırır ve yukarıdaki kurallara
        göre uyarı verir: kartında “Tabanın üstünde” yazan (puanınız son en küçük puanın 0,5 puandan fazla üstünde) ilk tercihiniz, aynı puan türünde ve aynı
        kontenjan türünde tabanı daha yüksek bir tercihin üstündeyse “alttaki tercihe sıra gelmeyebilir” der; puan türü eksikse, puanınız {BARAJ}&apos;in altındaysa, listede kısıtlı kontenjan varsa ya da hiçbir tercihte puanınız tabanın
        açıkça üstünde değilse bunu söyler.
      </p>
      <p>
        Bu uyarılar kesin değildir. Geçmiş dönemin en küçük puanı yeni dönemin tabanı değildir: kontenjanlar, aday sayısı ve adayların tercihleri her dönem
        değişir. Uyarılar yalnız listenizi gözden geçirmeniz içindir; son karar sizindir.
      </p>
    </>
  );
}

function Ek() {
  const son = EK_PROGRAMLAR.filter((p) => p.ek["2026-1"]).map((p) => ({ p, e: p.ek["2026-1"]!, a: p.sonuclar["2026-1"]! }));
  const ek25 = ekSatirlari("2025-2");
  const toplam = (d: "2026-2" | "2026-1") => DALLAR.map((x) => dalDonemOzeti(x.kod).find((o) => o.donem === d)!).reduce((t, o) => ({ k: t.k + o.kont, b: t.b + o.bos }), { k: 0, b: 0 });
  const t1 = toplam("2026-1"), t2 = toplam("2026-2");
  return (
    <>
      <p>
        Ana yerleştirmeden sonra boş kalan kontenjanlar için ÖSYM merkezî olarak bir <b>ek yerleştirme</b> yapar. Ek yerleştirme ayrı bir tercih dönemidir:
        boş kontenjanlar ayrı bir tabloyla duyurulur, adaylar yeniden tercih yapar ve sonuçlar ayrı bir belgeyle açıklanır.
      </p>
      <h2>Kontenjanlar neden boşalır?</h2>
      <p>Kılavuz üç neden sayar:</p>
      <ul>
        <li>adayların o programı tercih etmemesi,</li>
        <li>yerleştirilen adayın durumunun atanmaya uygun olmaması,</li>
        <li>yerleştirilen adayın süresi içinde kayıt için başvurmaması.</li>
      </ul>
      <Kaynak><a href={KILAVUZ1.adres} rel="noopener">2026-DUS 1. Dönem Başvuru Kılavuzu</a>, bölüm 7 “Ek Yerleştirme” (PDF sayfa 31); aynı bölüm <a href={KILAVUZ.adres} rel="noopener">2026-DUS 2. Dönem Başvuru Kılavuzu</a>nda da var (PDF sayfa 31)</Kaynak>
      <p>
        Verilere bakınca DUS&apos;ta ana yerleştirmede neredeyse hiç kontenjan boş kalmıyor. Boş kalan kontenjan: 2026/1&apos;de {t1.k} kontenjandan {t1.b},
        2026/2&apos;de {t2.k} kontenjandan {t2.b}. Buna karşın 2026/1 ek yerleştirmesinde {son.length} kontenjan yeniden açıldı ve bu programların hepsinde ana
        yerleştirmede yerleşen sayısı kontenjana eşitti. Yani ek yerleştirmeye çıkan kontenjanlar, ana yerleştirmeden sonra boşalmıştır; belgeler hangi nedenle
        boşaldığını söylemez.
      </p>
      <h2>Kimler katılabilir?</h2>
      <p>Ek yerleştirmeye tercih yapabilmek için şu üç koşulun hepsi gerekir:</p>
      <ol>
        <li>o dönemin DUS&apos;una girmiş olmak,</li>
        <li>o dönemin sonuçlarıyla hiçbir programa yerleşmemiş olmak,</li>
        <li>yerleştirmede esas alınan puanın {BARAJ} ya da daha yüksek olması.</li>
      </ol>
      <p>Yani ana yerleştirmede bir programa yerleşen aday, daha iyi bir program için ek tercih yapamaz.</p>
      <Kaynak><a href={KILAVUZ1.adres} rel="noopener">2026-DUS 1. Dönem Başvuru Kılavuzu</a>, bölüm 7 (PDF sayfa 31)</Kaynak>
      <h2>Kurallar ve farklar</h2>
      <ul>
        <li>
          Tercih ve yerleştirme, o dönemin başvuru kılavuzundaki ilke ve kurallara göre yapılır: en fazla {TERCIH_SINIRI} tercih, {BARAJ} barajı, yabancı dil
          yeterliliği, puan türü ve özel koşullar ana yerleştirmedeki gibidir.
        </li>
        <li>Tercih yalnız boş kontenjan tablosundaki programlara yapılabilir; tablo ana yerleştirmedekinden çok daha kısadır.</li>
        <li>
          Ek yerleştirme ücretlidir (2026/1&apos;de 170 TL): ücret tercih süresi içinde ve bitiminden sonraki ilk gün 23.59&apos;a kadar ÖSYM&apos;nin ödeme
          sayfasından kartla yatırılır. Ücreti yatırmayanların tercihleri yerleştirmeye alınmaz. Şehit eşi ve çocukları, gaziler ve gazi eşi ile çocuklarından
          ücret alınmaz.
        </li>
        <li>Tercih süresi bittikten sonra tercihler değiştirilemez; dilekçeyle değişiklik istekleri işleme alınmaz.</li>
        <li>Sonuçlar ÖSYM&apos;nin sitesinde ilan edilir; ilandan bir iş günü sonra başlayarak 10 iş günü içinde kayıt yaptırmak zorunludur.</li>
      </ul>
      <Kaynak>
        <a href={EK_TERCIH.adres} rel="noopener">2026-DUS 1. Dönem Ek Tercih Kılavuzu</a>, “Ek Yerleştirmeye İlişkin Bilgi” (PDF sayfa 1);
        {" "}<a href={KILAVUZ1.adres} rel="noopener">2026-DUS 1. Dönem Başvuru Kılavuzu</a>, bölüm 7 ve md. 5.5 (PDF sayfa 27 ve 31)
      </Kaynak>
      <h2>Sonraki sınava etkisi</h2>
      <p>
        Ek yerleştirmeyle bir programa yerleşip eğitime başlamayan aday, bunu izleyen ilk sınavda puan kesintisiyle karşılaşabilir: bir uzmanlık programına
        yerleştirildiği hâlde eğitime başlamayanların takip eden ilk sınavdaki yerleştirme puanı %5 düşürülür. Kılavuz, bir önceki dönemin “yerleştirme/ek
        yerleştirme” sonucunu birlikte anar.
      </p>
      <Kaynak><Kilavuz md="1.6" s={5} />; 2026-DUS 1. Dönem Başvuru Kılavuzu, “Uzmanlık Öğrenciliği Durumu” (PDF sayfa 12)</Kaynak>
      <h2>2026/1 ek yerleştirmesi</h2>
      <p>2026/1 ek yerleştirmede {son.length} programda birer genel kontenjan vardı; hepsi doldu.</p>
      <div tabIndex={0} role="region" aria-label="Tablo (yana kaydırılabilir)" className="my-4 overflow-x-auto rounded-2xl border border-cizgi bg-yuzey">
        <table className="tablo">
          <caption className="sr-only">2026/1 ek yerleştirme sonuçları ve aynı programın ana yerleştirmedeki en küçük puanı</caption>
          <thead>
            <tr><th scope="col">Program</th><th scope="col">Ek kontenjan</th><th scope="col">Ek yerleştirme en küçük</th><th scope="col">Ana yerleştirme en küçük (2026/1)</th></tr>
          </thead>
          <tbody>
            {son.map(({ p, e, a }) => (
              <tr key={p.slug}>
                <td><Link href={`/program/${p.slug}/`}>{p.kurum}</Link><small className="ek">{dalBul(p.dal)!.ad}</small></td>
                <td data-label="Ek kontenjan" className="sayi">{e.kontenjan}</td>
                <td data-label="Ek en küçük" className="sayi">{puanYaz(e.enKucuk)}</td>
                <td data-label="Ana en küçük" className="sayi">{puanYaz(a.enKucuk)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p>
        Ek yerleştirmenin puanı tek bir adayın puanıdır ve o turda boş kontenjanlar, tercih yapabilen adaylar ve ücret koşulu değişik olduğu için ana
        yerleştirmenin en küçük puanıyla aynı şey değildir. Bu sitede ek yerleştirme puanı taban olarak kullanılmaz; program sayfalarında ayrı satırda
        “ek yerleştirme” etiketiyle gösterilir.
      </p>
      <Kaynak>
        <a href={EK_KONT.adres} rel="noopener">2026-DUS 1. Dönem ek kontenjan tablosu</a> (PDF sayfa 1);{" "}
        <a href={EK_SONUC.adres} rel="noopener">2026-DUS 1. Dönem ek yerleştirme en küçük ve en büyük puanlar</a> (PDF sayfa 1)
      </Kaynak>
      <h2>2025/2 ek yerleştirmesi</h2>
      <p>
        2025/2 ek yerleştirmede {ek25.length} kontenjan vardı; {ek25.filter((s) => s.yerlesen > 0).length} tanesine aday yerleşti. Bu dönemin ek kontenjan tablosu
        sitede yok; satırlar ana yerleştirme belgesindeki aynı program koduyla eşleştirilir. Bu dönemde hiçbiri bir program sayfasına bağlanmadı: Gülhane satırlarında
        2025 belgeleri kontenjan türünü (üniversite ya da bakanlık) yazmıyor, Erciyes Üniversitesi Protetik Diş Tedavisi ise 2026 kontenjan tablolarında yer almadığı
        için sitede sayfası yok.
      </p>
      <div tabIndex={0} role="region" aria-label="Tablo (yana kaydırılabilir)" className="my-4 overflow-x-auto rounded-2xl border border-cizgi bg-yuzey">
        <table className="tablo">
          <caption className="sr-only">2025/2 ek yerleştirme sonuçları</caption>
          <thead>
            <tr><th scope="col">Program</th><th scope="col">Kontenjan türü</th><th scope="col">Ek kontenjan</th><th scope="col">Yerleşen</th><th scope="col">En küçük puan</th></tr>
          </thead>
          <tbody>
            {ek25.map((s) => {
              const [uni, fak, dal] = s.ad.split("/");
              return (
                <tr key={`${s.kod}-${s.kontenjanTuru}`}>
                  <td>{s.program ? <Link href={`/program/${s.program.slug}/`}>{s.program.kurum}</Link> : `${uni} ${fak}`}<small className="ek">{s.program ? dalBul(s.program.dal)!.ad : dal}</small></td>
                  <td data-label="Kontenjan türü">{s.kontenjanTuru}</td>
                  <td data-label="Ek kontenjan" className="sayi">{s.kontenjan}</td>
                  <td data-label="Yerleşen" className="sayi">{s.yerlesen}</td>
                  <td data-label="En küçük" className="sayi">{puanYaz(s.enKucuk)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <Kaynak><a href={belge("2025-2", "ekSonuc")!.adres} rel="noopener">2025-DUS 2. Dönem ek yerleştirme en küçük ve en büyük puanlar</a> (PDF sayfa 1); ÖSYM duyurusu 7 Ocak 2026</Kaynak>
      <p>
        2026/2 için tercih kılavuzu, boş kontenjan kalırsa ek yerleştirme yapılacağını ve tarihlerin ÖSYM&apos;nin sitesinden duyurulacağını söylüyor. Bu dönemin
        ek yerleştirme belgeleri yayımlandığında siteye eklenecek.
      </p>
      <Kaynak><a href={TERCIH.adres} rel="noopener">2026-DUS 2. Dönem Tercih Kılavuzu</a>, “Ek Yerleştirmeye İlişkin Bilgi” (PDF sayfa 1)</Kaynak>
    </>
  );
}

function Ozel() {
  const say = (d: "2026-2" | "2026-1", n: number) => PROGRAMLAR.filter((p) => p.kontenjanlar[d]?.ozel.some((o) => o.no === n)).length;
  return (
    <>
      <p>
        ÖSYM kontenjan tablosunun son sütunu “Özel Koşullar ve Açıklamalar”dır. Burada yalnız numaralar yazar (ör. 8). Her numaranın metni, o dönemin
        <b> tercih kılavuzundaki</b> “Özel Koşul ve Açıklamalar” sayfasında “Bk. 8” biçiminde verilir. Bu sitede her program sayfası, numarayı ve metnini birlikte gösterir.
      </p>
      <h2>Özel koşul neden önemli?</h2>
      <p>
        Özel koşullar, kurumların belirlediği ve yazılı sınavla ölçülemeyen niteliklerdir. Bir programın koşulunu taşımadığı hâlde o programı tercih edip
        puanıyla yerleşen adayı program kabul etmez; aday yerleşmeden doğan bütün haklarını kaybeder. Bu yüzden tercih etmeden önce her programın
        numaralarını okuyun.
      </p>
      <Kaynak><Kilavuz md="5.7" s={28} /></Kaynak>
      <h2>Numaralar dönemin kılavuzuna aittir</h2>
      <p>
        Numaraların listesi her dönemin tercih kılavuzunda ayrıca yayımlanır ve dönemden döneme değişebilir. 2026/2 kılavuzunda Bk. 1, 4 ve 8; 2026/1
        kılavuzunda Bk. 2, 4, 5, 6, 7 ve 8 vardı. Bir programın koşulunu okurken her zaman o dönemin kılavuzuna bakın.
      </p>
      <Kaynak>
        <a href={TERCIH.adres} rel="noopener">2026-DUS 2. Dönem Tercih Kılavuzu</a> ve <a href={TERCIH1.adres} rel="noopener">2026-DUS 1. Dönem Tercih Kılavuzu</a>, “Özel Koşul ve Açıklamalar” (PDF sayfa 2)
      </Kaynak>
      <h2>2026/2 kılavuzundaki numaralar</h2>
      <dl>
        <dt>Bk. 1: Misafir Askerî Personel (MAP)</dt>
        <dd>
          Bu kontenjanları yalnız kimlik bilgileri Millî Savunma Bakanlığınca ÖSYM&apos;ye bildirilen misafir askerî personel tercih edebilir. Bildirilmeyen adayların
          tercihleri dikkate alınmaz. 2026/2&apos;de {say("2026-2", 1)} programda.
        </dd>
        <dt>Bk. 4: İçişleri Bakanlığı</dt>
        <dd>
          İçişleri Bakanlığı ile Sağlık Bilimleri Üniversitesi arasındaki protokol kapsamındaki kontenjanlar; yalnız İçişleri Bakanlığınca kimlik bilgileri
          bildirilen adaylar tercih edebilir. Bu kontenjanlara yerleşenler eğitimlerine Sağlık Bilimleri Üniversitesi Gülhane Diş Hekimliği Fakültesinde
          (Ankara) devam eder. 2026/2&apos;de {say("2026-2", 4)} programda.
        </dd>
        <dt>Bk. 8: vakıf üniversitesi</dt>
        <dd>
          Bu üniversitenin diş hekimliği uzmanlık öğrencileri, özel kanunlardaki hakları saklı kalmak kaydıyla İş Kanunu ve 506 sayılı Sosyal Sigortalar
          Kanunu hükümlerine tabidir. Başvuru kılavuzu aynı hükmü vakıf üniversiteleri için söyler. 2026/2&apos;de {say("2026-2", 8)} programda.
        </dd>
      </dl>
      <Kaynak><Kilavuz md="5.10, 5.11 ve 5.12" s={29} />; 2026-DUS 2. Dönem Tercih Kılavuzu, PDF sayfa 2</Kaynak>
      <h2>2026/1 kılavuzundaki MSB numaraları</h2>
      <p>
        2026/1&apos;de Millî Savunma Bakanlığı adına açılan kontenjanlar Bk. 2, 5, 6 ve 7 ile işaretlenmişti ({say("2026-1", 2)} program): bu kontenjanları yalnız MSB&apos;ce
        kimlik bilgileri bildirilen adaylar tercih edebilir; TSK mensubu personel yalnız bu kontenjanları tercih edebilir; yerleşenler eğitimlerine Gülhane
        Diş Hekimliği Fakültesinde devam eder; TSK mensupları için özel mevzuat hükümleri saklıdır. MSB adına sınava girenler, aynı dalda kendi kuvvet
        komutanlığının kontenjanı varsa önce onu, sonra diğer kuvvet komutanlıklarınınkini tercih etmelidir; aksi hâlde tercih geçersiz sayılır.
      </p>
      <Kaynak><a href={TERCIH1.adres} rel="noopener">2026-DUS 1. Dönem Tercih Kılavuzu</a>, “Özel Koşul ve Açıklamalar” (PDF sayfa 2)</Kaynak>
      <h2>Kontenjan türü ile özel koşul farkı</h2>
      <p>
        Yabancı uyruklu kontenjanı bir özel koşul numarası değil, ayrı bir kontenjan türüdür: kontenjan tablosunda ayrı sütunda, sonuç belgesinde ayrı satırda
        yer alır. T.C. uyruklu adaylar ve uyruğundan biri T.C. olan çift uyruklu adaylar bu kontenjanları tercih edemez.
      </p>
      <Kaynak><Kilavuz md="5.7" s={28} /></Kaynak>
    </>
  );
}

const ICERIK: Record<RehberSlug, () => ReactNode> = {
  "tercih-sirasi": Sira,
  "ek-tercih": Ek,
  "ozel-kosullar": Ozel,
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
        { "@type": "Article", headline: r.baslik, description: r.aciklama, inLanguage: "tr", datePublished: r.tarih, dateModified: r.tarih,
          mainEntityOfPage: SITE.url + yol, author: { "@type": "Organization", name: SITE.name, url: SITE.url + "/" }, publisher: { "@type": "Organization", name: SITE.name, url: SITE.url + "/" } },
        // Takvim yazısında Event: yalnız ad, tarih ve düzenleyen (yer ve saat belgede yok)
        ...(r.slug === "2027-dus-takvimi" ? [{ "@type": "Event", name: TAKVIM.sinav, startDate: adim("sinav").bas,
          organizer: { "@type": "Organization", name: "ÖSYM", url: "https://www.osym.gov.tr/" } }] : []),
      ] }} />
      <SayfaBandi etiket="Rehber" baslik={r.baslik} aciklama={r.ozet} />
      <article className="metin">
        <Icerik />
        <AdSlot yer="icerik" />
        <h2>Diğer yazılar</h2>
        <ul>
          {REHBER.filter((x) => x.slug !== r.slug).map((x) => <li key={x.slug}><Link href={`/rehber/${x.slug}/`}>{x.baslik}</Link></li>)}
        </ul>
        <p className="text-[15px] text-soluk">Son güncelleme: {new Date(r.tarih).toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" })}. Bir hata görürseniz <Link href="/iletisim/">bildirin</Link>.</p>
      </article>
    </main>
  );
}
