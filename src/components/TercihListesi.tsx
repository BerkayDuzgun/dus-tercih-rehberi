"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ArrowDown, ArrowUp, Link2, Printer, Share2, Trash2, TriangleAlert } from "lucide-react";
import { puanFor, YonRozeti } from "@/components/ProgramKarti";
import { BrandLogo } from "@/components/BrandLogo";
import { DONEMLER, DONEM_AD, TERCIH_SINIRI, TUR_AD, dalBul, puanTuruDal, puanYaz, type ProgramOzet } from "@/lib/dus";
import { adreslereCevir, paylasimOku, paylasimSorgusu, type Gelen } from "@/lib/paylasim";
import { SITE } from "@/lib/site";
import { useProgramlar } from "@/lib/istemciVeri";
import { puanSayi, useListe, usePuan, yaz } from "@/lib/store";
import { KESIN_DEGIL, uyarilar } from "@/lib/uyari";

/** Paylaşım bağlantısı: kısa kodlar adreste (src/lib/paylasim.ts); sunucuya bir şey gönderilmez */
const paylasimAdresi = (l: string[]) => `${location.origin}${SITE.base}/tercihlerim/${paylasimSorgusu(l)}`;

/** Paylaşılan görünüm dizinlenmesin: statik sayfa sorguya göre değişemediği için noindex tarayıcıda eklenir */
function noindexKoy() {
  let m = document.querySelector<HTMLMetaElement>('meta[name="robots"]');
  const eski = m?.content ?? null;
  if (!m) { m = document.createElement("meta"); m.name = "robots"; document.head.appendChild(m); }
  m.content = "noindex, follow";
  const el = m;
  return () => { if (eski == null) el.remove(); else el.content = eski; };
}

function Satir({ p, i, n, puan, komsu }: { p: ProgramOzet; i: number; n: number; puan: { K: string; T: string }; komsu: (string | undefined)[] }) {
  const liste = useListe();
  /** Görünen komşuyla yer değiştirir (listede verimizde olmayan adres varsa sıra yine doğru kalır) */
  const tasi = (yon: -1 | 1) => {
    const diger = komsu[yon === -1 ? 0 : 1];
    if (!diger) return;
    const l = [...liste];
    const a = l.indexOf(p.s), b = l.indexOf(diger);
    [l[a], l[b]] = [l[b]!, l[a]!];
    yaz("liste", l);
    // Odak taşınan satırla gitsin; uca vardıysa öbür düğmeye
    requestAnimationFrame(() => {
      const hedef = document.getElementById(`tasi-${yon === -1 ? "y" : "a"}-${p.s}`) as HTMLButtonElement | null;
      (hedef && !hedef.disabled ? hedef : document.getElementById(`tasi-${yon === -1 ? "a" : "y"}-${p.s}`))?.focus();
    });
  };
  const dal = dalBul(p.d)!;
  return (
    <li className="kart relative flex break-inside-avoid gap-3 overflow-hidden py-4 pl-6 md:py-4 md:pl-7">
      <span aria-hidden="true" className="absolute inset-y-0 left-0 w-1.5" style={{ background: dal.renk }} />
      <span className="sayi mt-0.5 w-7 shrink-0 text-lg font-bold text-gul">{i + 1}.</span>
      <div className="min-w-0 flex-1">
        <p className="text-[14px] font-bold text-soluk">{dal.ad} · {p.il}{p.t !== "uni" ? ` · ${TUR_AD[p.t]}` : ""}{p.y ? " · Yabancı uyruklu" : ""}</p>
        <Link prefetch={false} href={`/program/${p.s}/`} className="font-extrabold underline-offset-4 hover:text-gul hover:underline">{p.u}</Link>
        <p className="mt-1 text-[15px]">
          En küçük {puanTuruDal(p.d)} puanı {p.r ? `(${DONEM_AD[p.r.d]})` : ""}: <b className="sayi">{p.r ? (p.r.e == null ? "yerleşen yok" : puanYaz(p.r.e)) : "—"}</b>
          <span className="text-soluk"> · Kontenjan ({DONEM_AD[p.kd]}): <span className="sayi">{p.k ?? "—"}</span></span>
        </p>
        <div className="mt-1.5">
          {p.r?.e != null && puanFor(p, puan) == null
            ? <p className="text-[14px] text-soluk">Karşılaştırma için {puanTuruDal(p.d)} puanınızı girin.</p>
            : <YonRozeti puan={puanFor(p, puan)} taban={p.r?.e ?? null} />}
        </div>
      </div>
      <div className="yazdirma flex shrink-0 flex-col gap-1 sm:flex-row sm:items-start">
        <button type="button" id={`tasi-y-${p.s}`} onClick={() => tasi(-1)} disabled={i === 0} className="dugme px-0" aria-label={`${i + 1}. tercihi yukarı taşı`}><ArrowUp size={20} aria-hidden="true" /></button>
        <button type="button" id={`tasi-a-${p.s}`} onClick={() => tasi(1)} disabled={i === n - 1} className="dugme px-0" aria-label={`${i + 1}. tercihi aşağı taşı`}><ArrowDown size={20} aria-hidden="true" /></button>
        <button type="button" onClick={() => yaz("liste", liste.filter((x) => x !== p.s))} className="dugme px-0 text-gul" aria-label={`${i + 1}. tercihi listeden çıkar`}><Trash2 size={20} aria-hidden="true" /></button>
      </div>
    </li>
  );
}

/** Kurallara dayalı uyarılar (src/lib/uyari.ts): kaynak madde ve "kesin değil" notuyla */
function Uyarilar({ programlar, puan, tum }: { programlar: ProgramOzet[]; puan: { K: string; T: string }; tum: ProgramOzet[] }) {
  const u = useMemo(() => uyarilar(programlar, { K: puanSayi(puan.K), T: puanSayi(puan.T) }, tum), [programlar, puan, tum]);
  const puanYok = puanSayi(puan.K) == null && puanSayi(puan.T) == null;
  if (!u.length && !puanYok) return null;
  return (
    <section aria-labelledby="uyari-baslik" className="kart mb-5 border-l-4 border-l-[#b45309]" data-testid="uyarilar">
      <h2 id="uyari-baslik" className="flex items-center gap-2 text-lg font-extrabold"><TriangleAlert size={20} aria-hidden="true" className="text-[#b45309]" /> Listenizle ilgili uyarılar{u.length ? ` (${u.length})` : ""}</h2>
      {puanYok && <p className="mt-2 text-[15px]">Puanınızı girmediniz; tabanla karşılaştırma ve sıra uyarıları için <Link href="/" className="font-semibold text-gul underline underline-offset-4">ana sayfada puanınızı yazın</Link>.</p>}
      {u.length > 0 && (
        <ul className="mt-3 space-y-3">
          {u.map((x, i) => (
            <li key={i} data-uyari={x.tur} className="text-[15px]">
              <p className="font-bold">{x.baslik}</p>
              <p className="mt-0.5">{x.metin}</p>
              <p className="mt-0.5 text-[14px] text-soluk">Kaynak: {x.kaynak}</p>
            </li>
          ))}
        </ul>
      )}
      <p className="mt-3 border-t border-cizgi pt-2 text-[14px] text-soluk">
        {KESIN_DEGIL}{" "}
        {!puanYok && <>Puanınızı <Link href="/" className="inline-flex min-h-11 items-center font-semibold text-gul underline underline-offset-4">ana sayfada değiştirebilirsiniz</Link>.</>}
      </p>
    </section>
  );
}

function GelenListe({ harita, mevcut }: { harita: Map<string, ProgramOzet> | null; mevcut: string[] }) {
  const [gelen, setGelen] = useState<Gelen | null>(null);
  const [mesaj, setMesaj] = useState("");
  useEffect(() => setGelen(paylasimOku(location.search)), []);
  const acik = gelen != null;
  useEffect(() => (acik ? noindexKoy() : undefined), [acik]);
  if (mesaj) return <p role="status" className="kart mb-6">{mesaj}</p>;
  if (!gelen) return null;
  // Kısa kodlar ancak program listesi gelince adrese çevrilebilir
  if (!harita) return <p aria-live="polite" className="kart mb-6">Paylaşılan liste okunuyor…</p>;
  const bilinen = adreslereCevir(gelen, harita.keys());
  const kapat = (m: string) => { history.replaceState(history.state, "", location.pathname); setGelen(null); setMesaj(m); };
  const al = () => {
    if (mevcut.length && !window.confirm(`Bu cihazdaki ${mevcut.length} programlık listeniz, paylaşılan listeyle değiştirilsin mi?`)) return;
    yaz("liste", bilinen);
    kapat(`Paylaşılan liste kaydedildi (${bilinen.length} program).`);
  };
  return (
    <section aria-labelledby="gelen-baslik" className="kart mb-6 border-l-4 border-l-ardic" data-testid="gelen-liste">
      <h2 id="gelen-baslik" className="text-lg font-extrabold">Size bir tercih listesi paylaşıldı ({bilinen.length} program)</h2>
      {(gelen.fazla > 0 || gelen.bozuk > 0 || bilinen.length < gelen.degerler.length) && (
        <p className="mt-1 text-[15px] text-soluk">Bağlantıdaki bazı adresler okunamadı ya da artık verimizde yok; onlar atlandı.</p>
      )}
      <ol className="mt-3 list-decimal space-y-1 pl-6 text-[15px]">
        {bilinen.map((s) => { const p = harita.get(s); return <li key={s}>{p ? <Link href={`/program/${s}/`} className="font-semibold text-gul underline underline-offset-4">{p.u}, {dalBul(p.d)!.ad}</Link> : s}</li>; })}
      </ol>
      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" onClick={al} disabled={!bilinen.length} className="dugme-ana">Listem olarak kaydet</button>
        <button type="button" onClick={() => kapat("")} className="dugme-sade">Kapat</button>
      </div>
    </section>
  );
}

/** Yalnız kâğıtta: site adı, tarih, puan, kaynak ve "kesin değil" notu (başlık ve menü yazdırılmaz) */
function YazdirmaBasi({ puan, veriTarihi }: { puan: { K: string; T: string }; veriTarihi: string }) {
  const [bugun, setBugun] = useState("");
  useEffect(() => setBugun(new Date().toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Istanbul" })), []);
  const puanlar = ([["K", puan.K], ["T", puan.T]] as const).filter(([, x]) => puanSayi(x) != null);
  const tarih = new Date(`${veriTarihi}T12:00:00Z`).toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Istanbul" });
  return (
    <div className="yalniz-yazdir mb-4 text-[10pt]" data-testid="yazdir-bas">
      <div className="flex items-end justify-between gap-4 border-b border-black pb-2">
        <BrandLogo surum="tam" zemin="acik" className="h-8 w-auto" />
        <p>{SITE.url.replace(/^https?:\/\//, "")} · {bugun}</p>
      </div>
      <p className="mt-3 text-[14pt] font-bold">DUS tercih listesi (taslak)</p>
      <p className="mt-1">Aday: ______________________________{puanlar.length > 0 && <> · {puanlar.map(([t, x]) => `${t} puanı ${puanYaz(puanSayi(x))}`).join(" · ")}</>}</p>
      <p className="mt-1">Kaynak: ÖSYM DUS kontenjan tabloları ile en küçük ve en büyük puanlar ({DONEM_AD[DONEMLER.at(-1)!]}–{DONEM_AD[DONEMLER[0]]}); veri tarihi {tarih}.</p>
      <p className="mt-1">{KESIN_DEGIL} Tercih ÖSYM&apos;nin sisteminden, tercih süresi içinde yapılır.</p>
    </div>
  );
}

export function TercihListesi({ veriTarihi }: { veriTarihi: string }) {
  const liste = useListe();
  const [paylasim, setPaylasim] = useState(false);
  useEffect(() => setPaylasim(paylasimOku(location.search) != null), []);
  const veri = useProgramlar(liste.length > 0 || paylasim);
  const puan = usePuan();
  const [kopya, setKopya] = useState("");
  const harita = useMemo(() => (Array.isArray(veri) ? new Map(veri.map((p) => [p.s, p])) : null), [veri]);
  const programlar = useMemo(() => (harita ? liste.map((s) => harita.get(s)).filter((x): x is ProgramOzet => !!x) : []), [harita, liste]);
  const kayip = harita ? liste.length - programlar.length : 0;
  const paylas = async () => {
    const url = paylasimAdresi(programlar.map((p) => p.s));
    if (navigator.share) {
      try { await navigator.share({ title: "DUS tercih listem", url }); setKopya(`Paylaşıldı. Bağlantı: ${url}`); return; } catch { /* vazgeçildi: kopyalamaya geç */ }
    }
    try { await navigator.clipboard.writeText(url); setKopya(`Bağlantı kopyalandı: ${url}`); } catch { setKopya(`Bağlantıyı kopyalayın: ${url}`); }
  };
  return (
    <div>
      <GelenListe harita={harita} mevcut={liste} />
      {veri === "hata" && <p className="kart">Program listesi yüklenemedi. Bağlantınızı denetleyip sayfayı yenileyin.</p>}
      {veri === null && liste.length > 0 && <p aria-live="polite">Listeniz yükleniyor…</p>}
      {harita && kayip > 0 && (
        <p className="kart mb-4" role="status">
          Listenizdeki {kayip} program artık verimizde yok.{" "}
          <button type="button" className="font-semibold text-gul underline underline-offset-4" onClick={() => yaz("liste", liste.filter((s) => harita.has(s)))}>Listeden temizle</button>
        </p>
      )}
      {liste.length === 0 ? (
        <div className="kart text-center">
          <p className="text-lg font-bold">Listeniz boş.</p>
          <p className="mt-1 text-soluk">Ana sayfada programları arayıp “Listeye ekle” ile en fazla {TERCIH_SINIRI} program ekleyebilirsiniz.</p>
          <Link href="/" className="dugme-ana mt-4">Program ara</Link>
        </div>
      ) : (
        <>
          {harita && Array.isArray(veri) && <Uyarilar programlar={programlar} puan={puan} tum={veri} />}
          <YazdirmaBasi puan={puan} veriTarihi={veriTarihi} />
          <p className="mb-3 font-semibold" data-testid="liste-sayisi"><span className="sayi">{liste.length}</span> / {TERCIH_SINIRI} tercih</p>
          <ol className="space-y-3" data-testid="tercih-ol">
            {programlar.map((p, i) => <Satir key={p.s} p={p} i={i} n={programlar.length} puan={puan} komsu={[programlar[i - 1]?.s, programlar[i + 1]?.s]} />)}
          </ol>
          <div className="yazdirma mt-6 flex flex-wrap gap-2">
            <button type="button" onClick={paylas} className="dugme-ana"><Share2 size={18} aria-hidden="true" /> Listeyi paylaş</button>
            <button type="button" onClick={() => window.print()} className="dugme-sade"><Printer size={18} aria-hidden="true" /> Yazdır</button>
            <button type="button" onClick={() => { if (window.confirm("Bütün liste silinsin mi?")) yaz("liste", []); }} className="dugme-sade text-gul">
              <Trash2 size={18} aria-hidden="true" /> Listeyi temizle
            </button>
          </div>
          {kopya && <p role="status" className="mt-3 flex items-start gap-2 text-[15px] break-all"><Link2 size={18} aria-hidden="true" className="mt-1 shrink-0" />{kopya}</p>}
        </>
      )}
    </div>
  );
}
