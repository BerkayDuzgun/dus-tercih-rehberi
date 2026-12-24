import Link from "next/link";
import { SayfaBandi } from "@/components/Kabuk";
import { pageMeta, SITE } from "@/lib/site";

export const metadata = pageMeta(
  "İletişim – Diş Uzman Yolu",
  "Diş Uzman Yolu'na soru, öneri ya da veri hatası bildirimi göndermek için iletişim bilgileri.",
  "/iletisim/",
);

export default function Sayfa() {
  return (
    <main>
      <SayfaBandi etiket="Diş Uzman Yolu" baslik="İletişim" />
      <div className="metin">
        <p>Bir hata fark ettiyseniz ya da bir öneriniz varsa bize yazabilirsiniz. Her mesaj okunur.</p>
        {SITE.email ? (
          <p data-testid="eposta">
            E-posta: <a href={`mailto:${SITE.email}`}>{SITE.email}</a>
            <br />Soru, öneri ve veri hatası bildirimi için bu adrese yazabilirsiniz.
          </p>
        ) : (
          <p data-testid="eposta-yok">İletişim adresi henüz tanımlanmadı; site yayına alınırken bu sayfaya eklenecek.</p>
        )}

        <h2>Veri hatası bildirirken</h2>
        <p>Hatayı kolayca bulup düzeltebilmemiz için mesajınıza şunları eklemeniz çok yardımcı olur:</p>
        <ul>
          <li>Programın uzmanlık dalı, kurumu ve dönemi (örneğin hangi DUS dönemi),</li>
          <li>Hangi bilginin yanlış göründüğü (kontenjan, taban puan, kurum adı vb.),</li>
          <li>Doğru bilginin kaynağı: ÖSYM belgesinin adı ve mümkünse sayfa numarası.</li>
        </ul>
        <p>
          Bu site ÖSYM ile resmî bağı olmayan bağımsız bir rehberdir. Başvuru, tercih ya da sonuçlarınızla ilgili resmî sorular için ÖSYM&apos;ye
          başvurmanız gerekir.
        </p>
        <p>Sorunuzun yanıtı belki <Link href="/sss/">sık sorulan sorular</Link> sayfasındadır.</p>
      </div>
    </main>
  );
}
