"use client";
import { useDeferredValue, useMemo, useState } from "react";
import { Search, X } from "lucide-react";
import { AdSlot } from "@/components/AdSlot";
import { ProgramKarti, puanFor } from "@/components/ProgramKarti";
import { BARAJ, DALLAR, SINIR_PAYI, TUR_AD, kucuk, sirala as siralaListe, yon, type DalKod, type ProgramOzet, type TurKod } from "@/lib/dus";
import { useProgramlar } from "@/lib/istemciVeri";
import { puanSayi, usePuan, yaz } from "@/lib/store";

type Sirala = "taban-azalan" | "taban-artan" | "ad";
const SAYFA = 24;
/** Türkçe büyük/küçük harf ve şapka farkını yok sayan arama anahtarı */
const ara = (s: string) => kucuk(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "");

/** Puan girişi: K ve T ayrı; programın dalına göre doğru olan kullanılır */
function PuanAlani() {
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
    <div className="grid gap-x-4 sm:grid-cols-2">
      {alan("K", "K puanınız (Klinik Bilimler)", "Oral Patoloji dışındaki bütün dallarda kullanılır.")}
      {alan("T", "T puanınız (Temel Bilimler)", "Yalnız Oral Patoloji dalında kullanılır.")}
    </div>
  );
}

export function Arama({ ilk, iller }: { ilk: ProgramOzet[]; iller: string[] }) {
  const veri = useProgramlar();
  const puan = usePuan();
  const [q, setQ] = useState("");
  const [dal, setDal] = useState<DalKod | "">("");
  const [il, setIl] = useState("");
  const [tur, setTur] = useState<"" | "uni" | "kurum" | "yu">("");
  const [sirala, setSirala] = useState<Sirala>("taban-azalan");
  const [uygun, setUygun] = useState(false);
  const [adet, setAdet] = useState(SAYFA);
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

  const gosterilen = sonuc ? sonuc.slice(0, adet) : ilk;
  const temizle = () => { setQ(""); setDal(""); setIl(""); setTur(""); setUygun(false); setAdet(SAYFA); };
  const suzgecVar = q || dal || il || tur || uygun;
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
        <PuanAlani />
      </section>

      <section aria-labelledby="ara-baslik" className="mt-8">
        <h2 id="ara-baslik" className="text-xl font-extrabold">Program ara</h2>
        <form role="search" onSubmit={(e) => e.preventDefault()} className="mt-3 grid gap-3 md:grid-cols-[2fr_1fr_1fr_1fr]">
          <div className="md:col-span-4">
            <label htmlFor="ara-q" className="sr-only">Üniversite, il ya da dal ara</label>
            <div className="relative">
              <Search size={20} aria-hidden="true" className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-soluk" />
              <input id="ara-q" type="search" value={q} onChange={(e) => { setQ(e.target.value); setAdet(SAYFA); }}
                placeholder="Üniversite, il ya da dal ara" className="giris pl-12" autoComplete="off" />
            </div>
          </div>
          <div>
            <label htmlFor="ara-dal" className="text-[15px] font-bold">Uzmanlık dalı</label>
            <select id="ara-dal" value={dal} onChange={(e) => { setDal(e.target.value as DalKod | ""); setAdet(SAYFA); }} className={sec}>
              <option value="">Bütün dallar</option>
              {DALLAR.map((d) => <option key={d.kod} value={d.kod}>{d.ad}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="ara-il" className="text-[15px] font-bold">İl</label>
            <select id="ara-il" value={il} onChange={(e) => { setIl(e.target.value); setAdet(SAYFA); }} className={sec}>
              <option value="">Bütün iller</option>
              {iller.map((x) => <option key={x}>{x}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="ara-tur" className="text-[15px] font-bold">Kontenjan</label>
            <select id="ara-tur" value={tur} onChange={(e) => { setTur(e.target.value as typeof tur); setAdet(SAYFA); }} className={sec}>
              <option value="">Hepsi</option>
              <option value="uni">Üniversite, genel</option>
              <option value="yu">Yabancı uyruklu</option>
              <option value="kurum">Bakanlık kontenjanları</option>
            </select>
          </div>
          <div>
            <label htmlFor="ara-sira" className="text-[15px] font-bold">Sıralama</label>
            <select id="ara-sira" value={sirala} onChange={(e) => setSirala(e.target.value as Sirala)} className={sec}>
              <option value="taban-azalan">En küçük puan: yüksekten</option>
              <option value="taban-artan">En küçük puan: düşükten</option>
              <option value="ad">Üniversite adı</option>
            </select>
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 md:col-span-4">
            <label className={`inline-flex min-h-11 items-center gap-2.5 font-semibold ${puanVar ? "" : "text-soluk"}`}>
              <input type="checkbox" checked={uygun && puanVar} disabled={!puanVar} onChange={(e) => setUygun(e.target.checked)} className="size-5" />
              Yalnız puanımın yettiği ya da sınırda olanlar
            </label>
            {!puanVar && <span className="text-[14px] text-soluk">(önce puanınızı yazın)</span>}
            {suzgecVar && (
              <button type="button" onClick={temizle} className="dugme ml-auto px-3 text-[15px] text-gul">
                <X size={18} aria-hidden="true" /> Süzgeçleri temizle
              </button>
            )}
          </div>
        </form>

        <p className="mt-5 font-semibold" aria-live="polite" data-testid="sonuc-sayisi">
          {veri === "hata" ? "Program listesi yüklenemedi. Bağlantınızı denetleyip sayfayı yenileyin."
            : sonuc ? `${sonuc.length} program bulundu.` : "Programlar yükleniyor…"}
        </p>
        <ul className="mt-4 grid gap-4 sm:grid-cols-2">
          {gosterilen.flatMap((p, i) => {
            const k = <ProgramKarti key={p.s} p={p} />;
            return i === 5 ? [k, <AdSlot key="reklam" yer="liste" />] : [k];
          })}
        </ul>
        {sonuc && sonuc.length === 0 && (
          <p className="kart mt-4">Bu süzgeçlerle program yok. Süzgeçleri gevşetmeyi deneyin.</p>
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
