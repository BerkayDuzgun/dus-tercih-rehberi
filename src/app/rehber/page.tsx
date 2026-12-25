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
      <SayfaBandi genislik="max-w-3xl" etiket="Rehber" baslik="DUS rehberi" aciklama="Her yazı ÖSYM kılavuzundaki ilgili maddeyi ve belgenin bağlantısını gösterir." />
      <ul className="mx-auto grid max-w-3xl gap-4 px-4 py-8">
        {REHBER.map((r) => (
          <li key={r.slug}>
            {/* Bütün kart dokunulabilir: yalnız başlık satırı küçük bir hedef olurdu */}
            <Link href={`/rehber/${r.slug}/`} className="kart group block hover:border-gul">
              <h2 className="text-lg font-extrabold group-hover:text-gul group-hover:underline">{r.baslik}</h2>
              <p className="mt-1 text-soluk">{r.ozet}</p>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
