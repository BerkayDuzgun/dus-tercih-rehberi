import Link from "next/link";
import { BadgeCheck, FileText, ShieldCheck } from "lucide-react";
import { Amblem } from "@/components/BrandLogo";
import { pageMeta } from "@/lib/site";

export const metadata = pageMeta(
  "Diş Uzman Yolu – DUS kadro ve tercih rehberi",
  "Diş Hekimliğinde Uzmanlık Eğitimi Giriş Sınavı (DUS) için ÖSYM'nin resmî belgelerine dayanan bağımsız kadro ve tercih rehberi. Veriler doğrulama aşamasındadır.",
  "/",
);

const ILKELER = [
  { Ikon: FileText, baslik: "Yalnız resmî belge", metin: "Kadro, kontenjan ve puan bilgileri yalnızca ÖSYM'nin yayımladığı kılavuz ve sonuç belgelerinden alınır. Bilinmeyen değer tahmin edilmez, “—” olarak gösterilir." },
  { Ikon: BadgeCheck, baslik: "İki kez okunur", metin: "Her belge bir ayrıştırıcıyla okunur, ardından birbirinden bağımsız ikinci bir okumayla karşılaştırılır. Fark kalmadan veri yayımlanmaz." },
  { Ikon: ShieldCheck, baslik: "Bilgileriniz sizde", metin: "Üyelik yok. Tercih taslağınız ve puanınız yalnızca kendi tarayıcınızda saklanır, sunucuya gönderilmez." },
];

export default function Sayfa() {
  return (
    <main>
      <div className="border-b border-cizgi bg-marka-acik">
        <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 pt-10 pb-12 md:grid-cols-[1fr_auto] md:pt-16 md:pb-16">
          <div className="max-w-2xl">
            <p className="text-[13px] font-bold tracking-wide text-gul uppercase">DUS tercih rehberi</p>
            <h1 className="mt-2 text-[2rem] leading-tight font-extrabold md:text-5xl">Uzmanlık tercihinizi resmî verilerle planlayın</h1>
            <p className="mt-4 text-lg text-soluk">
              Diş Uzman Yolu, Diş Hekimliğinde Uzmanlık Eğitimi Giriş Sınavı (DUS) için hazırlanan bağımsız bir rehberdir.
              Kadroları uzmanlık dalına ve kuruma göre aramayı, geçmiş taban puanlarını görmeyi ve tercih listenizi taslak olarak hazırlamayı amaçlar.
            </p>
            <p className="mt-6 inline-flex items-center gap-2 rounded-full border border-cizgi-koyu bg-yuzey px-4 py-2 text-[15px] font-semibold" data-testid="durum">
              <span aria-hidden="true" className="size-2.5 shrink-0 rounded-full bg-ardic" />
              Veriler hazırlanıyor: araçlar, ÖSYM belgeleri doğrulandıktan sonra açılacak.
            </p>
          </div>
          <div aria-hidden="true" className="hidden size-44 items-center justify-center rounded-[2.5rem] bg-marka shadow-yumusak md:flex">
            <Amblem zemin="koyu" className="size-28" />
          </div>
        </div>
      </div>

      <section aria-labelledby="ilke-baslik" className="mx-auto max-w-6xl px-4 py-12">
        <h2 id="ilke-baslik" className="text-2xl font-extrabold">Bu rehber nasıl hazırlanıyor?</h2>
        <ul className="mt-6 grid gap-4 md:grid-cols-3">
          {ILKELER.map(({ Ikon, baslik, metin }) => (
            <li key={baslik} className="kart">
              <span className="inline-flex size-11 items-center justify-center rounded-full bg-ardic-acik text-ardic"><Ikon size={22} aria-hidden="true" /></span>
              <h3 className="mt-4 text-lg font-bold">{baslik}</h3>
              <p className="mt-1 text-soluk">{metin}</p>
            </li>
          ))}
        </ul>
        <p className="mt-8 text-[17px]">
          Ayrıntılar için <Link href="/hakkinda/" className="font-semibold text-gul underline decoration-cizgi-koyu underline-offset-4 hover:decoration-gul">Hakkında</Link> ve{" "}
          <Link href="/sss/" className="font-semibold text-gul underline decoration-cizgi-koyu underline-offset-4 hover:decoration-gul">sık sorulan sorular</Link> sayfalarına bakabilirsiniz.
        </p>
      </section>
    </main>
  );
}
