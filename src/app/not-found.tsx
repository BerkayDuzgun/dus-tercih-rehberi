import type { Metadata } from "next";
import Link from "next/link";
import { SayfaBandi } from "@/components/Kabuk";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: `Sayfa bulunamadı – ${SITE.name}`,
  description: "Aradığınız sayfa taşınmış ya da hiç var olmamış olabilir.",
  robots: { index: false },
};

export default function Bulunamadi() {
  return (
    <main>
      <SayfaBandi etiket="404" baslik="Bu sayfa bulunamadı" />
      <div className="metin">
        <p>Adres taşınmış ya da yanlış yazılmış olabilir.</p>
        <p className="mt-6 flex flex-wrap gap-2">
          <Link href="/" className="dugme-ana !text-white !no-underline">Ana sayfaya dön</Link>
          <Link href="/sss/" className="dugme-sade !text-murekkep !no-underline">Sık sorulan sorular</Link>
        </p>
      </div>
    </main>
  );
}
