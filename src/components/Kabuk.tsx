"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { BrandLogo } from "@/components/BrandLogo";
import { CerezBandi } from "@/components/CerezBandi";
import { BookOpen, GitCompareArrows, ListOrdered, Search } from "lucide-react";
import { Duyuru } from "@/components/Duyuru";
import { REKLAM_ACIK } from "@/lib/site";
import { useKiyas, useListe, yaz } from "@/lib/store";

/** Sondaki eğik çizgiyi atar ("/sss/" → "/sss", "/" → "/") */
const yol = (p: string | null) => (p && p !== "/" ? p.replace(/\/+$/, "") || "/" : "/");

const YASAL = [
  { href: "/hakkinda/", ad: "Hakkında" },
  { href: "/sss/", ad: "Sık sorulan sorular" },
  { href: "/iletisim/", ad: "İletişim" },
  { href: "/gizlilik-politikasi/", ad: "Gizlilik politikası" },
  { href: "/cerez-politikasi/", ad: "Çerez politikası" },
  { href: "/kullanim-kosullari/", ad: "Kullanım koşulları" },
];

/** Kardeş siteler: yalnız yayındaki sabit https alan adları */
const KARDES: [string, string, string][] = [
  ["Üniversite Yolu", "https://universiteyolu.com", "YKS"],
  ["Kadro Yolu", "https://kadroyolu.com.tr", "KPSS"],
  ["Lise Yolu", "https://liseyolu.com.tr", "LGS"],
];

/**
 * Sayfa başlık alanı: açık gül zemin, bordo küçük etiket, mürekkep rengi h1 (sayfanın tek h1'i).
 * Kâğıtta zemin basılmaz.
 */
/** genislik: sayfanın içerik genişliği; başlığın sol kenarı içerikle aynı hizada olsun. yazdirmadaGizle: kâğıtta yer kaplamasın (liste sayfası) */
export function SayfaBandi({ etiket, baslik, aciklama, children, genislik = "max-w-2xl", yazdirmadaGizle = false }: {
  etiket?: string; baslik: string; aciklama?: ReactNode; children?: ReactNode;
  genislik?: "max-w-2xl" | "max-w-3xl" | "max-w-4xl" | "max-w-5xl"; yazdirmadaGizle?: boolean;
}) {
  return (
    <div className={`border-b border-cizgi bg-marka-acik print:bg-transparent ${yazdirmadaGizle ? "yazdirma" : ""}`}>
      <div className={`mx-auto ${genislik} px-4 pt-8 pb-8 md:pt-12 md:pb-10`}>
        {etiket && <p className="text-[13px] font-bold tracking-wide text-gul uppercase">{etiket}</p>}
        <h1 className="mt-1.5 text-3xl font-extrabold break-words md:text-[2.5rem]">{baslik}</h1>
        {aciklama && <p className="mt-3 max-w-xl text-lg text-soluk">{aciklama}</p>}
        {children}
      </div>
    </div>
  );
}

/** Üst menü (masaüstü) ve alt menü (telefon): araçlar önde; SSS yalnız üst menüde */
const ARACLAR = [
  { href: "/", ad: "Ara", Ikon: Search },
  { href: "/tercihlerim/", ad: "Tercihlerim", Ikon: ListOrdered },
  { href: "/karsilastir/", ad: "Karşılaştır", Ikon: GitCompareArrows },
  { href: "/rehber/", ad: "Rehber", Ikon: BookOpen },
];
const UST = [...ARACLAR, { href: "/sss/", ad: "SSS", Ikon: null }];

/** Site kabuğu: açık üst çubuk, alt bilgi ve çerez bandı. Sayfalar kendi <main>'ini verir. */
export function Kabuk({ children }: { children: ReactNode }) {
  const p = yol(usePathname());
  const etkin = (href: string) => (yol(href) === p ? ("page" as const) : undefined);
  // Alt sayfalarda da bölümü işaretle (/rehber/… → Rehber)
  const bolum = (href: string) => (href !== "/" && p.startsWith(yol(href)) ? true : undefined);
  const sayac: Record<string, number> = { "/tercihlerim/": useListe().length, "/karsilastir/": useKiyas().length };

  return (
    <div className="flex min-h-dvh flex-col">
      <a href="#icerik" className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:rounded-xl focus:border focus:border-gul focus:bg-yuzey focus:p-3 focus:text-murekkep">
        İçeriğe geç
      </a>

      <header className="yazdirma border-b border-cizgi bg-yuzey/95 pt-[env(safe-area-inset-top)]">
        <div className="mx-auto flex min-h-14 max-w-6xl flex-wrap items-center justify-between gap-x-4 px-4 md:min-h-16">
          <Link href="/" aria-label="Diş Uzman Yolu, ana sayfa" className="-ml-1 flex min-h-11 min-w-0 items-center rounded-xl px-1">
            <span className="dark:hidden"><BrandLogo zemin="acik" dekoratif /></span>
            <span className="hidden dark:inline"><BrandLogo zemin="koyu" dekoratif /></span>
          </Link>
          <nav aria-label="Ana menü" className="hidden md:block">
            <ul className="flex items-center gap-1">
              {UST.map((m) => (
                <li key={m.href}>
                  <Link href={m.href} aria-current={etkin(m.href)} data-bolum={bolum(m.href)}
                    className="inline-flex min-h-11 items-center rounded-full px-4 text-[15px] font-semibold text-soluk transition-colors duration-200 hover:bg-marka-acik hover:text-murekkep aria-[current=page]:bg-marka-acik aria-[current=page]:text-gul data-bolum:text-gul">
                    {m.ad}{sayac[m.href] ? <span className="sayi ml-1.5 rounded-full bg-marka px-1.5 text-[12px] text-white">{sayac[m.href]}</span> : null}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </header>

      <div id="icerik" className="flex-1">{children}</div>

      <nav aria-label="Araçlar" className="yazdirma fixed inset-x-0 bottom-0 z-30 border-t border-cizgi bg-yuzey/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden">
        <ul className="grid grid-cols-4">
          {ARACLAR.map(({ href, ad, Ikon }) => (
            <li key={href}>
              <Link href={href} aria-current={etkin(href)} data-bolum={bolum(href)}
                className="flex min-h-14 flex-col items-center justify-center gap-0.5 text-[13px] font-bold text-soluk aria-[current=page]:text-gul data-bolum:text-gul">
                <span className="relative">
                  <Ikon size={22} aria-hidden="true" />
                  {sayac[href] ? <span className="sayi absolute -top-1.5 -right-3 min-w-5 rounded-full bg-marka px-1 text-center text-[11px] leading-5 text-white">{sayac[href]}<span className="sr-only"> program</span></span> : null}
                </span>
                {ad}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <footer className="yazdirma mt-16 border-t border-cizgi bg-yuzey pb-[calc(3.5rem+env(safe-area-inset-bottom))] md:pb-0">
        <div className="mx-auto max-w-6xl px-4 pt-8 pb-10 text-[15px] text-soluk">
          <p className="flex items-center gap-3 text-murekkep">
            <span className="shrink-0 dark:hidden"><BrandLogo surum="amblem" zemin="acik" dekoratif className="size-7" /></span>
            <span className="hidden shrink-0 dark:inline"><BrandLogo surum="amblem" zemin="koyu" dekoratif className="size-7" /></span>
            <span><b className="font-extrabold">Diş Uzman Yolu</b> · ÖSYM verisiyle bağımsız DUS tercih rehberi</span>
          </p>
          <nav aria-label="Alt bilgi bağlantıları" className="mt-4 border-t border-cizgi pt-2">
            <ul className="-ml-2 flex flex-wrap">
              {YASAL.map((y) => (
                <li key={y.href}>
                  <Link href={y.href} aria-current={etkin(y.href)}
                    className="inline-flex min-h-11 items-center px-2 text-murekkep underline-offset-4 hover:underline aria-[current=page]:font-bold aria-[current=page]:text-gul">{y.ad}</Link>
                </li>
              ))}
              {REKLAM_ACIK && <li>
                <button type="button" onClick={() => yaz("cerez", "bekliyor")}
                  className="inline-flex min-h-11 items-center px-2 text-murekkep underline-offset-4 hover:underline">
                  Çerez tercihini değiştir
                </button>
              </li>}
            </ul>
          </nav>
          <nav aria-labelledby="kardes-baslik" className="mt-2" data-testid="kardes">
            <p id="kardes-baslik" className="pt-2">Diğer rehberler</p>
            <ul className="-ml-2 flex flex-wrap">
              {KARDES.map(([ad, url, not]) => (
                <li key={url}>
                  <a href={url} className="inline-flex min-h-11 items-center px-2 text-murekkep underline-offset-4 hover:underline">
                    {ad}<span className="ml-1 text-soluk">· {not}</span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <p className="mt-3 max-w-2xl">
            Bu site ÖSYM ile resmî bağı olmayan bağımsız bir rehberdir. Başvuru, tercih ve yerleştirme için ÖSYM&apos;nin yayımladığı kılavuz ve duyurular esastır.
          </p>
        </div>
      </footer>

      <Duyuru />
      <CerezBandi />
    </div>
  );
}
