import Link from "next/link";
import { SayfaBandi } from "@/components/Kabuk";
import { DONEM_AD, type Donem } from "@/lib/dus";
import { pageMeta } from "@/lib/site";
import { BELGELER, PROGRAMLAR, VERI_TARIHI, YAYIM_KAYNAK, yayimTarihi, yayimYaz } from "@/lib/veri";

const AD: Record<string, string> = { kilavuz: "Başvuru kılavuzu", tercih: "Tercih kılavuzu", kontenjan: "Kontenjan tablosu", sonuc: "En küçük ve en büyük puanlar",
  ekTercih: "Ek tercih kılavuzu", ekKontenjan: "Ek yerleştirme kontenjan tablosu", ekSonuc: "Ek yerleştirme en küçük ve en büyük puanlar" };

export const metadata = pageMeta(
  "Hakkında – Diş Uzman Yolu",
  "Diş Uzman Yolu'nun amacı, kullandığı ÖSYM belgeleri, dönemleri nasıl eşleştirdiği, verileri nasıl doğruladığı ve bağımsızlığı.",
  "/hakkinda/",
);

export default function Sayfa() {
  return (
    <main>
      <SayfaBandi etiket="Diş Uzman Yolu" baslik="Hakkında" />
      <div className="metin">
        <p>
          Diş Uzman Yolu, Diş Hekimliğinde Uzmanlık Eğitimi Giriş Sınavı (DUS) sonrasında tercih yapacak diş hekimleri için hazırlanan
          bağımsız ve ücretsiz bir rehberdir. Amacı, resmî belgelerde dağınık duran kadro, kontenjan ve puan bilgilerini aranabilir ve
          karşılaştırılabilir hâle getirmektir.
        </p>

        <h2>Veriler nereden geliyor?</h2>
        <p>
          Yalnızca ÖSYM&apos;nin yayımladığı resmî belgeler kullanılır: sınav ve tercih kılavuzları, kontenjan tabloları ve yerleştirme
          sonuçlarına ilişkin sayısal bilgiler. Gerektiğinde Resmî Gazete&apos;de yayımlanan mevzuata başvurulur. Başka sitelerin derlediği
          veriler kullanılmaz. Her sayfada bilginin hangi belgeden ve hangi dönemden alındığı belirtilir.
        </p>
        <p>
          Bir değer belgede yoksa tahmin edilmez; sitede “—” olarak gösterilir ve nedeni yazılır.
        </p>

        <h2>Veriler nasıl doğrulanıyor?</h2>
        <ol>
          <li>Belge bir ayrıştırıcıyla okunur; kayıt sayıları ve toplam kontenjan, belgedeki toplamlarla karşılaştırılır.</li>
          <li>Aynı belge, ilk okumanın kodunu görmeyen ikinci bir okuyucuyla ayrıca okunur; iki sonuç arasında fark kalmayana kadar veri yayımlanmaz.</li>
          <li>Puan aralıkları, yinelenen kayıtlar ve Türkçe karakterler otomatik olarak denetlenir.</li>
        </ol>

        <h2>Kullanılan belgeler</h2>
        <ul>
          {BELGELER.map((b) => (
            <li key={b.dosya}><a href={b.adres ?? undefined} rel="noopener">{AD[b.rol]}, {DONEM_AD[b.donem as Donem]}</a>; yayım tarihi: {yayimYaz(yayimTarihi(b.donem, b.rol))}</li>
          ))}
        </ul>
        <p>
          Yayım tarihleri <a href={YAYIM_KAYNAK.url} rel="noopener">{YAYIM_KAYNAK.ad}</a> sayfasındaki duyuru tarihleridir ({YAYIM_KAYNAK.okundu.split("-").reverse().join(".")} tarihinde bakıldı).
          Duyuruda ya da belgede tarih yoksa “—” yazılır.
        </p>
        <h2>Dönemler nasıl eşleştiriliyor?</h2>
        <p>
          ÖSYM program kodlarını her dönemin tablosunda yeniden verir; bir programın kodu aynı kalabilir, değişebilir, aynı kod başka bir dönemde başka bir programı da gösterebilir. Bu yüzden bir programın geçmiş
          dönemleri kodla değil, üniversite, fakülte, dal ve kontenjan türüyle (genel, yabancı uyruklu, bakanlık) eşleştirilir. Sayfa adresleri de
          koddan değil bu addan üretilir, böylece dönem değişince adres başka bir programa gitmez. Güvenle eşleştirilemeyen satırlar (2025 belgelerinde
          kontenjan türü yazmayan Gülhane satırları) eşleştirilmez ve sayfada “önceki dönemle eşleştirilemedi” yazar.
        </p>
        <h2>Şu anki durum</h2>
        <p data-testid="durum">
          Sitede 2025/1, 2025/2, 2026/1 ve 2026/2 dönemlerinin ÖSYM belgelerinden okunan {PROGRAMLAR.length} program var. Kontenjan ve özel koşullar
          2026 dönemlerinin kontenjan tablolarından, en küçük ve en büyük puanlar dört dönemin sonuç belgelerinden alınmıştır. Veriler {VERI_TARIHI.split("-").reverse().join(".")} tarihinde
          derlendi. 2027 kontenjanları ÖSYM tarafından henüz yayımlanmadı.
        </p>

        <h2>Bağımsızlık</h2>
        <p>
          Bu sitenin ÖSYM, Sağlık Bakanlığı, Yükseköğretim Kurulu, üniversiteler ya da dershanelerle resmî veya ticari bir bağı yoktur.
          Giderler ileride sitede gösterilebilecek reklamlarla karşılanır; reklamlar içeriği ve sıralamayı etkilemez.
        </p>
        <p>
          Bir hata görürseniz <Link href="/iletisim/">iletişim sayfasından</Link> bildirebilirsiniz. Gizlilikle ilgili ayrıntılar{" "}
          <Link href="/gizlilik-politikasi/">gizlilik politikasında</Link>.
        </p>
      </div>
    </main>
  );
}
