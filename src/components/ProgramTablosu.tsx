import Link from "next/link";
import { DONEM_AD, TUR_AD, dalBul, puanYaz } from "@/lib/dus";
import { kontenjanSayi, sonSonuc, sonTablo, type Program } from "@/lib/veri";

/** Dal ve il sayfalarındaki program tablosu (sunucuda çizilir). Sıra: en küçük puan yüksekten; puanı olmayanlar sonda. */
export function ProgramTablosu({ programlar, sutun, baslik }: { programlar: Program[]; sutun: "il" | "dal"; baslik: string }) {
  const sirali = [...programlar].sort((a, b) => {
    const x = sonSonuc(a)?.enKucuk ?? null, y = sonSonuc(b)?.enKucuk ?? null;
    if (x == null || y == null) return x == null ? (y == null ? a.kurum.localeCompare(b.kurum, "tr") : 1) : -1;
    return y - x;
  });
  return (
    <div tabIndex={0} role="region" aria-label={`${baslik} tablosu`} className="overflow-x-auto rounded-2xl border border-cizgi bg-yuzey">
      <table className="tablo">
        <caption className="sr-only">{baslik}</caption>
        <thead>
          <tr><th scope="col">Program</th><th scope="col">{sutun === "il" ? "İl" : "Dal"}</th><th scope="col">Kontenjan</th><th scope="col">En küçük puan</th></tr>
        </thead>
        <tbody>
          {sirali.map((p) => {
            const r = sonSonuc(p), k = sonTablo(p);
            const ek = [p.tur !== "uni" ? TUR_AD[p.tur] : "", p.yabanci ? "Yabancı uyruklu" : ""].filter(Boolean).join(" · ");
            return (
              <tr key={p.slug}>
                <td><Link href={`/program/${p.slug}/`} prefetch={false}>{p.kurum}</Link>{ek && <small className="ek">{ek}</small>}</td>
                <td data-label={sutun === "il" ? "İl" : "Dal"}>{sutun === "il" ? p.il : dalBul(p.dal)!.ad}</td>
                <td data-label="Kontenjan" className="sayi">{kontenjanSayi(p, k) ?? "—"}<small>{DONEM_AD[k.donem]}</small></td>
                <td data-label="En küçük puan" className="sayi">{r ? (r.enKucuk == null ? "yerleşen yok" : <b>{puanYaz(r.enKucuk)}</b>) : "—"}{r && <small>{DONEM_AD[r.donem]}{r.birlikte ? " ★" : ""}</small>}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

/** Özet sayılar: son kontenjan tablosundaki program ve kontenjan toplamı, son sonuçtaki en küçük puan aralığı */
export function ozetSayilar(programlar: Program[]) {
  const son = programlar.filter((p) => p.kontenjanlar["2026-2"]);
  const kont = son.reduce((t, p) => t + (kontenjanSayi(p, p.kontenjanlar["2026-2"]!) ?? 0), 0);
  // Aralık yalnız genel kontenjanlardan: bakanlık ve yabancı uyruklu kontenjanların puanları başka aday kümesine aittir
  const puanlar = programlar.filter((p) => p.tur === "uni" && !p.yabanci).map((p) => p.sonuclar["2026-2"]?.enKucuk).filter((x): x is number => x != null);
  const bos = programlar.filter((p) => p.sonuclar["2026-2"] && p.sonuclar["2026-2"].enKucuk == null).length;
  return { acik: son.length, kont, min: puanlar.length ? Math.min(...puanlar) : null, max: puanlar.length ? Math.max(...puanlar) : null, bos };
}
