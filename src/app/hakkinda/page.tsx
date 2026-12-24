import Link from "next/link";
import { SayfaBandi } from "@/components/Kabuk";
import { pageMeta } from "@/lib/site";

export const metadata = pageMeta(
  "Hakkında – Diş Uzman Yolu",
  "Diş Uzman Yolu'nun amacı, verilerini hangi resmî belgelerden aldığı, verileri nasıl doğruladığı ve bağımsızlığı.",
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

        <h2>Şu anki durum</h2>
        <p data-testid="durum">
          Site hazırlık aşamasındadır. Program arama, puan hesaplama, tercih listesi ve karşılaştırma araçları, ilgili ÖSYM belgeleri okunup
          doğrulandıktan sonra açılacaktır.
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
