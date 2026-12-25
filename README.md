# Diş Uzman Yolu – DUS tercih rehberi

Diş Hekimliğinde Uzmanlık Eğitimi Giriş Sınavı (DUS) için ÖSYM'nin resmî belgelerine dayanan, bağımsız ve ücretsiz kadro ve tercih rehberi.
Yayın adresi: https://disuzmanyolu.com

Mobil öncelikli, tamamen statik bir Next.js sitesidir (Next 16 App Router, statik dışa aktarım, React 19, Tailwind 4, TypeScript strict). Cloudflare Pages'te yayımlanır.

## Durum: Yenileme 21 (veri tazeliği, klavye ve ekran okuyucu, JS'siz görünüm)

| Faz | İçerik | Durum |
|---|---|---|
| 0 | İskelet, ortak altyapı, kimlik, kabuk, yasal sayfalar, manifest ve simgeler, robots, 404, reklam yerleri | tamam |
| 1 | Veri: ÖSYM belgelerinin ayrıştırılması, doğrulama, bağımsız ikinci okuma | tamam |
| 2 | Arayüz: arama, ayrıntı, puan hesaplama, tercih listesi ve paylaşım, karşılaştırma, rehber | tamam |
| 3 | Kalite: Lighthouse, axe, CLS, taşma, kullanıcı akışı, Play görselleri | tamam |
| Y18 | 2026/1 ek yerleştirme verisi (ayrı satır), tercih listesi uyarıları (`src/lib/uyari.ts`), dal sayfalarında dört dönem özeti, 3 yeni rehber yazısı, SSS | tamam |
| Y19 | 2027-DUS takvimi tek veri dosyasından (`src/veri/takvim.json`, ham ÖSYM sayfasına karşı birim testli), takvim yazısında JSON-LD `Event` (ad, tarih, ÖSYM); `tests/jsonld.test.ts` derleme çıktısındaki bütün JSON-LD'yi denetler (geçerli JSON, `@context`, BreadcrumbList sırası ve canonical, site içi adresler, `aggregateRating`/`review` yok, FAQPage metni sayfada aynen var) | tamam |
| Y20 | `tests/e2e/baslik.mjs` (320–1280 px, iki tema: menü öğesi tek satır, ≥44 px, logo kesilmez, taşma yok); program sayfasında veriden "İlgili sayfalar" (`src/lib/ilgili.ts`: aynı kurum, aynı ilde aynı dal, başka illerde en küçük puanı yakın aynı dal; en çok 8, belirlenimci, birim testli); paylaşım bağlantısı 6 karakterlik kısa kodlarla `?k=` (`src/lib/paylasim.ts`, eski `?l=` okunur), kâğıtta site adı, tarih, kaynak ve "kesin değil" notu, koyu temada da açık kâğıt (`tests/e2e/yazdir.mjs`); takvimde haftanın günü; ana sayfada program sayılarının açıklaması | tamam |
| Y21 | Her veri kümesinin altında "Kaynak belge: …, yayım tarihi: …" (`src/veri/yayim.json`: ÖSYM DUS duyuru tarihleri, bilinmeyen `null` → "—"; `src/components/KaynakNotu.tsx`); 2025/2 ek yerleştirme en küçük/en büyük puanları (ek-tercih yazısında ayrı tablo, ikinci okumayla 0 fark); klavye akışı ara → süz → ayrıntı → listeye ekle → sırala → yazdır (`tests/e2e/klavye.mjs`: odak halkası, tuzak yok, aria-live sayı); JavaScript kapalıyken bütün sayfa türleri başlık, tablo ve kaynak notunu gösterir, araçlarda "JavaScript gerektirir" notu (`tests/e2e/jssiz.mjs`); masaüstü düzen düzeltmeleri (sayfa bandı genişliği, satır uzunluğu, tablo üzerine gelme) | tamam |

`src/lib/site.ts` içindeki `VERI_HAZIR` artık `true`: site dizinlenebilir. `false` yapılırsa bütün sayfalar `noindex` olur.

### Sayfalar ve veri akışı
- `src/lib/veri.ts` (yalnız derleme): `public/data/dus.json`'dan program varlıklarını kurar. Program kodu her dönem yeniden verildiği için dönemler **ad + kontenjan türü (+ kurum türü)** ile eşleşir; sayfa adresi de bu addan üretilir (`/program/<üniversite>-<fakülteye özgü ad>-<dal>[-<tür>][-yabanci-uyruklu]/`). 2025 Gülhane satırları (kurum türü belgede yok) eşleştirilmez.
- `/data/programlar.json`: istemci araçlarının okuduğu sade liste (`src/lib/dus.ts` `ProgramOzet`).
- `/` arama + “Puanınızla hangi programlar?” (K/T dala göre: Oral Patoloji T), `/program/[slug]/`, `/dal/[dal]/` (≥3 program), `/il/[il]/` (≥3 program), `/tercihlerim/` (30, `?l=` paylaşım), `/karsilastir/` (3), `/rehber/` ve 4 yazı.
- Hiçbir dönemde puanı olmayan program sayfası `noindex` ve site haritasında yok (`ince()`).
- Başlık ≤60, açıklama ≤155 karakter: `pageMeta` aşan sayfada derlemeyi durdurur; program başlıkları `src/lib/meta.ts` ile adım adım kısaltılır (h1 tam ad).
- Arama varsayılanı genel kontenjandır; süzgeçler adreste (`?dal=&il=&tur=&sira=&uygun=1`) tutulur. Tam liste (`/data/programlar.json`) ilk etkileşimde indirilir; tercih ve kıyas sayfaları yalnız liste doluysa indirir.
- Telefonda `.tablo` satırları karta dönüşür (sütun adı `data-label`).
- Yön: puan − en yeni en küçük puan; |fark| < 0,5 ise “sınırda, kesin değil” (`SINIR_PAYI`).

## Kurallar

- **Uydurma veri yok.** Yalnız ÖSYM, YÖK ve Resmî Gazete belgeleri. Bilinmeyen değer `null` olur, arayüzde “—” gösterilir. Başka sitelerin derlediği veri kullanılmaz.
- ÖSYM doküman sunucusu otomatik indirmeyi engeller: belgeler elle indirilip `data/raw/` içine konur; betikler indirme denemez.
- Kişisel bilgi (e-posta vb.) koda yazılmaz; iletişim adresi `NEXT_PUBLIC_CONTACT_EMAIL` ile gelir. Reklam kimlikleri yalnız ortam değişkeninden gelir.
- Ortak altyapı dosyaları (`next.config.ts`, `postcss.config.mjs`, `public/_headers`, `scripts/postbuild.mjs`, `scripts/update-data.mjs`, `src/lib/urlDurum.ts`, `.gitattributes`) çalışma alanındaki `_ortak/dosyalar/` kaynağından `node _ortak/senkron.mjs` ile gelir; burada değiştirilmez.

## Kurulum ve komutlar

```bash
npm ci
npm run dev          # geliştirme sunucusu
npm run typecheck    # tsc --noEmit
npm test             # node:test birim testleri (tests/*.test.ts); jsonld.test.ts için önce npm run build (out/ yoksa atlanır)
npm run test:baslik   # başlık/menü/alt bilgi: 320–1280 px, iki tema; tek satır, ≥44 px, logo kesilmez, taşma yok (önce build; Edge + playwright-core, PLAYWRIGHT_MODULLER)
node tests/e2e/klavye.mjs  # yalnız klavyeyle tam akış; odak halkası, odak tuzağı yok, sıralama düğmeleri adlı, sonuç sayısı aria-live (önce build)
node tests/e2e/jssiz.mjs   # JavaScript kapalı: her sayfa türünde başlık, tablo/liste, kaynak notu; araçlarda not; "yükleniyor" kalmaz (360/1280, iki tema)
npm run build        # out/ statik çıktı + postbuild (ads.txt, assetlinks.json koşullu)
```

Önizleme (reklam yerleri kesikli kutu): `NEXT_PUBLIC_SITE_URL=https://disuzmanyolu.com NEXT_PUBLIC_REKLAM_ONIZLEME=1 npm run build`.

## Ortam değişkenleri

`.env.example` dosyasına bakın. Cloudflare Pages'te: `NEXT_PUBLIC_SITE_URL=https://disuzmanyolu.com`, `NODE_VERSION=22`, `NEXT_PUBLIC_ADSENSE_CLIENT`, `NEXT_PUBLIC_CONTACT_EMAIL` (iletisim@ alan adı). Play uygulaması için `ANDROID_PAKET` ve `ANDROID_SHA256` tanımlanınca `/.well-known/assetlinks.json` üretilir.

## Görsel kimlik

| | |
|---|---|
| Ton | resmî ama sıcak, okura “siz” |
| Renk | marka bordo `#9D174D` (koyu `#831843`, açık gül zemin `#FBEAF0`), ardıç yeşili vurgu `#3F6212`, zemin `#FDF9F7`, mürekkep `#2B1D22`. Belirteçler yalnız `src/app/globals.css` `@theme` içinde; koyu tema sistem tercihine göre. |
| Yazı | Nunito Sans (gövde ve başlık, gövde 17 px) + Space Mono (sayılar), `next/font` ile |
| Kart | 16 px köşe (`.kart`), yumuşak gölge, ince çizgi; uzmanlık dalı rengi sol şeritte (`--color-dal-*`) |
| Düğme | hap biçimi (`rounded-full`), en az 44 px |
| Amblem | iki köklü azı dişi silueti ve tacın üzerinden yükselen ardıç yeşili yol (`src/components/BrandLogo.tsx`) |
| localStorage | `dus:` öneki (şimdilik yalnız `dus:cerez`) |

Kimlik görselleri `node scripts/kimlik.cjs` ile üretilir: `favicon.svg`, `favicon.ico` (16 ve 32 px), `favicon-48.png`, `icon-192.png`, `icon-512.png`, `icon-maskable-512.png` (amblem güvenli alanın içinde, yarıçap %35), `apple-touch-icon.png` (180), `kisayol-hesapla.png` ve `kisayol-tercihlerim.png` (96×96; manifest kısayolları sayfalar açılınca eklenir). Paylaşım görseli `public/og-v1.png` (1200×630, ad ve amblem ortadaki 630×630 karede) sitenin Nunito Sans yazı tipiyle tarayıcıda çizildi; değişirse adı `og-v2.png` olur (paylaşım önbellekleri eski adı tutar).

## Reklam

`src/components/AdSlot.tsx`: yer başına sabit yükseklik (CLS 0), betik yalnız çerez onayı “Kabul et” ise ve yer ekrana yaklaşınca yüklenir, dolmayan yer kapanır. Yerler: arama sonuçlarında 6. karttan sonra (liste), program, dal, il ve rehber sayfalarında içerik yeri. AdSense panelinde otomatik reklamlar kapalı tutulmalıdır.

## Çevrimdışı

`src/pwa/sw.js` (derlemede `/sw.js` olarak sürüm damgasıyla yazılır): sayfalar önce ağdan (4 sn), olmazsa önbellekten, o da yoksa `/cevrimdisi/`. Kabukta ana sayfa, tercihlerim, karşılaştır, rehber, SSS, hakkında ve `/data/programlar.json` önceden saklanır.

## Veri

Kaynaklar ve doğrulama yöntemi: [DATA_SOURCES.md](DATA_SOURCES.md).

## Lisans

Kaynak kod MIT. Resmî belgelerden alınan bilgilerin hakları ilgili kurumlara aittir.
