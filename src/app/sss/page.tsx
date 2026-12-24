import Link from "next/link";
import { SayfaBandi } from "@/components/Kabuk";
import { pageMeta } from "@/lib/site";

export const metadata = pageMeta(
  "Sık sorulan sorular – Diş Uzman Yolu",
  "Diş Uzman Yolu'nun verileri, gizlilik, üyelik ve hata bildirimi hakkında sık sorulan sorular.",
  "/sss/",
);

/**
 * SSS iskeleti: yalnız sitenin kendisiyle ilgili sorular. DUS'a özgü sorular (başvuru, tercih kuralları, puan türleri)
 * ÖSYM kılavuzu okunup kaynak gösterilerek Faz 2'de eklenir; o zaman FAQPage JSON-LD de eklenir.
 */
const SORULAR: [string, React.ReactNode][] = [
  ["Bu site ÖSYM'nin sitesi mi?", <>Hayır. Diş Uzman Yolu, ÖSYM ile resmî bağı olmayan bağımsız bir rehberdir. Başvuru ve tercih işlemleri yalnızca ÖSYM&apos;nin resmî sistemlerinden yapılır.</>],
  ["Veriler nereden alınıyor?", <>Yalnızca ÖSYM&apos;nin yayımladığı resmî belgelerden. Her bilginin yanında kaynak belge ve dönem belirtilir. Ayrıntılar <Link href="/hakkinda/">Hakkında</Link> sayfasında.</>],
  ["Program arama ve tercih listesi ne zaman açılacak?", <>İlgili ÖSYM belgeleri okunup iki bağımsız okumayla doğrulandıktan sonra. Doğrulanmamış veri yayımlanmaz.</>],
  ["Üye olmam gerekiyor mu?", <>Hayır. Sitede üyelik ya da form yoktur.</>],
  ["Girdiğim puan ve tercihlerim nerede saklanıyor?", <>Yalnızca kendi tarayıcınızda. Sunucuya gönderilmez; başka bir cihazda görünmez. Ayrıntılar <Link href="/gizlilik-politikasi/">gizlilik politikasında</Link>.</>],
  ["Bir hata gördüm, nasıl bildiririm?", <>Programın dalını, kurumunu, dönemini ve doğru bilginin kaynağını yazarak <Link href="/iletisim/">iletişim sayfasından</Link> bildirebilirsiniz.</>],
];

export default function Sayfa() {
  return (
    <main>
      <SayfaBandi etiket="Diş Uzman Yolu" baslik="Sık sorulan sorular" />
      <div className="metin">
        <dl>
          {SORULAR.map(([s, c]) => (
            <div key={s} className="border-b border-cizgi pb-4">
              <dt>{s}</dt>
              <dd>{c}</dd>
            </div>
          ))}
        </dl>
      </div>
    </main>
  );
}
