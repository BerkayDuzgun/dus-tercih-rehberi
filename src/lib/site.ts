import type { Metadata } from "next";

export const SITE = {
  name: "Diş Uzman Yolu",
  url: (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, ""),
  base: process.env.NEXT_PUBLIC_BASE_PATH || "",
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL || "",
};

/** false iken bütün site noindex olur (veri doğrulanmadan yayına çıkmasın diye). Faz 1 doğrulaması geçti; Faz 2'de açıldı. */
export const VERI_HAZIR = true;

/** Reklam yerleri. Kimlikler yalnızca ortam değişkeninden gelir; koda yazılmaz.
 *  NEXT_PUBLIC_* adları Next derlemede yerine koyabilsin diye tek tek, açıkça yazılır. */
export type ReklamYeri = "liste" | "sonuc" | "yan" | "icerik";
const GENEL_SLOT = process.env.NEXT_PUBLIC_ADSENSE_SLOT || "";
export const REKLAM = {
  istemci: process.env.NEXT_PUBLIC_ADSENSE_CLIENT || "",
  slot: {
    liste: process.env.NEXT_PUBLIC_ADSENSE_SLOT_LISTE || GENEL_SLOT,
    sonuc: process.env.NEXT_PUBLIC_ADSENSE_SLOT_SONUC || GENEL_SLOT,
    yan: process.env.NEXT_PUBLIC_ADSENSE_SLOT_YAN || GENEL_SLOT,
    icerik: process.env.NEXT_PUBLIC_ADSENSE_SLOT_ICERIK || GENEL_SLOT,
  } satisfies Record<ReklamYeri, string>,
  /** Kimliksiz önizleme: kesikli “Reklam alanı” kutuları çizer, betik yüklemez */
  onizleme: process.env.NEXT_PUBLIC_REKLAM_ONIZLEME === "1",
};
/** Sitede reklam gösterilebilir mi (gerçek kimlik ya da önizleme). Çerez bandı ve yasal metinler buna göre değişir. */
export const REKLAM_ACIK = Boolean(REKLAM.istemci) || REKLAM.onizleme;

/** Metin sayfalarının son içerik değişikliği (site haritası lastmod) */
export const ICERIK_TARIHI = "2026-12-24";
/** Site haritasına girecek sabit sayfalar; yeni sayfa eklerken buraya da ekleyin */
export const PAGES = ["/", "/tercihlerim/", "/karsilastir/", "/rehber/", "/sss/", "/hakkinda/", "/iletisim/", "/gizlilik-politikasi/", "/cerez-politikasi/", "/kullanim-kosullari/"];

/** Üst menü (masaüstü) ve mobil alt menü */
export const MENU: { href: string; ad: string }[] = [
  { href: "/", ad: "Ara" },
  { href: "/tercihlerim/", ad: "Tercihlerim" },
  { href: "/karsilastir/", ad: "Karşılaştır" },
  { href: "/rehber/", ad: "Rehber" },
  { href: "/sss/", ad: "SSS" },
];

// Kimlik ortadaki 630×630 karede: WhatsApp küçük önizlemesi görselin ortasını kare kırpar.
// Görsel değişirse dosya adını değiştir (og-v2.png…): paylaşım önbellekleri eski adı uzun süre tutar.
const OG = { url: `${SITE.url}/og-v1.png`, width: 1200, height: 630, type: "image/png", alt: "Diş Uzman Yolu: DUS kadro ve tercih rehberi" };
/** Arama sonucunda kesilmesin: başlık ≤60, açıklama ≤155 karakter. Aşan sayfa derlemeyi durdurur. */
export const BASLIK_SINIRI = 60, ACIKLAMA_SINIRI = 155;
export const EK = " – Diş Uzman Yolu";
/** Sınıra sığan ilk adayı verir (uzun adlar için kısa seçenekler sırayla denenir) */
export function sigdir(sinir: number, ...adaylar: string[]) {
  return adaylar.find((a) => a.length <= sinir) ?? adaylar[adaylar.length - 1]!;
}
export function pageMeta(title: string, description: string, path: string): Metadata {
  if (title.length > BASLIK_SINIRI) throw new Error(`başlık ${title.length} karakter (${path}): ${title}`);
  if (description.length > ACIKLAMA_SINIRI) throw new Error(`açıklama ${description.length} karakter (${path})`);
  const url = SITE.url + path;
  return {
    title, description, alternates: { canonical: url },
    openGraph: { title, description, url, siteName: SITE.name, locale: "tr_TR", type: "website", images: [OG] },
    twitter: { card: "summary_large_image", title, description, images: [{ url: OG.url, alt: OG.alt }] },
  };
}
