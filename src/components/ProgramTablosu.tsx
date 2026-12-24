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
  const th = "px-3 py-2 text-left text-[14px] font-bold text-soluk";
  return (
    <div tabIndex={0} role="region" aria-label={`${baslik} tablosu (yana kaydırılabilir)`} className="overflow-x-auto rounded-2xl border border-cizgi bg-yuzey">
      <table className="w-full min-w-[600px] text-[15px]">
        <caption className="sr-only">{baslik}</caption>
        <thead className="border-b border-cizgi bg-marka-acik/50">
          <tr>
            <th scope="col" className={th}>Program</th>
            <th scope="col" className={th}>{sutun === "il" ? "İl" : "Dal"}</th>
            <th scope="col" className={th}>Kontenjan</th>
            <th scope="col" className={th}>En küçük puan</th>
          </tr>
        </thead>
        <tbody>
          {sirali.map((p) => {
            const r = sonSonuc(p), k = sonTablo(p);
            const ek = [p.tur !== "uni" ? TUR_AD[p.tur] : "", p.yabanci ? "Yabancı uyruklu" : ""].filter(Boolean).join(" · ");
            return (
              <tr key={p.slug} className="border-b border-cizgi align-top last:border-0">
                <td className="px-3 py-2.5">
                  <Link href={`/program/${p.slug}/`} className="font-semibold text-gul underline decoration-cizgi-koyu underline-offset-4 hover:decoration-gul">{p.kurum}</Link>
                  {ek && <span className="block text-[14px] text-soluk">{ek}</span>}
                </td>
                <td className="px-3 py-2.5">{sutun === "il" ? p.il : dalBul(p.dal)!.ad}</td>
                <td className="sayi px-3 py-2.5">{kontenjanSayi(p, k) ?? "—"} <span className="text-[13px] text-soluk">{DONEM_AD[k.donem]}</span></td>
                <td className="sayi px-3 py-2.5">
                  {r ? (r.enKucuk == null ? <span className="text-soluk">yerleşen yok</span> : <b>{puanYaz(r.enKucuk)}</b>) : "—"}
                  {r && <span className="ml-1 text-[13px] text-soluk">{DONEM_AD[r.donem]}{r.birlikte ? " ★" : ""}</span>}
                </td>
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
  const puanlar = programlar.map((p) => p.sonuclar["2026-2"]?.enKucuk).filter((x): x is number => x != null);
  const bos = programlar.filter((p) => p.sonuclar["2026-2"] && p.sonuclar["2026-2"].enKucuk == null).length;
  return { acik: son.length, kont, min: puanlar.length ? Math.min(...puanlar) : null, max: puanlar.length ? Math.max(...puanlar) : null, bos };
}
