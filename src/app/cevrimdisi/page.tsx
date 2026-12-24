import type { Metadata } from "next";
import Link from "next/link";
import { SayfaBandi } from "@/components/Kabuk";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: `Bağlantı yok – ${SITE.name}`,
  description: "İnternet bağlantısı yokken açılan sayfa.",
  robots: { index: false },
};

export default function Sayfa() {
  return (
    <main>
      <SayfaBandi etiket="Çevrimdışı" baslik="İnternet bağlantısı yok" />
      <div className="metin">
        <p>Bu sayfa şu anda açılamadı. Daha önce açtığınız sayfalar bağlantı olmadan da görüntülenebilir; bağlantı gelince sayfayı yenileyin.</p>
        <p><Link prefetch={false} href="/" className="dugme-sade !text-murekkep !no-underline">Ana sayfa</Link></p>
      </div>
    </main>
  );
}
