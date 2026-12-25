import Link from "next/link";
import { JsGerekli } from "@/components/JsGerekli";
import { SayfaBandi } from "@/components/Kabuk";
import { TercihListesi } from "@/components/TercihListesi";
import { BARAJ, TERCIH_SINIRI } from "@/lib/dus";
import { pageMeta } from "@/lib/site";
import { VERI_TARIHI } from "@/lib/veri";

export const metadata = pageMeta(
  "DUS tercih listem – Diş Uzman Yolu",
  `En fazla ${TERCIH_SINIRI} programlık DUS tercih listenizi sıralayın, puanınızla karşılaştırın, yazdırın, bağlantıyla paylaşın. Liste yalnız tarayıcınızda kalır.`,
  "/tercihlerim/",
);

export default function Sayfa() {
  return (
    <main>
      <SayfaBandi genislik="max-w-3xl" yazdirmadaGizle etiket="Taslak" baslik="Tercih listem"
        aciklama={<>En fazla {TERCIH_SINIRI} program. Sırayı en çok istediğinizden başlayarak kurun: yeterli puan alındığında tercih sırası önem kazanır (kılavuz md. 5.7).</>} />
      <div className="mx-auto max-w-3xl px-4 py-8">
        <JsGerekli arac="Tercih listesi" />
        <TercihListesi veriTarihi={VERI_TARIHI} />
        <div className="mt-10 border-t border-cizgi pt-6 text-[15px] text-soluk">
          <p>
            Bu liste yalnız bir taslaktır ve bu tarayıcıda saklanır. Tercihler ÖSYM&apos;nin sisteminden, tercih süresi içinde yapılır.
            Puanı {BARAJ}&apos;in altında olan adaylar yerleştirmeye alınmaz. Kurallar için{" "}
            <Link href="/rehber/tercih-kurallari/" className="font-semibold text-gul underline underline-offset-4">tercih kuralları</Link> yazısına bakın.
          </p>
        </div>
      </div>
    </main>
  );
}
