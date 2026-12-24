/** Rehber yazılarının listesi. İçerik src/app/rehber/[slug]/ altındadır; her yazı kaynak belgeyi ve maddeyi gösterir. */
export const REHBER_TARIHI = "2026-12-24";
export const REHBER = [
  { slug: "tercih-sirasi", baslik: "DUS'ta tercih sırası nasıl çalışır?", kisa: "DUS'ta tercih sırası nasıl çalışır?", ozet: "Puan üstünlüğü ve tercih sırası: puanın yettiği ilk tercihe yerleşirsiniz. Sıralamada sık yapılan hatalar ve listenizdeki uyarıların anlamı.",
    aciklama: "DUS yerleştirmesinde puan üstünlüğü ve tercih sırası: kılavuz md. 5.2, 5.7 ve 5.8'e göre tercih listesi nasıl sıralanır, hangi hatalardan kaçınılır.", tarih: "2026-12-25" },
  { slug: "ek-tercih", baslik: "DUS ek tercih ve ek yerleştirme", kisa: "DUS ek tercih ve ek yerleştirme", ozet: "Ek yerleştirmeye kimler katılabilir, kontenjanlar neden boşalır, ücret ve kayıt süresi; 2026/1 ek yerleştirmenin sonuçları.",
    aciklama: "DUS ek yerleştirme: katılma koşulları, ücret, kayıt süresi, boşalan kontenjanlar ve 2026/1 ek yerleştirme sonuçları; ÖSYM kılavuzundan, kaynaklı.", tarih: "2026-12-25" },
  { slug: "ozel-kosullar", baslik: "Özel koşul (Bk.) numaraları nasıl okunur?", kisa: "DUS özel koşul (Bk.) numaraları", ozet: "Kontenjan tablosundaki Bk. 1, 4, 8 gibi numaraların anlamı, hangi kontenjanları kimlerin tercih edebileceği ve vakıf üniversitesi notu.",
    aciklama: "DUS kontenjan tablosundaki özel koşul (Bk.) numaraları: bakanlık, MSB, MAP ve vakıf üniversitesi notlarının anlamı; tercih kılavuzundan.", tarih: "2026-12-25" },
  { slug: "dus-puani-k-ve-t", baslik: "DUS'ta K ve T puanı nasıl hesaplanır?", kisa: "DUS K ve T puanı nasıl hesaplanır?", ozet: "Klinik ve Temel Bilimler puanının ağırlıkları, hangi dalda hangisinin kullanıldığı ve netten puan neden hesaplanamaz.",
    aciklama: "DUS Klinik Bilimler (K) ve Temel Bilimler (T) puanının ÖSYM kılavuzundaki formülü, standart puan hesabı ve Oral Patoloji'de T puanı.", tarih: "2026-12-24" },
  { slug: "tercih-kurallari", baslik: "DUS tercih kuralları: 45 barajı ve 30 tercih", kisa: "DUS tercih kuralları: baraj ve 30 tercih", ozet: "Kimler tercih yapabilir, en fazla kaç tercih yapılır, yabancı dil şartı, kontenjan türleri ve eşit puan durumu.",
    aciklama: "DUS tercih kuralları: 45 puan barajı, en fazla 30 tercih, yabancı dil yeterliliği, genel ve yabancı uyruklu kontenjanlar, eşit puanda öncelik.", tarih: "2026-12-24" },
  { slug: "en-kucuk-puan-tablosu", baslik: "En küçük ve en büyük puan tablosu nasıl okunur?", kisa: "DUS en küçük puan tablosu nasıl okunur?", ozet: "Yerleşen, boş kontenjan, yıldızlı satırlar ve “--” işaretinin anlamı; program kodlarının dönemden döneme neden değiştiği.",
    aciklama: "ÖSYM'nin DUS en küçük ve en büyük puan tablosu nasıl okunur: yıldızlı satırlar, “--” işareti, boş kontenjan ve program kodları.", tarih: "2026-12-25" },
  { slug: "2027-dus-takvimi", baslik: "2027-DUS takvimi", kisa: "2027-DUS takvimi", ozet: "ÖSYM sınav takvimine göre 2027-DUS başvuru, geç başvuru, sınav ve sonuç tarihleri.",
    aciklama: "2027-DUS başvuru, geç başvuru, sınav ve sonuç tarihleri; ÖSYM sınav takviminden, kaynağıyla.", tarih: "2026-12-24" },
] as const;
export type RehberSlug = (typeof REHBER)[number]["slug"];
