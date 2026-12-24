import Link from "next/link";
import { SayfaBandi } from "@/components/Kabuk";
import { Ld } from "@/components/Ld";
import { BARAJ, SINIR_PAYI, TERCIH_SINIRI } from "@/lib/dus";
import { pageMeta } from "@/lib/site";

export const metadata = pageMeta(
  "Sık sorulan sorular – Diş Uzman Yolu",
  "DUS'ta K ve T puanı, 45 barajı, 30 tercih, en küçük puanların anlamı, yıldızlı satırlar ve Diş Uzman Yolu'nun verileri hakkında sık sorulan sorular.",
  "/sss/",
);

/** [soru, yanıt (düz metin, FAQPage'e de girer), isteğe bağlı bağlantı] */
const SORULAR: [string, string, [string, string]?][] = [
  ["DUS'ta hangi puanla yerleştirme yapılıyor?", "Oral Patoloji dalında Temel Bilimler Puanı (T), diğer bütün diş hekimliği uzmanlık dallarında Klinik Bilimler Puanı (K) kullanılır. K puanı TBT standart puanının 0,4, KBT standart puanının 0,6 katının toplamıdır; T puanında ağırlıklar tersidir (ÖSYM 2026-DUS 2. Dönem Başvuru Kılavuzu, md. 4.2).", ["/rehber/dus-puani-k-ve-t/", "K ve T puanı yazısı"]],
  ["Netimden DUS puanımı hesaplayabilir miyim?", "Güvenilir biçimde hayır. Ham puanlar o oturumdaki adayların ortalamasına ve standart sapmasına göre standart puana çevrilir; ÖSYM bu değerleri yayımlamaz. Puanınızı ÖSYM sonuç belgenizden alın."],
  ["Tercih yapmak için en az kaç puan gerekiyor?", `Yerleştirmede esas alınan puanınız ${BARAJ} ya da daha yüksek olmalıdır. ${BARAJ}'in altındaki puanlar yerleştirmeye alınmaz (kılavuz md. 5.5).`, ["/rehber/tercih-kurallari/", "Tercih kuralları"]],
  ["En fazla kaç tercih yapabilirim?", `En fazla ${TERCIH_SINIRI} tercih. Hepsini kullanmak zorunda değilsiniz. Yeterli puan alındığında tercih sırası önem kazandığı için en çok istediğiniz programdan başlayarak sıralayın (kılavuz md. 5.5 ve 5.7).`],
  ["“En küçük puan” taban puan mı?", "O dönem programa yerleşen adayların en düşük puanıdır. Yeni dönemde kontenjan ve adaylar değiştiği için değişir; bu sitedeki karşılaştırmalar tahmin değildir.", ["/rehber/en-kucuk-puan-tablosu/", "Tablonun okunuşu"]],
  ["Yerleşen sayısı neden kontenjandan fazla, yıldız ne demek?", "Yerleşen sayısının yanındaki yıldız, puanı ve tercih sırası aynı olan adayların programa birlikte yerleştirildiğini gösterir; bu yüzden yerleşen kontenjandan fazladır (Tıpta ve Diş Hekimliğinde Uzmanlık Eğitimi Yönetmeliği md. 13/4; kılavuz md. 5.8). Sitede ★ ile gösterilir."],
  ["Puanların yanında “--” ya da “yerleşen yok” ne demek?", "O dönem o programa kimse yerleşmemiş, kontenjan boş kalmıştır. Bu eksik veri değildir."],
  ["“Sınırda, kesin değil” ne demek?", `Puanınız programın son en küçük puanına ${SINIR_PAYI.toLocaleString("tr-TR")} puandan daha yakınsa bu uyarı çıkar. Bu kadar küçük farklar dönemden döneme kolayca tersine dönebilir.`],
  ["2027-DUS ne zaman?", "ÖSYM sınav takvimine göre başvurular 07–15 Eylül 2027, geç başvuru 23 Eylül 2027, sınav 24 Ekim 2027, sonuç 18 Kasım 2027 (24.12.2026'da okundu). Güncel takvim için osym.gov.tr'ye bakın.", ["/rehber/2027-dus-takvimi/", "2027-DUS takvimi"]],
  ["Program kodları neden her dönem farklı?", "ÖSYM program kodlarını her dönem yeniden verir. Bu sitede dönemler kodla değil, program adı ve kontenjan türüyle eşleştirilir; tercih yaparken o dönemin ÖSYM kontenjan tablosundaki kodu kullanın."],
  ["Bu site ÖSYM'nin sitesi mi?", "Hayır. Diş Uzman Yolu, ÖSYM ile resmî bağı olmayan bağımsız bir rehberdir. Başvuru ve tercih işlemleri yalnızca ÖSYM'nin resmî sistemlerinden yapılır."],
  ["Veriler nereden alınıyor?", "Yalnızca ÖSYM'nin yayımladığı kılavuz, kontenjan tablosu ve en küçük/en büyük puan belgelerinden. Her program sayfasında kaynak belge ve sayfa numarası yazar.", ["/hakkinda/", "Belgelerin listesi"]],
  ["Girdiğim puan ve tercihlerim nerede saklanıyor?", "Yalnızca kendi tarayıcınızda. Sunucuya gönderilmez; başka bir cihazda görünmez. Listenizi başka cihaza taşımak için paylaşım bağlantısını kullanabilirsiniz.", ["/gizlilik-politikasi/", "Gizlilik politikası"]],
  ["Bir hata gördüm, nasıl bildiririm?", "Programın dalını, kurumunu, dönemini ve doğru bilginin kaynağını yazarak iletişim sayfasından bildirebilirsiniz.", ["/iletisim/", "İletişim"]],
];

export default function Sayfa() {
  return (
    <main>
      <Ld veri={{ "@type": "FAQPage", mainEntity: SORULAR.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) }} />
      <SayfaBandi etiket="Diş Uzman Yolu" baslik="Sık sorulan sorular" />
      <div className="metin">
        <dl>
          {SORULAR.map(([s, c, b]) => (
            <div key={s} className="border-b border-cizgi pb-4">
              <dt>{s}</dt>
              <dd>{c}{b && <> <Link href={b[0]}>{b[1]}</Link>.</>}</dd>
            </div>
          ))}
        </dl>
      </div>
    </main>
  );
}
