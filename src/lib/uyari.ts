/**
 * Tercih listesi uyarıları: yalnız ÖSYM kılavuzundaki kurallara ve geçmiş dönem en küçük puanına dayanır; tahmin değildir.
 * Yerleştirme ilkesi (2026-DUS 2. Dönem Başvuru Kılavuzu):
 *  - md. 5.2: adaylar puanları, tercih sıraları ve kontenjanlara göre yerleştirilir;
 *  - md. 5.7: "Yerleştirme işlemi yapılırken yeterli puan alınması koşuluyla tercih sırası da önem kazanmaktadır";
 *    tercihleri en çok istenenden başlayarak sıralamak adayın yararınadır.
 * Yani puanın yettiği ilk tercihe yerleşilir; ondan sonraki tercihlere sıra gelmez.
 */
import { BARAJ, DONEM_AD, SINIR_PAYI, SON_DONEM, TUR_AD, dalBul, puanTuruDal, puanYaz, yon, type ProgramOzet } from "./dus";

/** "Belirgin biçimde üstünde": kartlardaki "Tabanın üstünde" ile aynı eşik (sınırda payından fazla) */
export const RAHAT_PAY = SINIR_PAYI;

export type UyariTur = "sira-ters" | "puan-turu" | "baraj" | "kisitli" | "kadro-yok" | "yetmiyor" | "iddiali";
export type Uyari = { tur: UyariTur; baslik: string; metin: string; kaynak: string; /** listedeki sıra numaraları (1'den) */ sira: number[] };
export type Puanlar = { K: number | null; T: number | null };

const KILAVUZ = "2026-DUS 2. Dönem Başvuru Kılavuzu";
export const KESIN_DEGIL = "Kesin değil: geçmiş dönemin en küçük puanına göre bir karşılaştırmadır; yeni dönemde kontenjan, aday sayısı ve tercihler değişir.";

const ad = (p: ProgramOzet) => `${p.u}, ${dalBul(p.d)!.ad}`;
const taban = (p: ProgramOzet) => p.r?.e ?? null;
const puanOf = (p: ProgramOzet, puan: Puanlar) => puan[puanTuruDal(p.d)];

/** Genel kontenjan: üniversite, T.C. uyruklu adayların çoğunun tercih edebildiği küme (aramanın varsayılanı) */
const genel = (p: ProgramOzet) => p.t === "uni" && !p.y;
const sayi = (x: number) => x.toLocaleString("tr-TR", { maximumFractionDigits: 5 });

/**
 * @param tum bütün programlar (isteğe bağlı): verilirse "yetmiyor" uyarısı, puanın açıkça yettiği genel kontenjanlı
 *   program olup olmadığını söyler; yoksa listenin sonuna ekleme önerisi yapılmaz.
 */
export function uyarilar(liste: ProgramOzet[], puan: Puanlar, tum?: ProgramOzet[]): Uyari[] {
  const u: Uyari[] = [];
  if (!liste.length) return u;
  const gerekli = [...new Set(liste.map((p) => puanTuruDal(p.d)))];

  // 1) Puan türü: listede K ile yerleştirilen dal var ama K girilmemiş (T girilmiş) ya da tersi
  for (const t of gerekli) {
    const diger = t === "K" ? "T" : "K";
    if (puan[t] == null && puan[diger] != null) {
      const sira = liste.flatMap((p, i) => (puanTuruDal(p.d) === t ? [i + 1] : []));
      u.push({
        tur: "puan-turu", sira, baslik: `${t} puanınızı girmediniz`,
        metin: t === "T"
          ? `Oral Patoloji'ye T puanıyla yerleştirilir; yalnız K puanı girdiniz. ${sira.join(", ")}. tercih için karşılaştırma yapılamıyor.`
          : `Oral Patoloji dışındaki dallara K puanıyla yerleştirilir; yalnız T puanı girdiniz. ${sira.join(", ")}. tercih için karşılaştırma yapılamıyor.`,
        kaynak: `${KILAVUZ}, md. 4.2`,
      });
    }
  }

  // 2) Baraj: yerleştirmede esas alınan puan 45'in altında
  for (const t of gerekli) {
    const x = puan[t];
    if (x != null && x < BARAJ) {
      const sira = liste.flatMap((p, i) => (puanTuruDal(p.d) === t ? [i + 1] : []));
      u.push({
        tur: "baraj", sira, baslik: `${t} puanınız ${BARAJ}'in altında`,
        metin: `${t} puanı ${x.toLocaleString("tr-TR", { maximumFractionDigits: 5 })}. Puanı ${BARAJ}'ten düşük olanlar yerleştirme işlemine alınmaz; ${sira.join(", ")}. tercih bu puanla değerlendirilmez.`,
        kaynak: `${KILAVUZ}, md. 5.5`,
      });
    }
  }

  // 3) Sıra: puanın belirgin biçimde yettiği ilk tercih, tabanı daha yüksek (genellikle daha çok istenen) bir tercihin üstünde.
  //    Yalnız ilk "rahat" tercih: yerleştirme orada olur, sonrakiler zaten değerlendirilmez. Karşılaştırma yalnız aynı puan türü
  //    ve aynı aday kümesi (genel / yabancı uyruklu / bakanlık) arasında: başka kümenin tabanı kıyaslanamaz.
  const kume = (p: ProgramOzet) => `${puanTuruDal(p.d)}|${p.t}|${p.y}`;
  const i = liste.findIndex((a) => { const ta = taban(a), pa = puanOf(a, puan); return ta != null && pa != null && pa >= BARAJ && pa - ta >= RAHAT_PAY; });
  if (i >= 0) {
    const a = liste[i]!, ta = taban(a)!, pa = puanOf(a, puan)!;
    const alt = liste.flatMap((b, j) => {
      const tb = taban(b);
      return j > i && tb != null && tb > ta && kume(b) === kume(a) ? [j + 1] : [];
    });
    if (alt.length)
    u.push({
      tur: "sira-ters", sira: [i + 1, ...alt], baslik: `${alt.join(", ")}. tercihe sıra gelmeyebilir`,
      metin: `${i + 1}. tercih (${ad(a)}) için puanınız son en küçük puanın ${puanYaz(pa - ta, 2)} puan üstünde. Puanın yettiği ilk tercihe yerleştirilirsiniz; altındaki ve tabanı daha yüksek olan ${alt.join(", ")}. tercihe sıra gelmeyebilir. O programları daha çok istiyorsanız üste taşıyın.`,
      kaynak: `${KILAVUZ}, md. 5.2 ve 5.7`,
    });
  }

  // 4) Kısıtlı kontenjanlar: yabancı uyruklu, İçişleri, MSB, MAP
  const kisit = (f: (p: ProgramOzet) => boolean) => liste.flatMap((p, i) => (f(p) ? [i + 1] : []));
  const yu = kisit((p) => p.y);
  if (yu.length) u.push({
    tur: "kisitli", sira: yu, baslik: "Yabancı uyruklu kontenjanı",
    metin: `${yu.join(", ")}. tercih yabancı uyruklu kontenjanıdır. T.C. uyruklu adaylar ve uyruğundan biri T.C. olan çift uyruklu adaylar bu kontenjanları tercih edemez; yalnız genel kontenjanları tercih edebilir.`,
    kaynak: `${KILAVUZ}, md. 5.7`,
  });
  for (const t of ["icisleri", "msb", "map"] as const) {
    const s = kisit((p) => p.t === t);
    if (!s.length) continue;
    u.push({
      tur: "kisitli", sira: s, baslik: `${TUR_AD[t]} kontenjanı`,
      metin: t === "map"
        ? `${s.join(", ")}. tercih Misafir Askerî Personel kontenjanıdır: yalnız kimlik bilgileri Millî Savunma Bakanlığınca ÖSYM'ye bildirilen misafir askerî personel tercih edebilir.`
        : `${s.join(", ")}. tercih ${TUR_AD[t]} adına açılmış kontenjandır: yalnız kimlik bilgileri bu bakanlıkça ÖSYM'ye bildirilen adaylar tercih edebilir; başkaları yerleşse bile ataması yapılmaz.`,
      kaynak: `${KILAVUZ}, md. 5.10 ve 5.11; tercih kılavuzu özel koşulları`,
    });
  }

  // 5) Son dönemde kadro açılmamış program: gösterilen kontenjan ve puan eski döneme ait
  const eski = kisit((p) => p.kd !== SON_DONEM);
  if (eski.length) u.push({
    tur: "kadro-yok", sira: eski, baslik: `${DONEM_AD[SON_DONEM]} döneminde kadro açılmamış`,
    metin: `${eski.join(", ")}. tercih için son dönemde (${DONEM_AD[SON_DONEM]}) kontenjan tablosunda kadro yok; gösterilen kontenjan ve puan daha eski bir döneme ait. Yeni dönemde kadro açılıp açılmadığını o dönemin ÖSYM kontenjan tablosundan denetleyin.`,
    kaynak: `ÖSYM ${DONEM_AD[SON_DONEM]} uzmanlık öğrencisi kontenjanları`,
  });

  // 6) Listede puanın belirgin biçimde yettiği hiç tercih yok (baraj altı puanlar sayılmaz: onlara baraj uyarısı yeter)
  const karsilastirilan = liste.filter((p) => taban(p) != null && (puanOf(p, puan) ?? 0) >= BARAJ);
  if (karsilastirilan.length && !karsilastirilan.some((p) => yon(puanOf(p, puan), taban(p)) === "ustunde")) {
    // Bütün listede puanın yettiği genel kontenjanlı programlar (aynı puan türünde), tür başına
    const turler = [...new Set(karsilastirilan.map((p) => puanTuruDal(p.d)))];
    const yeten = tum && turler.map((t) => {
      const x = puan[t]!;
      const l = tum.filter((p) => genel(p) && puanTuruDal(p.d) === t && taban(p) != null);
      return { t, x, n: l.filter((p) => yon(x, taban(p)) === "ustunde").length, min: Math.min(...l.map((p) => taban(p)!)) };
    });
    const hicYok = yeten?.every((y) => y.n === 0);
    const ek = !yeten ? "Hiçbir programa yerleşememe olasılığını azaltmak için listenin sonuna, puanınızın tabanın üstünde kaldığı birkaç program ekleyebilirsiniz (en fazla 30 tercih)."
      : hicYok ? yeten.map((y) => `Son sonuçlarda ${y.t} puanı ${sayi(y.x)} olan bir adayın açıkça yettiği genel kontenjanlı program yok; en düşük en küçük ${y.t} puanı ${puanYaz(y.min)}.`).join(" ")
      : `Son sonuçlara göre puanınızın açıkça yettiği ${yeten.filter((y) => y.n > 0).map((y) => `${y.n} genel kontenjanlı program (${y.t})`).join(" ve ")} var; yerleşememe olasılığını azaltmak için birkaçını listenin sonuna ekleyebilirsiniz (en fazla 30 tercih).`;
    const hepsiAlti = karsilastirilan.every((p) => yon(puanOf(p, puan), taban(p)) === "altinda");
    u.push(hepsiAlti
      ? { tur: "yetmiyor", sira: [], baslik: "Puanınız listedeki programların hiçbirine yetmiyor",
          metin: `Listedeki programların hepsinde puanınız son en küçük puanın altında (en yakını ${puanYaz(Math.min(...karsilastirilan.map((p) => taban(p)! - puanOf(p, puan)!)), 2)} puan uzakta). ${ek}`,
          kaynak: `${KILAVUZ}, md. 5.5 ve 5.7` }
      : { tur: "iddiali", sira: [], baslik: "Liste tümüyle iddialı",
          metin: `Listedeki hiçbir programda puanınız son en küçük puanın açıkça üstünde değil; en iyi durumda sınırda. ${ek}`,
          kaynak: `${KILAVUZ}, md. 5.5 ve 5.7` });
  }
  return u;
}
