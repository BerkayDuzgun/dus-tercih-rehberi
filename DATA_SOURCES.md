# Veri kaynakları

Durum (24.12.2026): **henüz veri yok.** Belge listesi koordinatör tarafından `_ortak/YENILEME17-VERI.md` dosyasında hazırlanıyor; belgeler elle indirilip `data/raw/` içine konacak.

## İlkeler

- Yalnız resmî belgeler: ÖSYM (DUS kılavuzları, kontenjan tabloları, yerleştirme sonuçlarına ilişkin sayısal bilgiler), gerektiğinde YÖK ve Resmî Gazete.
- ÖSYM doküman sunucusu otomatik indirmeyi engeller; betikler indirme denemez, engel aşılmaz.
- Belgede olmayan değer `null` olur, arayüzde “—” gösterilir; tahmin ya da başka sitelerden derleme yapılmaz.
- Her kayıt, alındığı belgeyi ve dönemi taşır; arayüz bunu gösterir.

## Doğrulama (Faz 1)

1. `scripts/` altındaki ayrıştırıcı `data/raw/` belgelerini okur, `public/data/` JSON'unu üretir.
2. Doğrulama betiği: kayıt sayıları, toplam kontenjanın belgedeki toplamla eşitliği, yinelenen kod, puan aralıkları, Türkçe karakterler.
3. Kodu görmeyen bağımsız ikinci okuyucu aynı belgeleri ayrıca okur; iki çıktı arasında 0 fark olmadan veri yayımlanmaz.

## Belgeler

| Dosya (`data/raw/`) | Kaynak | Dönem | Kullanım | Durum |
|---|---|---|---|---|
| — | — | — | — | bekleniyor |
