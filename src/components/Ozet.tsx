import { puanYaz } from "@/lib/dus";
import type { ozetSayilar } from "@/components/ProgramTablosu";

/** Dal/il sayfalarının üstündeki dört sayı */
export function Ozet({ o, il }: { o: ReturnType<typeof ozetSayilar>; il?: number }) {
  const kutu = (etiket: string, deger: React.ReactNode) => (
    <div className="kart p-4 md:p-5"><dt className="text-[14px] text-soluk">{etiket}</dt><dd className="sayi mt-1 text-xl font-bold">{deger}</dd></div>
  );
  return (
    <dl className="grid grid-cols-2 gap-3 md:grid-cols-4">
      {kutu("2026/2'de kadro açılan program", o.acik)}
      {kutu("2026/2 toplam kontenjan", o.kont)}
      {kutu("2026/2 en küçük puan aralığı (genel)", o.min == null ? "—" : `${puanYaz(o.min, 2)}–${puanYaz(o.max, 2)}`)}
      {il != null ? kutu("İl sayısı", il) : kutu("2026/2'de yerleşen olmayan", o.bos)}
    </dl>
  );
}
