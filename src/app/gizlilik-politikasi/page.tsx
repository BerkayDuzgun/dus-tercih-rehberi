import Link from "next/link";
import { SayfaBandi } from "@/components/Kabuk";
import { REKLAM_ACIK, pageMeta } from "@/lib/site";

export const metadata = pageMeta(
  "Gizlilik politikası – Diş Uzman Yolu",
  "Diş Uzman Yolu'nun tarayıcınızda sakladığı bilgiler, toplamadığı veriler, çerezsiz ziyaret istatistiği, reklam hizmetleri, Android uygulaması ve KVKK kapsamındaki haklarınız.",
  "/gizlilik-politikasi/",
);

export default function Sayfa() {
  return (
    <main>
      <SayfaBandi etiket="Yasal" baslik="Gizlilik politikası" />
      <div className="metin">
        <p>
          Bu sayfa, Diş Uzman Yolu&apos;nu kullanırken hangi bilgilerin nerede tutulduğunu açıklar. Kısaca: üyelik yok, form yok;
          girdiğiniz puan ve tercihler bize gönderilmez.
        </p>

        <h2>Tarayıcınızda saklanan bilgiler</h2>
        <p>
          Tercih taslağınız, karşılaştırma listeniz, girdiğiniz puan ve çerez tercihiniz yalnızca kendi tarayıcınızın yerel depolama
          alanında (localStorage), “dus:” önekiyle saklanır. Bu bilgiler hiçbir sunucuya iletilmez; biz de göremeyiz. Başka bir cihaza
          ya da tarayıcıya geçtiğinizde kayıtlarınız oraya taşınmaz.
        </p>
        <p>
          Bu bilgileri silmek için tarayıcınızın ayarlarından bu sitenin verilerini temizlemeniz yeterlidir. Gizli sekmede gezerken
          kayıtlar sekme kapanınca silinir.
        </p>

        <h2>Kişisel veri toplamıyoruz</h2>
        <p>
          Sitede ad, T.C. kimlik numarası, aday numarası, telefon gibi bilgileri isteyen bir form yoktur. Puan hesaplamaları tamamen sizin
          cihazınızda yapılır. Bize e-postayla yazarsanız gönderdiğiniz bilgiler yalnızca mesajınızı yanıtlamak için kullanılır.
        </p>

        <h2>Ziyaret istatistikleri</h2>
        <p data-testid="analitik">
          Kaç kişinin hangi sayfaları açtığını toplu olarak görmek için Cloudflare Web Analytics kullanılabilir. Bu ölçüm betiği çerez
          kullanmaz, tarayıcınıza bir şey kaydetmez ve sizi ziyaretten ziyarete tanıyacak bir kimlik oluşturmaz. Yalnızca sayfa görüntüleme
          sayısı, ziyaretçinin geldiği ülke, tarayıcı türü ve sayfaların açılma hızı gibi toplu sayılar görülür; kişisel profil çıkarılmaz,
          reklam için kullanılmaz. Ayrıntılar{" "}
          <a href="https://www.cloudflare.com/privacypolicy/" target="_blank" rel="noopener noreferrer">Cloudflare&apos;in gizlilik politikasında</a>.
        </p>

        <h2>Reklam ve üçüncü taraf hizmetler</h2>
        {REKLAM_ACIK ? (
          <>
            <p data-testid="reklam-var">
              Sitede, giderlerini karşılamak için Google AdSense reklamları gösterilebilir. Reklam betiği ve reklam çerezleri yalnızca çerez
              bildiriminde “Kabul et”i seçerseniz yüklenir; reddederseniz ya da henüz seçim yapmadıysanız yüklenmez ve reklam alanı çizilmez.
            </p>
            <p>
              Kabul ederseniz Google dahil üçüncü taraf satıcılar, bu siteye ve başka sitelere önceki ziyaretlerinize göre reklam sunmak için
              çerez kullanabilir. Google&apos;ın reklam çerezleri, Google&apos;ın ve iş ortaklarının size bu siteye ve internetteki başka
              sitelere yaptığınız ziyaretlere göre reklam göstermesini sağlar. Kişiselleştirilmiş reklamları{" "}
              <a href="https://adssettings.google.com" target="_blank" rel="noopener noreferrer">Google Reklam Ayarları</a> sayfasından kapatabilirsiniz;
              üçüncü taraf satıcıların kişiselleştirilmiş reklam çerezlerini{" "}
              <a href="https://www.aboutads.info/choices" target="_blank" rel="noopener noreferrer">www.aboutads.info/choices</a> adresinden devre dışı
              bırakabilirsiniz. Google&apos;ın iş ortağı sitelerdeki verileri nasıl kullandığı{" "}
              <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener noreferrer">Google&apos;ın bu sayfasında</a> anlatılır.
            </p>
            <p>
              Onayınızı istediğiniz zaman geri alabilirsiniz: her sayfanın altındaki “Çerez tercihini değiştir” düğmesini ya da{" "}
              <Link href="/cerez-politikasi/">çerez politikasındaki</Link> “Seçimimi değiştir” düğmesini kullanın.
            </p>
          </>
        ) : (
          <p data-testid="reklam-yok">
            Bu sürümde reklam hizmeti etkin değildir; reklam çerezi ya da sizi siteden siteye izleyen bir betik yüklenmez. Reklam
            etkinleştirildiğinde bu bölüm güncellenir ve reklam betiği yüklenmeden önce çerez bildirimiyle onayınız istenir.
          </p>
        )}
        <p>
          Site, statik dosyalar olarak bir barındırma hizmeti üzerinden sunulur. Barındırma sağlayıcısı, her web sitesinde olduğu gibi
          teknik zorunluluk nedeniyle IP adresi ve tarayıcı bilgisi gibi erişim kayıtlarını tutabilir.
        </p>

        <h2>Android uygulaması</h2>
        <p data-testid="android-uygulama">
          Diş Uzman Yolu&apos;nun Google Play&apos;de yayımlanabilecek Android uygulaması ayrı bir program değildir: bu siteyi telefonunuzdaki
          Chrome tarayıcısı üzerinden (Trusted Web Activity ile) tam ekran açar. Uygulama kendi başına veri toplamaz ve bize ek bir bilgi
          göndermez. Tercih taslağınız, puanınız ve diğer kayıtlarınız bu sayfada anlatıldığı gibi tarayıcının yerel depolama alanında kalır.
          Çerez ve reklam tercihleriniz de sitedekiyle aynıdır. Uygulamayı indirmeniz ve güncellemenizle ilgili bilgiler Google Play&apos;in
          kendi koşullarına tabidir.
        </p>

        <h2>KVKK kapsamındaki haklarınız</h2>
        <p>
          6698 sayılı Kişisel Verilerin Korunması Kanunu&apos;nun 11. maddesi uyarınca kişisel verilerinizin işlenip işlenmediğini öğrenme,
          bilgi talep etme, düzeltilmesini ya da silinmesini isteme gibi haklarınız vardır. Bu hakları kullanmak için{" "}
          <Link href="/iletisim/">iletişim sayfasındaki</Link> adresten bize ulaşabilirsiniz.
        </p>

        <h2>Değişiklikler</h2>
        <p>
          Siteye yeni bir hizmet eklenirse bu metin güncellenir. Önemli bir değişiklik olduğunda çerez tercihiniz yeniden sorulabilir.
        </p>
        <p data-testid="son-guncelleme">Son güncelleme: 24 Aralık 2026.</p>
      </div>
    </main>
  );
}
