import Link from "next/link";
import { DONEMLER, DONEM_AD } from "@/lib/dus";
import { belge, yayimTarihi, yayimYaz } from "@/lib/veri";

/** Veri tablolarının altındaki kaynak notu: hangi ÖSYM belgeleri, hangi yayım tarihiyle (bilinmiyorsa —). Sunucuda çizilir. */
export function KaynakNotu({ kontenjan = true }: { kontenjan?: boolean }) {
  const liste = (rol: "sonuc" | "kontenjan") =>
    DONEMLER.filter((d) => belge(d, rol)).map((d) => `${DONEM_AD[d]} (yayım tarihi: ${yayimYaz(yayimTarihi(d, rol))})`).join(", ");
  return (
    <p className="mt-3 mb-8 max-w-[75ch] text-[14px] text-soluk" data-testid="kaynak-notu">
      Kaynak belge: ÖSYM DUS en küçük ve en büyük puanlar, {liste("sonuc")}
      {kontenjan && <>; ÖSYM uzmanlık öğrencisi kontenjan tabloları, {liste("kontenjan")}</>}. Belgelerin bağlantıları{" "}
      <Link href="/hakkinda/" prefetch={false} className="font-semibold text-gul underline underline-offset-4">Hakkında</Link> sayfasında.
    </p>
  );
}
