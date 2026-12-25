// Program sayfasındaki "İlgili sayfalar" seçimi (Yenileme 20). Yalnızca veriden, belirlenimci:
// aynı sıralama her derlemede aynı bağlantıları verir. Yorum ya da öneri değildir; sayfada her bağlantının
// yanında yalnızca veri (en küçük puan ve dönemi) yazılır.
import { DALLAR, DONEMLER, type DalKod, type Donem } from "./dus";

/** Seçim için gereken en dar şekil (testte sahte kayıtla da çağrılabilsin) */
export type IlgiliAday = {
  slug: string; kurum: string; il: string; dal: DalKod; yabanci: boolean;
  /** En yeni sonuç: dönem ve en küçük puan (yoksa null) */
  son: { donem: Donem; enKucuk: number | null } | null;
  /** Dizine açık mı (ince sayfalara bağlantı verilmez) */
  dizinde: boolean;
};

export const ILGILI_SINIR = { kurum: 3, il: 3, yakin: 4, toplam: 8 } as const;

const dalSira = (d: DalKod) => DALLAR.findIndex((x) => x.kod === d);
const donemSira = (d: Donem) => DONEMLER.indexOf(d);
const ad = (a: IlgiliAday, b: IlgiliAday) => (a.slug < b.slug ? -1 : a.slug > b.slug ? 1 : 0);

export function ilgiliProgramlar(p: IlgiliAday, tum: readonly IlgiliAday[]) {
  const kullanildi = new Set([p.slug]);
  const al = (liste: IlgiliAday[], n: number) => {
    const s = liste.filter((x) => !kullanildi.has(x.slug)).slice(0, n);
    for (const x of s) kullanildi.add(x.slug);
    return s;
  };
  const aday = tum.filter((x) => x.dizinde && x.slug !== p.slug);
  const puan = (x: IlgiliAday) => x.son?.enKucuk ?? null;

  // 1. Aynı kurum: önce aynı dalın öbür kontenjanı (genel / yabancı uyruklu / bakanlık), sonra diğer dallar
  //    dal listesindeki sırayla; genel kontenjan yabancı uyrukludan önce
  const ds = (d: DalKod) => (d === p.dal ? -1 : dalSira(d));
  const kurum = al(
    aday.filter((x) => x.kurum === p.kurum)
      .sort((a, b) => ds(a.dal) - ds(b.dal) || Number(a.yabanci) - Number(b.yabanci) || ad(a, b)),
    ILGILI_SINIR.kurum,
  );
  // 2. Aynı ilde aynı dal (başka kurum): en küçük puanı yüksekten düşüğe, puansızlar sonda
  const il = al(
    aday.filter((x) => x.il === p.il && x.dal === p.dal && x.kurum !== p.kurum)
      .sort((a, b) => (puan(b) ?? -1) - (puan(a) ?? -1) || ad(a, b)),
    ILGILI_SINIR.il,
  );
  // 3. Başka illerde aynı dal, en küçük puanı bu programınkine en yakın olanlar.
  //    Önce aynı dönemin sonuçları (puanlar o dönemde karşılaştırılabilir), sonra öbür dönemler.
  const pp = puan(p);
  const kalan = ILGILI_SINIR.toplam - kurum.length - il.length;
  const yakin = pp == null || !p.son ? [] : al(
    aday.filter((x) => x.dal === p.dal && x.il !== p.il && x.yabanci === p.yabanci && puan(x) != null)
      .sort((a, b) =>
        Number(a.son!.donem !== p.son!.donem) - Number(b.son!.donem !== p.son!.donem)
        || Math.abs(puan(a)! - pp) - Math.abs(puan(b)! - pp)
        || donemSira(a.son!.donem) - donemSira(b.son!.donem)
        || ad(a, b)),
    Math.min(ILGILI_SINIR.yakin, kalan),
  );
  return { kurum, il, yakin };
}
