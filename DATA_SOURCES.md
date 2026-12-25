# Veri kaynakları

Bütün veriler ÖSYM'nin yayımladığı resmî belgelerden alınır. Belgeler 24.12.2026'da koordinatör tarafından tek tek (istekler arasında 2 sn) indirildi; ÖSYM doküman sunucusu o gün otomatik indirmeyi engellemedi. Betikler indirme yapmaz: `scripts/fetch_data.py` yalnız dosyaların yerinde ve özetlerinin `data/raw/SHA256SUMS` ile aynı olduğunu denetler.

## Belgeler (`data/raw/`)

| Dosya | Dönem | İçerik | Kullanım | Adres |
|---|---|---|---|---|
| `dus2026_2_kontenjan.pdf` | 2026/2 | Uzmanlık öğrencisi kontenjanları (tercih kılavuzu tablosu, 31 s.) | programlar: kod, tür, il, kurum, dal, puan türü, genel ve yabancı uyruklu kontenjan, özel koşul no | [ÖSYM](https://dokuman.osym.gov.tr/web/2026/12/2026-dus-2-donem-uzmanlik-ogrencisi-kontenjanlari-ehml42-09141628.pdf) |
| `dus2026_2_en_kucuk_buyuk.pdf` | 2026/2 | Yerleştirme sonuçlarına ilişkin en küçük ve en büyük puanlar (sonuç 24.12.2026) | sonuçlar | [ÖSYM](https://dokuman.osym.gov.tr/web/2026/12/2026-dus-2-donem-yerlestirme-sonuclarina-liskin-en-kucuk-ve-en-buyuk-puanlar-genelyabanci-uyruklu-s47uj0-24115153.pdf) |
| `dus2026_2_tercih_kilavuzu.pdf` | 2026/2 | Tercih kılavuzu, s. 2 özel koşul ve açıklamalar | özel koşul notları | [ÖSYM](https://dokuman.osym.gov.tr/web/2026/12/tercih-kilavuzu-o53yj2-09141628.pdf) |
| `dus2026_2_basvuru_kilavuzu.pdf` | 2026/2 | Başvuru kılavuzu (Danıştay 8. Dairesi kararı gereği güncellenmiş sürüm) | kurallar: md. 4.2 puan hesaplama, md. 5.5 baraj 45 ve en fazla 30 tercih | [ÖSYM](https://dokuman.osym.gov.tr/web/2026/11/2026-dus-2-donem-kilavuzu-bu-kilavuz-danistay-8dairesinin-26102026-tarihli-20265252-esas-sayili-yd-karari-geregi-guncellenmistir-c8r6gm-26161136.pdf) |
| `dus2026_2_basvuru_kontenjan.pdf` | 2026/2 | Başvuru dönemi kontenjan planlaması (kodsuz, 5 s.) | yalnız karşılaştırma (yayımlanmaz) | [ÖSYM](https://dokuman.osym.gov.tr/web/2026/10/kontenjanlar-tablosu-hd1fa1-30091541.pdf) |
| `dus2026_1_kontenjan.pdf` | 2026/1 | Uzmanlık öğrencisi kontenjanları | programlar | [ÖSYM](https://dokuman.osym.gov.tr/pdfdokuman/2026/DUSDONEM-1/TERCIH/ktablosu_dus1d10062026.pdf) |
| `dus2026_1_en_kucuk_buyuk.pdf` | 2026/1 | En küçük ve en büyük puanlar | sonuçlar | [ÖSYM](https://dokuman.osym.gov.tr/pdfdokuman/2026/DUSDONEM-1/TERCIH/minmax22062026.pdf) |
| `dus2026_1_tercih_kilavuzu.pdf` | 2026/1 | Tercih kılavuzu, s. 2 özel koşullar | özel koşul notları | [ÖSYM](https://dokuman.osym.gov.tr/pdfdokuman/2026/DUSDONEM-1/TERCIH/tkilavuz_dus1d10062026.pdf) |
| `dus2026_1_basvuru_kilavuzu.pdf` | 2026/1 | Başvuru kılavuzu | kurallar | [ÖSYM](https://dokuman.osym.gov.tr/pdfdokuman/2026/DUSDONEM-1/kilavuz_ds1d10032026.pdf) |
| `dus2026_1_ek_kontenjan.pdf` | 2026/1 ek | Ek dönem uzmanlık öğrencisi kontenjanları (4 program) | ek yerleştirme: kontenjan, özel koşul | [ÖSYM](https://dokuman.osym.gov.tr/web/2026/7/2026-dus-1-donem-ek-uzmanlik-ogrencisi-kontenjanlari-24d7txep.pdf) |
| `dus2026_1_ek_en_kucuk_buyuk.pdf` | 2026/1 ek | Ek yerleştirme sonuçlarına ilişkin en küçük ve en büyük puanlar | ek yerleştirme sonuçları (taban sayılmaz) | [ÖSYM](https://dokuman.osym.gov.tr/web/2026/8/2026-dus-1donem-ek-yerlestirme-sonuclarina-liskin-en-kucuk-ve-en-buyuk-puanlar-genelyabanci-uyruklu-50gdmb-05090237.pdf) |
| `dus2025_2_ek_en_kucuk_buyuk.pdf` | 2025/2 ek | Ek yerleştirme sonuçlarına ilişkin en küçük ve en büyük puanlar (3 satır; ek kontenjan tablosu yok) | rehberdeki ek yerleştirme tablosu; program sayfasına bağlanmaz | [ÖSYM](https://dokuman.osym.gov.tr/pdfdokuman/2025/DUSDONEM-2/TERCIH/EK/minmax_ds2ed07012026.pdf), duyuru 7 Ocak 2026 |
| `dus2026_1_ek_tercih_kilavuzu.pdf` | 2026/1 ek | Ek tercih kılavuzu: s. 1 kurallar ve ücret, s. 2 özel koşullar | ek notlar, rehber | [ÖSYM](https://dokuman.osym.gov.tr/web/2026/7/2026-dus-1-donem-ek-tercih-kilavuzu-24q1z9bq.pdf) |
| `osym_sinav_takvimi_20261224.html` | 2027 | ÖSYM sınav takvimi sayfasının 24.12.2026 kaydı (koordinatör indirdi; `data/raw/.gitattributes` ile bayt bayt korunur) | 2027-DUS başvuru, geç başvuru, sınav ve sonuç tarihleri → `src/veri/takvim.json`; `tests/takvim.test.ts` tarihleri bu HTML'den yeniden okur | [ÖSYM](https://www.osym.gov.tr/TR,8797/takvim.html) |
| `dus2025_2_en_kucuk_buyuk.pdf` | 2025/2 | En küçük ve en büyük puanlar | eğilim | [ÖSYM](https://dokuman.osym.gov.tr/pdfdokuman/2025/DUSDONEM-2/TERCIH/dus2_minmax27112025.pdf) |
| `dus2025_1_en_kucuk_buyuk.pdf` | 2025/1 | En küçük ve en büyük puanlar | eğilim | [ÖSYM](https://dokuman.osym.gov.tr/pdfdokuman/2025/DUSDONEM-1/TERCIH/minmax_ds1d04072025.pdf) |

SHA-256 özetleri: `data/raw/SHA256SUMS` (koordinatörün `_ortak/veri/SHA256SUMS.txt` kaydıyla aynı). Okunduğu tarih: 24.12.2026. Bütün adresler: `data/raw/KAYNAKLAR.txt`.

## Hat

```
npm run update-data      # fetch_data.py (denetim) → parse_and_build.py → validate_data.py
npm run validate-data    # yalnız doğrulama
```

Python 3 ve `pdfplumber` gerekir (`py -3 -m pip install --user pdfplumber`).

- `parse_and_build.py`: tablolar **hücre tabanlı** okunur (pdfplumber `extract_tables`). `pdftotext -layout` bu belgelerde satırları kaydırıyor, puan yanlış programa düşüyor; kullanılmaz. Çıktı: `public/data/dus.json` (`programlar`: 2026 kontenjan tabloları; `sonuclar`: dört dönemin en küçük/en büyük puanları; `donemler[].notlar`: özel koşul metinleri; `belgeler`: dosya, adres, SHA-256).
- `validate_data.py`: denetimler aşağıda. Bir denetim kalırsa çıkış kodu 1.

## Veri sözleşmesi ve yorum kuralları

- **`--` hücresi `null`dır.** Belge bu işaretin anlamını tanımlamaz; arayüzde “—” ve “belgede değer yok” gösterilir, 0 ya da “yerleşen yok” diye yorumlanmaz.
- **Yıldızlı yerleşen sayısı** (ör. `2*`): belgenin dipnotu gereği, Tıpta ve Diş Hekimliğinde Uzmanlık Eğitimi Yönetmeliği md. 13/4'e göre mesleki bilgi sınavı puanı ve tercih sırası aynı olan adaylar birlikte yerleştirilmiştir. Bu satırlarda yerleşen kontenjanı aşar ve boş kalan 0'dır; `birlikte: true` olarak işaretlenir.
- **Puan türü:** Oral Patoloji T (Temel Bilimler), diğer dallar K (Klinik Bilimler) puanıyla yerleştirilir (kılavuz md. 4.2). K = 0,4·TBT + 0,6·KBT, T = 0,6·TBT + 0,4·KBT. Testlerin standart puanı ortalaması 50, standart sapması 10 olacak biçimde hesaplanır. 2026 aday sayısı, test ortalaması ve standart sapması yayımlanmadığı için **netten kesin K/T puanı hesaplanamaz**: sitede netten puan hesabı yapılmaz, kullanıcı ÖSYM sonuç belgesindeki puanını girer.
- **Baraj ve tercih sayısı:** DUS puanı 45 ve üzeri olanlar tercih yapabilir; en fazla 30 tercih (md. 5.5).
- **Program kodları dönemden döneme aynı programı göstermez.** Kodlar her dönem kurum içinde yeniden sıralanıyor: dört dönemde görülen 528 koddan 329'unun program adı dönemler arasında değişiyor (ör. 100100108: 2026/2'de Çocuk Diş Hekimliği, 2026/1'de Ağız, Diş ve Çene Radyolojisi). Dönemler arası eğilim **kod ile değil**, program adı (üniversite/fakülte/dal) + kontenjan türü ile eşleştirilir.
  - Tek istisna: Sağlık Bilimleri Üniversitesi Gülhane Diş Hekimliği Fakültesi'nde aynı ada hem bakanlık (İçişleri/MSB) hem üniversite kontenjanı düşebiliyor (2026/2'de 1, 2026/1'de 3, 2025/2'de 2, 2025/1'de 2 ad). 2026'da tür kontenjan tablosundan bilinir. 2025 belgelerinde tür sütunu olmadığından bu satırlar eğilimde eşleştirilmez.
- **İl adı:** kontenjan tablosundaki hâliyle saklanır (ör. “Afyon”); arayüzde il süzgeci için eşlenir, kaynak değer değiştirilmez.
- Başvuru dönemi planlaması (`dus2026_2_basvuru_kontenjan.pdf`, 428 satır, 895 kontenjan) ile tercih dönemi tablosu (430 satır, 897) arasındaki fark gerçektir: tercih tablosunda Niğde Ömer Halisdemir Üniversitesi'nin Ağız, Diş ve Çene Cerrahisi ve Periodontoloji programları (1'er kontenjan) planlamada yoktur. Tercih için esas olan, tercih dönemi tablosudur.

## Ek yerleştirme (25.12.2026)

- Ek belgeler `ekProgramlar`, `ekSonuclar` ve `donemler["2026-1"].ekNotlar` alanlarında, ana tablolardan **ayrı** tutulur; ana yerleştirmenin en küçük puanı (taban karşılaştırması) değişmez.
- Ana tablolardaki denetimlerin hepsi ek tablolara da uygulanır (satır sayısı belgedeki kodla 4/4, kontenjan = yerleşen + boş, iki ek tablonun kod kümesi ve kontenjanları eşit, özel koşul notu var).
- **Kod eşleşmesi:** ek yerleştirme kodları aynı dönemin (2026/1) ana kontenjan tablosundaki kodlarla aynı programı gösterir: 4 kodun dördü ana tabloda var; tür, kurum, dal ve puan türü birebir aynı, il yalnız yazımda farklı (“KAHRAMAN MARAŞ” / “KAHRAMANMARAŞ”). Bu yüzden ek satırlar dönem içi kodla bağlanır (`validate_data.py` 5b). Ek kılavuzdaki 6 özel koşul notu ana 2026/1 notlarıyla birebir aynı metin.
- `validate_data.py`: **15166 GEÇTİ, 0 KALDI.**
- Bağımsız ikinci okuma (`data/dogrulama/ikinci_okuma_ek.py`, ilk ayrıştırıcıyı görmeden): `node scripts/karsilastir.mjs data/dogrulama/ikinci_okuma.json data/dogrulama/ikinci_okuma_ek.json` → 4 ek program + 4 ek sonuç + 6 ek not dahil 25215 alan, **0 fark**.
- 2026/1 ek yerleştirmedeki 4 programın dördünde ana yerleştirmede yerleşen = kontenjan, boş 0 idi: ek kontenjanlar yerleştirmeden sonra boşalmıştır (başvuru kılavuzu böl. 7'deki nedenler: atanmaya uygun olmama, süresinde kayıt yaptırmama). Belge nedeni program bazında vermez.
- 2026/2 ek yerleştirme belgesi henüz yok (ÖSYM DUS duyuruları 25.12.2026'da bakıldı; tercih kılavuzu: boş kontenjan kalırsa yapılacak, tarih ÖSYM'ce duyurulacak).
- **2025/2 ek (Yenileme 21):** yalnız sonuç belgesi var (sha256 `62752c75…a2c7`). 3 satır: Gülhane Ağız, Diş ve Çene Radyolojisi ve Endodonti (birer genel kontenjan, yerleşen yok) ile Erciyes Protetik Diş Tedavisi yabancı uyruklu (1 yerleşen, 57,29928). Kodlar aynı dönemin ana sonuç belgesinde aynı ad ve kontenjan türüyle var (`validate_data.py` 5c). Hiçbiri program sayfasına bağlanmaz: Gülhane'de 2025 belgeleri kontenjan türünü yazmaz, Erciyes Protetik 2026 tablolarında yok. İkinci okuma (`ikinci_okuma_ek.py`) 0 fark.
- **Yayım tarihleri** `src/veri/yayim.json`: ÖSYM DUS duyuru sayfasındaki tarih (osym.gov.tr/SinavGrubu/Index/9, 25.12.2026). Tarih yoksa null, sitede “—”.

## Doğrulama sonuçları (24.12.2026)

`validate_data.py`: **15092 GEÇTİ, 0 KALDI.**

| Belge | Satır (json) | Belgedeki kod sayısı |
|---|---|---|
| 2026/2 kontenjan | 430 | 430 |
| 2026/2 en küçük/en büyük | 430 | 430 |
| 2026/1 kontenjan | 440 | 440 |
| 2026/1 en küçük/en büyük | 440 | 440 |
| 2025/2 en küçük/en büyük | 430 | 430 |
| 2025/1 en küçük/en büyük | 342 | 342 |

- Toplam kontenjan: 2026/2 **897** (genel 878, yabancı uyruklu 19), 2026/1 **897** (genel 867, yabancı uyruklu 30). Kontenjan tablosu ile sonuç tablosu toplamları ve her kodun kontenjanı birebir aynı.
- Kontenjan = yerleşen + boş (yıldızsız bütün satırlar); yıldızlı satırlarda boş 0 ve yerleşen > kontenjan.
- Yerleşen 0 iken puan yok; yerleşen varken en küçük ve en büyük puan var; 45 ≤ en küçük ≤ en büyük ≤ 85 (gözlenen aralık 45,75–73,32).
- Tekrarlanan kod 0; iki tablonun kod kümeleri eşit; dal adları iki tabloda aynı; özel koşul numaralarının hepsinin notu var.
- Türkçe karakter: bozuk kodlama izi yok.
- **Bağımsız ikinci okuma: 0 fark.** Bu kodu görmeyen ikinci bir okuyucu belgeleri farklı yöntemle okudu: `extract_tables` yerine kelime koordinatları ve PDF'teki tablo çizgilerinden kurulan hücre ızgarası (`data/dogrulama/ikinci_okuma.py`, çıktısı `ikinci_okuma.json`). `node scripts/karsilastir.mjs data/dogrulama/ikinci_okuma.json`: 870 program + 1642 sonuç satırı + 9 not, 25129 alan karşılaştırıldı, **0 fark**. İkinci okuyucunun ayrıca bulduğu: 48 yıldızlı satır (2025/1: 5, 2025/2: 8, 2026/1: 16, 2026/2: 19; dördünde yerleşen kontenjandan 2 fazla), il hücresinde “Afyon” ve “KAHRAMAN MARAŞ” yazımları belgedeki gibidir, tek T puanlı program 2026/1 104100129 Gazi Üniversitesi Oral Patoloji.
