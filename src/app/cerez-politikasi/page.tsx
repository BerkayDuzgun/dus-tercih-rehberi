import Link from "next/link";
import { SayfaBandi } from "@/components/Kabuk";
import { CerezTercihi } from "@/components/CerezTercihi";
import { REKLAM_ACIK, pageMeta } from "@/lib/site";

export const metadata = pageMeta(
  "Çerez politikası – Diş Uzman Yolu",
  "Diş Uzman Yolu'nun tarayıcınızda tuttuğu yerel kayıtlar, reklam çerezlerinin durumu ve bu kayıtları nasıl silebileceğiniz.",
  "/cerez-politikasi/",
);

export default function Sayfa() {
  return (
    <main>
      <SayfaBandi etiket="Yasal" baslik="Çerez politikası" />
      <div className="metin">
        <p>
          Çerezler ve benzeri teknolojiler, bir sitenin tarayıcınızda küçük bilgiler saklamasını sağlar. Bu sayfada Diş Uzman Yolu&apos;nun
          neleri, ne amaçla sakladığı anlatılır. Metin, 6698 sayılı Kişisel Verilerin Korunması Kanunu (KVKK) dikkate alınarak hazırlanmıştır.
        </p>

        <h2>Zorunlu kayıtlar</h2>
        <p>Sitenin çalışması için gereken bilgiler tarayıcının yerel depolama alanında (localStorage) “dus:” önekiyle tutulur:</p>
        <ul>
          <li><strong>dus:cerez</strong>: çerez bildirimindeki tercihiniz.</li>
          <li><strong>dus:liste</strong>: tercih listesi taslağınız (en fazla 30 program adresi).</li>
          <li><strong>dus:kiyas</strong>: karşılaştırmaya eklediğiniz programlar (en fazla 3).</li>
          <li><strong>dus:puan</strong>: “Puanınızla hangi programlar?” aracına yazdığınız K ve T puanı.</li>
        </ul>
        <p>Bu kayıtları tarayıcınızın site verilerini temizleyerek ya da araçlardaki “temizle” düğmeleriyle silebilirsiniz.</p>
        <p>
          Site bağlantı olmadan da açılsın diye sayfaların bir kopyası tarayıcının önbelleğinde (Cache Storage) tutulur. Bu kopyada sizinle
          ilgili bilgi yoktur.
        </p>
        <p>
          Bu kayıtlar yalnızca sizin cihazınızda kalır, sunucuya gönderilmez ve sizi tanımak için kullanılmaz.
        </p>
        <p data-testid="analitik">
          Ziyaret sayılarını toplu görmek için kullanılabilecek Cloudflare Web Analytics çerez kullanmaz ve tarayıcınıza bir şey kaydetmez;
          bu yüzden çerez bildirimindeki seçime bağlı değildir. Ayrıntılar <Link href="/gizlilik-politikasi/">gizlilik politikasında</Link>.
        </p>

        {REKLAM_ACIK ? (
          <>
            <h2>Reklam çerezleri (isteğe bağlı)</h2>
            <p>
              Sitenin giderleri Google AdSense reklamlarıyla karşılanır. Üçüncü taraf bir satıcı olarak Google, reklam göstermek ve ölçmek
              için çerez kullanır. Google&apos;ın reklam çerezleri, Google&apos;ın ve iş ortaklarının bu siteye ve internetteki başka sitelere
              yaptığınız ziyaretlere göre reklam sunmasını sağlar. Bu çerezleri Google yerleştirir; içerikleri ve saklama süreleri
              Google&apos;ın politikalarına tabidir.
            </p>
            <p>
              Kişiselleştirilmiş reklamları{" "}
              <a href="https://adssettings.google.com" target="_blank" rel="noopener noreferrer">Google Reklam Ayarları</a> sayfasından
              kapatabilirsiniz. Üçüncü taraf satıcıların çerezlerini{" "}
              <a href="https://www.aboutads.info/choices/" target="_blank" rel="noopener noreferrer">aboutads.info</a> adresinden devre dışı
              bırakabilirsiniz. Google&apos;ın iş ortağı sitelerdeki verileri nasıl kullandığı{" "}
              <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener noreferrer">Google&apos;ın bu sayfasında</a> anlatılır.
            </p>
            <p>İlk ziyaretinizde çıkan bildirimde iki seçenek vardır:</p>
            <ul>
              <li><strong>Kabul et</strong>: zorunlu kayıtlara ek olarak reklam çerezlerine izin verirsiniz.</li>
              <li><strong>Reddet</strong>: reklam betiği hiç yüklenmez, reklam alanı çizilmez; site yalnızca yukarıdaki zorunlu kayıtları kullanır.</li>
            </ul>

            <h2>Tercihinizi nasıl değiştirirsiniz?</h2>
            <CerezTercihi />
            <p>
              Her sayfanın altındaki “Çerez tercihini değiştir” düğmesi de bildirimi yeniden açar. Tarayıcınızın ayarlarından bu sitenin
              verilerini silerseniz bildirim yeniden çıkar. Tarayıcınız üçüncü taraf çerezlerini tamamen engellemenize de izin verir.
            </p>
          </>
        ) : (
          <>
            <h2>Reklam çerezi yok</h2>
            <p data-testid="reklam-yok">
              Bu sürümde reklam hizmeti etkin değildir; reklam ya da izleme çerezi yüklenmez. Yukarıdaki zorunlu kayıtlar dışında tarayıcınıza
              bir şey yazılmaz. Reklam etkinleştirildiğinde bu sayfa güncellenir ve reklam betiği yüklenmeden önce onayınız istenir.
            </p>
          </>
        )}

        <p>Kişisel verilerle ilgili ayrıntılar için <Link href="/gizlilik-politikasi/">gizlilik politikasına</Link> bakabilirsiniz.</p>
        <p data-testid="son-guncelleme">Son güncelleme: 24 Aralık 2026.</p>
      </div>
    </main>
  );
}
