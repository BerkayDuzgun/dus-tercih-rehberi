"use client";
import { useDeferredValue, useEffect, useMemo, useState } from "react";
import { Search, X } from "lucide-react";
import { AdSlot } from "@/components/AdSlot";
import { ProgramKarti, puanFor } from "@/components/ProgramKarti";
import { BARAJ, DALLAR, SINIR_PAYI, TUR_AD, aramaAnahtari, puanYaz, sirala as siralaListe, yon, type DalKod, type ProgramOzet, type TurKod } from "@/lib/dus";
import { useProgramlar } from "@/lib/istemciVeri";
import { puanSayi, usePuan, yaz } from "@/lib/store";

type Sirala = "taban-azalan" | "taban-artan" | "ad";
type Tur = "" | "uni" | "kurum" | "yu";
type Durum = { q: string; dal: DalKod | ""; il: string; tur: Tur; sirala: Sirala; uygun: boolean };
/** Varsayılan: genel kontenjan (adayların çoğu yalnız bunları tercih edebilir) */
export const VARSAYILAN: Durum = { q: "", dal: "", il: "", tur: "uni", sirala: "taban-azalan", uygun: false };
const SIRALAR: Sirala[] = ["taban-azalan", "taban-artan", "ad"];
const TURLER: Tur[] = ["", "uni", "kurum", "yu"];
/** Sorgu dizgisinden durum (adres ya da oturum kaydı); arama parametresi yoksa null */
export function adrestenOku(iller: string[], arama: string): Durum | null {
  const a = new URLSearchParams(arama);
  if (![...a.keys()].some((k) => ["q", "dal", "il", "tur", "sira", "uygun"].includes(k))) return null;
  const dal = a.get("dal") ?? "", il = a.get("il") ?? "", tur = a.get("tur"), sira = a.get("sira");
  return {
    q: (a.get("q") ?? "").slice(0, 60),
    dal: DALLAR.some((d) => d.kod === dal) ? (dal as DalKod) : "",
    il: iller.includes(il) ? il : "",
    tur: tur === "hepsi" ? "" : TURLER.includes(tur as Tur) ? (tur as Tur) : VARSAYILAN.tur,
    sirala: SIRALAR.includes(sira as Sirala) ? (sira as Sirala) : VARSAYILAN.sirala,
    uygun: a.get("uygun") === "1",
  };
}
/** Durumdan sorgu dizgisi ("?" olmadan; varsayılanda boş) */
export function sorguYaz(d: Durum) {
  const a = new URLSearchParams();
  if (d.q) a.set("q", d.q);
  if (d.dal) a.set("dal", d.dal);
  if (d.il) a.set("il", d.il);
  if (d.tur !== VARSAYILAN.tur) a.set("tur", d.tur || "hepsi");
  if (d.sirala !== VARSAYILAN.sirala) a.set("sira", d.sirala);
  if (d.uygun) a.set("uygun", "1");
  return a.toString();
}
function adresYaz(d: Durum) {
  const s = sorguYaz(d);
  return location.pathname + (s ? "?" + s : "") + location.hash;
}
/** Süzgeçler oturum içinde korunur: ana sayfaya adressiz dönünce sekmedeki son arama geri gelir (sekme kapanınca silinir) */
const OTURUM = "dus:arama";
const oturumOku = () => { try { return sessionStorage.getItem(OTURUM) ?? ""; } catch { return ""; } };
const oturumYaz = (d: Durum) => { try { const s = sorguYaz(d); if (s) sessionStorage.setItem(OTURUM, s); else sessionStorage.removeItem(OTURUM); } catch { /* gizli mod */ } };
const SAYFA = 24;
const ara = aramaAnahtari;

/** Puan girişi: K ve T ayrı; programın dalına göre doğru olan kullanılır */
function PuanAlani({ onIlgi }: { onIlgi: () => void }) {
  const puan = usePuan();
  const alan = (tur: "K" | "T", etiket: string, ipucu: string) => {
    const deger = puan[tur];
    const x = puanSayi(deger);
    const hatali = deger.trim() !== "" && x == null;
    return (
      <div>
        <label htmlFor={`puan-${tur}`} className="block font-bold">{etiket}</label>
        <p id={`puan-${tur}-ipucu`} className="text-[14px] text-soluk">{ipucu}</p>
        <input id={`puan-${tur}`} inputMode="decimal" autoComplete="off" placeholder="ör. 58,25" value={deger}
          aria-describedby={`puan-${tur}-ipucu puan-${tur}-uyari`} aria-invalid={hatali || undefined}
          onChange={(e) => yaz("puan", { ...puan, [tur]: e.target.value.slice(0, 10) })} className="giris sayi mt-1.5" />
        <p id={`puan-${tur}-uyari`} className="mt-1 min-h-6 text-[14px] font-semibold text-gul">
          {hatali ? "0 ile 100 arasında bir puan yazın." : x != null && x < BARAJ ? `${BARAJ}'in altındaki puanlar yerleştirmeye alınmaz (kılavuz md. 5.5).` : ""}
        </p>
      </div>
    );
  };
  return (
    <div className="grid gap-x-4 sm:grid-cols-2" onFocus={onIlgi}>
      {alan("K", "K puanınız (Klinik Bilimler)", "Oral Patoloji dışındaki bütün dallarda kullanılır.")}
      {alan("T", "T puanınız (Temel Bilimler)", "Yalnız Oral Patoloji dalında kullanılır.")}
    </div>
  );
}

export function Arama({ ilk, iller, toplam }: { ilk: ProgramOzet[]; iller: string[]; toplam: number }) {
  // Tam liste ilk etkileşimde indirilir; o zamana dek sunucuda çizilen ilk 24 program gösterilir
  const [istendi, setIstendi] = useState(false);
  const veri = useProgramlar(istendi);
  const puan = usePuan();
  const [d, setD] = useState<Durum>(VARSAYILAN);
  const { q, dal, il, tur, sirala, uygun } = d;
  const [adet, setAdet] = useState(SAYFA);
  // Süzgeçler adreste durur: geri tuşuyla dönünce ve paylaşılan bağlantıda aynı liste gelir
  useEffect(() => {
    const x = adrestenOku(iller, location.search) ?? adrestenOku(iller, oturumOku());
    if (x) {
      setD(x); setIstendi(true);
      // Oturumdan geldiyse adres de aynı aramayı göstersin (paylaşım ve geri tuşu tutarlı)
      if (!location.search) history.replaceState(history.state, "", adresYaz(x));
      else oturumYaz(x); // paylaşılan bağlantıyla gelen arama da oturumda kalsın
    }
  }, [iller]);
  const guncelle = (parca: Partial<Durum>) => {
    const yeni = { ...d, ...parca };
    setD(yeni);
    setIstendi(true);
    if (!("sirala" in parca)) setAdet(SAYFA);
    history.replaceState(history.state, "", adresYaz(yeni));
    oturumYaz(yeni);
  };
  const sorgu = useDeferredValue(q);
  const puanVar = puanSayi(puan.K) != null || puanSayi(puan.T) != null;

  const liste = Array.isArray(veri) ? veri : null;
  const sonuc = useMemo(() => {
    if (!liste) return null;
    const kelimeler = ara(sorgu).split(/\s+/).filter(Boolean);
    const s = liste.filter((p) => {
      if (dal && p.d !== dal) return false;
      if (il && p.il !== il) return false;
      if (tur === "uni" && (p.t !== "uni" || p.y)) return false;
      if (tur === "kurum" && p.t === "uni") return false;
      if (tur === "yu" && !p.y) return false;
      if (kelimeler.length) {
        const metin = ara(`${p.u} ${p.il} ${DALLAR.find((d) => d.kod === p.d)!.ad} ${p.t !== "uni" ? TUR_AD[p.t as TurKod] : ""}`);
        if (!kelimeler.every((k) => metin.includes(k))) return false;
      }
      if (uygun && puanVar) {
        // Puanı tabanın üstünde ya da sınırda olanlar; tabanı oluşmamış (yerleşen yok) programlar da dahil
        const y = yon(puanFor(p, puan), p.r?.e ?? null);
        if (y === "altinda") return false;
        if (y === null && p.r?.e != null) return false;
      }
      return true;
    });
    return siralaListe(s, sirala);
  }, [liste, sorgu, dal, il, tur, uygun, puanVar, puan, sirala]);

  const suzgecVar = q || dal || il || tur !== VARSAYILAN.tur || uygun;
  // Süzgeç seçilmiş ama tam liste henüz gelmediyse süzülmemiş ilk 24 gösterilmez (yanıltmasın)
  // Puan süzgeci boş sonuç verirse, aynı süzgeçlerde (puan hariç) en düşük en küçük puan
  const enDusuk = useMemo(() => {
    if (!liste || !uygun || (sonuc && sonuc.length)) return null;
    const e = liste.filter((p) => (!dal || p.d === dal) && (!il || p.il === il) && (tur !== "uni" || (p.t === "uni" && !p.y)) && (tur !== "kurum" || p.t !== "uni") && (tur !== "yu" || p.y))
      .map((p) => p.r?.e).filter((x): x is number => x != null);
    return e.length ? Math.min(...e) : null;
  }, [liste, uygun, sonuc, dal, il, tur]);
  const gosterilen = sonuc ? sonuc.slice(0, adet) : suzgecVar || sirala !== VARSAYILAN.sirala ? [] : ilk;
  const temizle = () => guncelle({ ...VARSAYILAN, sirala });
  const sec = "giris mt-1.5 appearance-auto pr-3";

  return (
    <div>
      <section aria-labelledby="puan-baslik" id="puan" className="kart">
        <h2 id="puan-baslik" className="text-xl font-extrabold">Puanınızla hangi programlar?</h2>
        <p className="mt-1 mb-4 text-soluk">
          ÖSYM sonuç belgenizdeki K ve T puanını yazın. Her program, dalına göre doğru puanla son dönemin en küçük puanıyla karşılaştırılır.
          Fark {SINIR_PAYI.toLocaleString("tr-TR")} puandan azsa “sınırda, kesin değil” denir. Bu bir tahmin değildir: yeni dönemin tabanı değişebilir.
          Puanınız yalnız bu tarayıcıda saklanır.
        </p>
        <PuanAlani onIlgi={() => setIstendi(true)} />
      </section>

      <section aria-labelledby="ara-baslik" className="mt-8">
        <h2 id="ara-baslik" className="text-xl font-extrabold">Program ara</h2>
        <form role="search" onSubmit={(e) => e.preventDefault()} onFocus={() => setIstendi(true)} onPointerDown={() => setIstendi(true)} className="mt-3 grid gap-3 md:grid-cols-[2fr_1fr_1fr_1fr]">
          <div className="md:col-span-4">
            <label htmlFor="ara-q" className="sr-only">Üniversite, il ya da dal ara</label>
            <div className="relative">
              <Search size={20} aria-hidden="true" className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-soluk" />
              <input id="ara-q" type="search" value={q} onChange={(e) => guncelle({ q: e.target.value })}
                placeholder="Üniversite, il ya da dal ara" className="giris pl-12" autoComplete="off" />
            </div>
          </div>
          <div>
            <label htmlFor="ara-dal" className="text-[15px] font-bold">Uzmanlık dalı</label>
            <select id="ara-dal" value={dal} onChange={(e) => guncelle({ dal: e.target.value as DalKod | "" })} className={sec}>
              <option value="">Bütün dallar</option>
              {DALLAR.map((d) => <option key={d.kod} value={d.kod}>{d.ad}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="ara-il" className="text-[15px] font-bold">İl</label>
            <select id="ara-il" value={il} onChange={(e) => guncelle({ il: e.target.value })} className={sec}>
              <option value="">Bütün iller</option>
              {iller.map((x) => <option key={x}>{x}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="ara-tur" className="text-[15px] font-bold">Kontenjan</label>
            <select id="ara-tur" value={tur} onChange={(e) => guncelle({ tur: e.target.value as Tur })} className={sec} aria-describedby="ara-tur-not">
              <option value="uni">Genel (üniversite)</option>
              <option value="yu">Yabancı uyruklu</option>
              <option value="kurum">Bakanlık (İçişleri, MSB, MAP)</option>
              <option value="">Hepsi</option>
            </select>
          </div>
          <div>
            <label htmlFor="ara-sira" className="text-[15px] font-bold">Sıralama</label>
            <select id="ara-sira" value={sirala} onChange={(e) => guncelle({ sirala: e.target.value as Sirala })} className={sec}>
              <option value="taban-azalan">En küçük puan: yüksekten</option>
              <option value="taban-artan">En küçük puan: düşükten</option>
              <option value="ad">Üniversite adı</option>
            </select>
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 md:col-span-4">
            <label className={`inline-flex min-h-11 items-center gap-2.5 font-semibold ${puanVar ? "" : "text-soluk"}`}>
              <input type="checkbox" checked={uygun && puanVar} disabled={!puanVar} onChange={(e) => guncelle({ uygun: e.target.checked })} className="size-5" />
              Yalnız puanımın yettiği ya da sınırda olanlar
            </label>
            {!puanVar && <span className="text-[14px] text-soluk">({puan.K.trim() || puan.T.trim() ? "önce geçerli bir puan yazın" : "önce puanınızı yazın"})</span>}
            <p id="ara-tur-not" className="w-full text-[14px] text-soluk">
              Yabancı uyruklu kontenjanları yalnız yabancı uyruklu adaylar, bakanlık kontenjanlarını yalnız o bakanlığın bildirdiği personel tercih edebilir (kılavuz md. 5.7, 5.10, 5.11).
            </p>
            {suzgecVar && (
              <button type="button" onClick={temizle} className="dugme ml-auto px-3 text-[15px] text-gul">
                <X size={18} aria-hidden="true" /> Süzgeçleri temizle
              </button>
            )}
          </div>
        </form>

        <p className="mt-5 font-semibold" aria-live="polite" data-testid="sonuc-sayisi">
          {veri === "hata" ? "Program listesi yüklenemedi. Bağlantınızı denetleyip sayfayı yenileyin."
            : sonuc ? `${sonuc.length} program bulundu.` : istendi && (suzgecVar || sirala !== VARSAYILAN.sirala) ? "Programlar yükleniyor…" : `${toplam} program bulundu.`}
        </p>
        <p className="mt-1 text-[14px] text-soluk">Liste 2026/1 ve 2026/2 kontenjan tablolarındaki programları içerir; 2026/2'de kadro açılmayan programlarda kontenjanın dönemi yazar.</p>
        <ul className="mt-4 grid gap-4 sm:grid-cols-2">
          {gosterilen.flatMap((p, i) => {
            const k = <ProgramKarti key={p.s} p={p} />;
            return i === 5 ? [k, <AdSlot key="reklam" yer="liste" />] : [k];
          })}
        </ul>
        {sonuc && sonuc.length === 0 && (
          <p className="kart mt-4" data-testid="bos-sonuc">
            {uygun && puanVar && enDusuk != null
              ? <>Son sonuçlara göre puanınız bu süzgeçlerdeki hiçbir programın en küçük puanına yetmiyor. Bu süzgeçlerde en düşük en küçük puan <b className="sayi">{puanYaz(enDusuk)}</b>. Tabanlar her dönem değişir: “Yalnız puanımın yettiği” kutusunu kaldırıp yakın programlara bakabilirsiniz.</>
              : "Bu süzgeçlerle program yok. Süzgeçleri gevşetmeyi deneyin."}
          </p>
        )}
        {!sonuc && !istendi && (
          <div className="mt-6 text-center">
            <button type="button" onClick={() => { setIstendi(true); setAdet(adet + SAYFA); }} className="dugme-sade">Daha fazla göster ({toplam - adet} program daha)</button>
          </div>
        )}
        {sonuc && sonuc.length > adet && (
          <div className="mt-6 text-center">
            <button type="button" onClick={() => setAdet(adet + SAYFA)} className="dugme-sade">
              Daha fazla göster ({sonuc.length - adet} program daha)
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
