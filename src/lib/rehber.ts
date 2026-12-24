/** Rehber yazılarının listesi. İçerik src/app/rehber/[slug]/ altındadır; her yazı kaynak belgeyi ve maddeyi gösterir. */
export const REHBER_TARIHI = "2026-12-24";
export const REHBER = [
  { slug: "dus-puani-k-ve-t", baslik: "DUS'ta K ve T puanı nasıl hesaplanır?", kisa: "DUS K ve T puanı nasıl hesaplanır?", ozet: "Klinik ve Temel Bilimler puanının ağırlıkları, hangi dalda hangisinin kullanıldığı ve netten puan neden hesaplanamaz.",
    aciklama: "DUS Klinik Bilimler (K) ve Temel Bilimler (T) puanının ÖSYM kılavuzundaki formülü, standart puan hesabı ve Oral Patoloji'de T puanı." },
  { slug: "tercih-kurallari", baslik: "DUS tercih kuralları: 45 barajı ve 30 tercih", kisa: "DUS tercih kuralları: baraj ve 30 tercih", ozet: "Kimler tercih yapabilir, en fazla kaç tercih yapılır, yabancı dil şartı, kontenjan türleri ve eşit puan durumu.",
    aciklama: "DUS tercih kuralları: 45 puan barajı, en fazla 30 tercih, yabancı dil yeterliliği, genel ve yabancı uyruklu kontenjanlar, eşit puanda öncelik." },
  { slug: "en-kucuk-puan-tablosu", baslik: "En küçük ve en büyük puan tablosu nasıl okunur?", kisa: "DUS en küçük puan tablosu nasıl okunur?", ozet: "Yerleşen, boş kontenjan, yıldızlı satırlar ve “--” işaretinin anlamı; program kodlarının dönemden döneme neden değiştiği.",
    aciklama: "ÖSYM'nin DUS en küçük ve en büyük puan tablosu nasıl okunur: yıldızlı satırlar, “--” işareti, boş kontenjan ve program kodları." },
  { slug: "2027-dus-takvimi", baslik: "2027-DUS takvimi", kisa: "2027-DUS takvimi", ozet: "ÖSYM sınav takvimine göre 2027-DUS başvuru, geç başvuru, sınav ve sonuç tarihleri.",
    aciklama: "2027-DUS başvuru, geç başvuru, sınav ve sonuç tarihleri; ÖSYM sınav takviminden, kaynağıyla." },
] as const;
export type RehberSlug = (typeof REHBER)[number]["slug"];
