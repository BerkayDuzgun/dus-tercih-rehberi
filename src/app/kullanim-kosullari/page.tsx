import Link from "next/link";
import { SayfaBandi } from "@/components/Kabuk";
import { pageMeta } from "@/lib/site";

export const metadata = pageMeta(
  "Kullanım koşulları – Diş Uzman Yolu",
  "Diş Uzman Yolu'nun niteliği, bilgilerin doğruluğu ve sınırları, siteyi kullanma koşulları.",
  "/kullanim-kosullari/",
);

export default function Sayfa() {
  return (
    <main>
      <SayfaBandi etiket="Yasal" baslik="Kullanım koşulları" />
      <div className="metin">
        <p>Diş Uzman Yolu&apos;nu kullanarak aşağıdaki koşulları kabul etmiş sayılırsınız. Metin kısa ve anlaşılır tutulmuştur.</p>

        <h2>Sitenin niteliği</h2>
        <p>
          Bu site, Diş Hekimliğinde Uzmanlık Eğitimi Giriş Sınavı&apos;na (DUS) hazırlanan ve tercih yapacak diş hekimlerine yardımcı olmak
          için hazırlanmış bağımsız bir rehberdir. Ölçme, Seçme ve Yerleştirme Merkezi (ÖSYM), Sağlık Bakanlığı, Yükseköğretim Kurulu ya da
          başka bir kamu kurumuyla resmî bir bağı yoktur ve onlar adına konuşmaz. Başvuru ve tercih işlemleri yalnızca ÖSYM&apos;nin resmî
          sistemleri üzerinden yapılır.
        </p>

        <h2>Bilgilerin doğruluğu</h2>
        <ul>
          <li>Kadro, kontenjan ve puan bilgileri ÖSYM&apos;nin yayımladığı belgelerden, yayımlandıkları hâliyle alınır. Her bilginin yanında kaynak belge ve dönemi belirtilir.</li>
          <li>Geçmiş dönemlerin taban puanları, sonraki dönemde aynı sonucun çıkacağı anlamına gelmez.</li>
          <li>Sitedeki hesaplamalar yaklaşıktır; ÖSYM&apos;nin açıkladığı resmî sonucun yerine geçmez.</li>
          <li>Her dönem için yeni kılavuz ve kontenjan tabloları yayımlanır; tercih yaptığınız dönemin resmî belgeleri esas alınmalıdır.</li>
        </ul>
        <p>
          Tercih listenizi kesinleştirmeden önce bilgileri ÖSYM&apos;nin resmî belgelerinden kontrol etmek sizin sorumluluğunuzdadır.
          Sitedeki bir bilgiye dayanarak verilen kararlardan doğabilecek sonuçlardan site sahibi sorumlu tutulamaz.
        </p>

        <h2>Kullanım</h2>
        <p>
          Siteyi kişisel ve mesleki bilgilenme amacıyla ücretsiz kullanabilirsiniz. Siteyi aşırı yükleyecek otomatik isteklerde bulunmamanızı,
          hizmetin işleyişini bozacak girişimlerde bulunmamanızı rica ederiz. Sitenin kaynak kodu MIT lisansıyla paylaşılır; resmî
          belgelerden alınan bilgilerin hakları ilgili kurumlara aittir.
        </p>

        <h2>Değişiklikler ve iletişim</h2>
        <p>
          Bu koşullar gerektiğinde güncellenebilir; güncel hâli her zaman bu sayfadadır. Sorun ya da önerileriniz için{" "}
          <Link href="/iletisim/">iletişim sayfasını</Link> kullanabilirsiniz. Gizlilikle ilgili ayrıntılar{" "}
          <Link href="/gizlilik-politikasi/">gizlilik politikasında</Link>.
        </p>
        <p data-testid="son-guncelleme">Son güncelleme: 24 Aralık 2026.</p>
      </div>
    </main>
  );
}
