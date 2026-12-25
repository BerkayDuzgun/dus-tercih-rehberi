import Link from "next/link";
import { SayfaBandi } from "@/components/Kabuk";
import { Ld } from "@/components/Ld";
import { BARAJ, SINIR_PAYI, TERCIH_SINIRI } from "@/lib/dus";
import { pageMeta } from "@/lib/site";
import { TAKVIM, adim, kisaAralik, noktali } from "@/lib/takvim";

export const metadata = pageMeta(
  "Sık sorulan sorular – Diş Uzman Yolu",
  "DUS'ta K ve T puanı, 45 barajı, 30 tercih, en küçük puanların ve yıldızlı satırların anlamı, sitenin verileri: sık sorulan sorular.",
  "/sss/",
);

/** [soru, yanıt (düz metin, FAQPage'e de girer), isteğe bağlı bağlantı] */
const SORULAR: [string, string, [string, string]?][] = [
  ["DUS'ta hangi puanla yerleştirme yapılıyor?", "Oral Patoloji dalında Temel Bilimler Puanı (T), diğer bütün diş hekimliği uzmanlık dallarında Klinik Bilimler Puanı (K) kullanılır. K puanı TBT standart puanının 0,4, KBT standart puanının 0,6 katının toplamıdır; T puanında ağırlıklar tersidir (ÖSYM 2026-DUS 2. Dönem Başvuru Kılavuzu, md. 4.2).", ["/rehber/dus-puani-k-ve-t/", "K ve T puanı yazısı"]],
  ["Netimden DUS puanımı hesaplayabilir miyim?", "Güvenilir biçimde hayır. Ham puanlar o oturumdaki adayların ortalamasına ve standart sapmasına göre standart puana çevrilir; ÖSYM bu değerleri yayımlamaz. Puanınızı ÖSYM sonuç belgenizden alın."],
  ["Tercih yapmak için en az kaç puan gerekiyor?", `Yerleştirmede esas alınan puanınız ${BARAJ} ya da daha yüksek olmalıdır. ${BARAJ}'in altındaki puanlar yerleştirmeye alınmaz (kılavuz md. 5.5).`, ["/rehber/tercih-kurallari/", "Tercih kuralları"]],
  ["En fazla kaç tercih yapabilirim?", `En fazla ${TERCIH_SINIRI} tercih. Hepsini kullanmak zorunda değilsiniz. Yeterli puan alındığında tercih sırası önem kazandığı için en çok istediğiniz programdan başlayarak sıralayın (kılavuz md. 5.5 ve 5.7).`],
  ["Puanım yetiyorsa listenin hangi sırasındaki programa yerleşirim?", "Puanınızın yettiği ilk tercihinize. Adaylar puanlarına, tercih sıralarına ve kontenjanlara göre yerleştirilir; yeterli puan alındığında tercih sırası önem kazanır (kılavuz md. 5.2 ve 5.7). Puanınızın rahatça yettiği bir programı üste koyarsanız, altındaki programlara sıra gelmez.", ["/rehber/tercih-sirasi/", "Tercih sırası yazısı"]],
  ["Ek yerleştirmeye kimler katılabilir?", `O dönemin DUS'una girmiş, o dönemin sonuçlarıyla hiçbir programa yerleşmemiş ve yerleştirme puanı ${BARAJ} ya da daha yüksek olan adaylar (başvuru kılavuzu bölüm 7). Ana yerleştirmede bir programa yerleşen aday ek tercih yapamaz. Ek yerleştirme ücretlidir (2026/1'de 170 TL); ücreti yatırmayanların tercihleri yerleştirmeye alınmaz.`, ["/rehber/ek-tercih/", "Ek tercih yazısı"]],
  ["Ek yerleştirmenin en küçük puanı o programın tabanı mı?", "Hayır. Ek yerleştirme, ana yerleştirmeden sonra boşalan birkaç kontenjan için ayrı bir turdur; puanı çoğu zaman tek bir adayın puanıdır. Bu sitede ek yerleştirme puanları program sayfalarında ayrı satırda gösterilir, tabanla karşılaştırmada kullanılmaz."],
  ["Bir programa yerleşip eğitime başlamazsam ne olur?", "Bir uzmanlık programına yerleştirildiği hâlde eğitime başlamayanların, bunu izleyen ilk sınavda yerleştirmeye esas puanı %5 düşürülür. Uzmanlık eğitimine devam ederken sınava girenler ve istifadan sonraki ilk sınava girenler için de aynı kesinti uygulanır (kılavuz md. 1.6)."],
  ["Tercih süresi bittikten sonra tercihlerimi değiştirebilir miyim?", "Hayır. Tercihler süre içinde internetten değiştirilebilir ya da tümüyle iptal edilip yeniden yapılabilir; süre bittikten sonra değişiklik yapılamaz ve dilekçeyle gelen değişiklik istekleri işleme alınmaz (2026-DUS 2. Dönem Tercih Kılavuzu, sayfa 1)."],
  ["Kontenjan tablosundaki Bk. numaraları ne demek?", "Özel koşul ve açıklamaların numaralarıdır; metinleri o dönemin tercih kılavuzunda yer alır. Koşulu taşımadan bir programa yerleşen adayı program kabul etmez (kılavuz md. 5.7). Bu sitede her program sayfası numarayı metniyle gösterir.", ["/rehber/ozel-kosullar/", "Özel koşullar yazısı"]],
  ["“En küçük puan” taban puan mı?", "O dönem programa yerleşen adayların en düşük puanıdır. Yeni dönemde kontenjan ve adaylar değiştiği için değişir; bu sitedeki karşılaştırmalar tahmin değildir.", ["/rehber/en-kucuk-puan-tablosu/", "Tablonun okunuşu"]],
  ["Yerleşen sayısı neden kontenjandan fazla, yıldız ne demek?", "Yerleşen sayısının yanındaki yıldız, puanı ve tercih sırası aynı olan adayların programa birlikte yerleştirildiğini gösterir; bu yüzden yerleşen kontenjandan fazladır (Tıpta ve Diş Hekimliğinde Uzmanlık Eğitimi Yönetmeliği md. 13/4; kılavuz md. 5.8). Sitede ★ ile gösterilir."],
  ["Puanların yanında “--” ya da “yerleşen yok” ne demek?", "O dönem o programa kimse yerleşmemiş, kontenjan boş kalmıştır. Bu eksik veri değildir."],
  ["“Sınırda, kesin değil” ne demek?", `Puanınız programın son en küçük puanına ${SINIR_PAYI.toLocaleString("tr-TR")} puandan daha yakınsa bu uyarı çıkar. Bu kadar küçük farklar dönemden döneme kolayca tersine dönebilir. Fark ${SINIR_PAYI.toLocaleString("tr-TR")} puandan büyükse “Tabanın üstünde” ya da “Tabanın altında” yazar; tercih listesindeki sıra uyarısı da “Tabanın üstünde” olan ilk tercihinize bakar.`],
  [`${TAKVIM.sinav} ne zaman?`, `ÖSYM sınav takvimine göre başvurular ${kisaAralik(adim("basvuru"))}, geç başvuru ${kisaAralik(adim("gec"))}, sınav ${kisaAralik(adim("sinav"))}, sonuç ${kisaAralik(adim("sonuc"))} (okunma: ${noktali(TAKVIM.kaynak.okundu)}). Güncel takvim için osym.gov.tr'ye bakın.`, ["/rehber/2027-dus-takvimi/", `${TAKVIM.sinav} takvimi`]],
  ["Program kodları dönemden döneme değişir mi?", "Değişebilir: ÖSYM program kodlarını her dönemin tablosunda yeniden verir; bir programın kodu aynı kalabilir de, başka bir kod alabilir de. Bu sitede dönemler kodla değil, program adı ve kontenjan türüyle eşleştirilir; tercih yaparken o dönemin ÖSYM kontenjan tablosundaki kodu kullanın."],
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
