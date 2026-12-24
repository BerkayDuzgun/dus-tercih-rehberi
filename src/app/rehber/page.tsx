import Link from "next/link";
import { SayfaBandi } from "@/components/Kabuk";
import { REHBER } from "@/lib/rehber";
import { pageMeta } from "@/lib/site";

export const metadata = pageMeta(
  "DUS rehberi: puan, tercih ve takvim – Diş Uzman Yolu",
  "DUS'ta K ve T puanı, tercih sırası, ek tercih, özel koşullar, en küçük puan tablosu ve 2027 takvimi; ÖSYM kılavuzundan, madde numarasıyla.",
  "/rehber/",
);

export default function Sayfa() {
  return (
    <main>
      <SayfaBandi etiket="Rehber" baslik="DUS rehberi" aciklama="Her yazı ÖSYM kılavuzundaki ilgili maddeyi ve belgenin bağlantısını gösterir." />
      <ul className="mx-auto grid max-w-3xl gap-4 px-4 py-8">
        {REHBER.map((r) => (
          <li key={r.slug} className="kart">
            <h2 className="text-lg font-extrabold"><Link href={`/rehber/${r.slug}/`} className="hover:text-gul hover:underline">{r.baslik}</Link></h2>
            <p className="mt-1 text-soluk">{r.ozet}</p>
          </li>
        ))}
      </ul>
    </main>
  );
}
