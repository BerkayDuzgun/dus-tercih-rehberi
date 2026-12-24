"""İndirme YAPMAZ. ÖSYM doküman sunucusu otomatik indirmeyi engelleyebilir; belgeler elle indirilip data/raw/ içine konur
(adresler data/raw/KAYNAKLAR.txt). Bu adım yalnız belgelerin yerinde ve özetlerinin data/raw/SHA256SUMS ile aynı olduğunu denetler.
"""
import hashlib
import sys
from pathlib import Path

HAM = Path(__file__).resolve().parent.parent / "data" / "raw"
eksik = 0
for satir in (HAM / "SHA256SUMS").read_text().splitlines():
    if not satir.strip():
        continue
    ozet, dosya = satir.split(" *", 1)
    yol = HAM / dosya
    if not yol.exists():
        print(f"EKSİK   {dosya}: KAYNAKLAR.txt'teki adresten elle indirip data/raw/ içine koyun")
        eksik += 1
    elif hashlib.sha256(yol.read_bytes()).hexdigest() != ozet:
        print(f"FARKLI  {dosya}: özet SHA256SUMS ile uyuşmuyor (ÖSYM belgeyi güncellemiş olabilir; yeni belgeyi doğrulayıp özeti güncelleyin)")
        eksik += 1
print("fetch_data: belgeler tamam" if not eksik else f"fetch_data: {eksik} belge sorunlu")
sys.exit(1 if eksik else 0)
