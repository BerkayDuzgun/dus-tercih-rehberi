import { SayfaBandi } from "@/components/Kabuk";
import { Karsilastirma } from "@/components/Karsilastirma";
import { KIYAS_SINIRI } from "@/lib/dus";
import { pageMeta } from "@/lib/site";

export const metadata = pageMeta(
  "DUS programlarını karşılaştır – Diş Uzman Yolu",
  `En fazla ${KIYAS_SINIRI} DUS programının kontenjanını ve dört dönemlik en küçük puanlarını yan yana karşılaştırın.`,
  "/karsilastir/",
);

export default function Sayfa() {
  return (
    <main>
      <SayfaBandi etiket="Araç" baslik="Programları karşılaştır" aciklama={`En fazla ${KIYAS_SINIRI} program: kontenjan, puan türü ve dört dönemin en küçük puanları yan yana.`} />
      <div className="mx-auto max-w-5xl px-4 py-8"><Karsilastirma /></div>
    </main>
  );
}
