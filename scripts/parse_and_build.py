"""DUS ham belgelerini (data/raw/*.pdf) okuyup public/data/dus.json üretir.

Okuma hücre tabanlıdır (pdfplumber extract_tables): pdftotext -layout bu belgelerde satırları kaydırıyor,
puan yanlış programa düşüyor (_ortak/YENILEME17-VERI.md). Belgede "--" olan hücre null olur; yorumlanmaz.
Kurulum: py -3 -m pip install --user pdfplumber    Çalıştırma: npm run update-data (ya da py -3 -B scripts/parse_and_build.py)
"""
import hashlib
import json
import re
import sys
from datetime import date
from pathlib import Path

import pdfplumber

KOK = Path(__file__).resolve().parent.parent
HAM = KOK / "data" / "raw"
CIKTI = KOK / "public" / "data" / "dus.json"

# Dönemler ve belgeleri. tercih: özel koşul notları; kontenjan: tercih dönemi kontenjan tablosu; sonuc: en küçük/en büyük puanlar
DONEMLER = {
    "2026-2": {"ad": "2026-DUS 2. Dönem", "kilavuz": "dus2026_2_basvuru_kilavuzu.pdf", "tercih": "dus2026_2_tercih_kilavuzu.pdf",
               "kontenjan": "dus2026_2_kontenjan.pdf", "sonuc": "dus2026_2_en_kucuk_buyuk.pdf"},
    "2026-1": {"ad": "2026-DUS 1. Dönem", "kilavuz": "dus2026_1_basvuru_kilavuzu.pdf", "tercih": "dus2026_1_tercih_kilavuzu.pdf",
               "kontenjan": "dus2026_1_kontenjan.pdf", "sonuc": "dus2026_1_en_kucuk_buyuk.pdf",
               # Ek yerleştirme (başvuru kılavuzu böl. 7): ana yerleştirmeden sonra boş kalan kontenjanlar; ayrı tutulur
               "ekTercih": "dus2026_1_ek_tercih_kilavuzu.pdf", "ekKontenjan": "dus2026_1_ek_kontenjan.pdf",
               "ekSonuc": "dus2026_1_ek_en_kucuk_buyuk.pdf"},
    # 2025/2 ek yerleştirme: yalnız sonuç belgesi (ek kontenjan tablosu ve ek tercih kılavuzu elimizde yok);
    # satırlar ana sonuç belgesindeki aynı kodla birleşir (validate_data.py 5c)
    "2025-2": {"ad": "2025-DUS 2. Dönem", "sonuc": "dus2025_2_en_kucuk_buyuk.pdf", "ekSonuc": "dus2025_2_ek_en_kucuk_buyuk.pdf"},
    "2025-1": {"ad": "2025-DUS 1. Dönem", "sonuc": "dus2025_1_en_kucuk_buyuk.pdf"},
}
KOD = re.compile(r"^\d{9}$")


def hucre(x):
    """Hücre metni: satır sonları boşluğa, fazla boşluk teke; boş hücre None"""
    if x is None:
        return None
    t = re.sub(r"\s+", " ", x).strip()
    return t or None


def sayi(x, ondalik=False):
    """'--' ve boş → None; '2*' → 2 (yıldız ayrıca okunur); '49,02227' → 49.02227"""
    t = hucre(x)
    if t is None or t == "--":
        return None
    t = t.rstrip("*")
    if ondalik:
        if not re.fullmatch(r"\d+,\d+", t):
            raise ValueError(f"beklenmeyen puan hücresi: {x!r}")
        return float(t.replace(",", "."))
    if not re.fullmatch(r"\d+", t):
        raise ValueError(f"beklenmeyen sayı hücresi: {x!r}")
    return int(t)


def satirlar(dosya, sutun):
    """Belgedeki bütün tablo satırlarından ilk hücresi 9 haneli program kodu olanlar (sayfa numarasıyla)"""
    with pdfplumber.open(HAM / dosya) as pdf:
        for no, sayfa in enumerate(pdf.pages, 1):
            for tablo in sayfa.extract_tables():
                for r in tablo:
                    if r and r[0] and KOD.match(r[0].strip()):
                        if len(r) != sutun:
                            raise ValueError(f"{dosya} s.{no}: {len(r)} sütun, beklenen {sutun}: {r}")
                        yield no, r


def kontenjan_oku(donem, dosya):
    kayit = []
    for sayfa, r in satirlar(dosya, 9):
        kod, tur, il, kurum, dal, puan_turu, genel, ybu, ozel = r
        kayit.append({
            "donem": donem, "kod": kod.strip(), "tur": hucre(tur), "il": hucre(il), "kurum": hucre(kurum), "dal": hucre(dal),
            "puanTuru": hucre(puan_turu), "genel": sayi(genel), "ybu": sayi(ybu),
            "ozel": [int(x) for x in re.findall(r"\d+", hucre(ozel) or "")], "sayfa": sayfa,
        })
    return kayit


def sonuc_oku(donem, dosya):
    kayit = []
    for sayfa, r in satirlar(dosya, 8):
        kod, ad, kturu, kont, yerlesen, bos, kucuk, buyuk = r
        kayit.append({
            "donem": donem, "kod": kod.strip(), "ad": hucre(ad), "kontenjanTuru": hucre(kturu), "kontenjan": sayi(kont),
            "yerlesen": sayi(yerlesen), "birlikte": (hucre(yerlesen) or "").endswith("*"), "bos": sayi(bos),
            "enKucuk": sayi(kucuk, True), "enBuyuk": sayi(buyuk, True), "sayfa": sayfa,
        })
    return kayit


def notlar_oku(dosya):
    """Tercih kılavuzu 2. sayfa: sol sütunda "Bk. n" etiketleri, sağda açıklama. Metin, üstündeki son etikete bağlanır."""
    with pdfplumber.open(HAM / dosya) as pdf:
        s = pdf.pages[1]
        ws = s.extract_words(keep_blank_chars=False, use_text_flow=True)
    etiket = []
    for i, w in enumerate(ws):
        if w["text"] == "Bk." and i + 1 < len(ws) and ws[i + 1]["text"].isdigit():
            etiket.append((w["top"], int(ws[i + 1]["text"]), ws[i + 1]))
    if not etiket:
        raise ValueError(f"{dosya}: not etiketi bulunamadı")
    sol = max(e[2]["x1"] for e in etiket) + 5
    metin = {n: [] for _, n, _ in etiket}
    for w in ws:
        if w["x0"] < sol or w["top"] < etiket[0][0] - 3 or w["top"] > s.height - 80:  # alt bilgi: sayfa numarası (≈782 pt)
            continue
        sahip = [n for t, n, _ in etiket if t <= w["top"] + 3]
        metin[sahip[-1]].append(w["text"])
    return {str(n): " ".join(v) for n, v in metin.items()}


def ozet(dosya):
    return hashlib.sha256((HAM / dosya).read_bytes()).hexdigest()


def kaynaklar():
    adres = {}
    for satir in (HAM / "KAYNAKLAR.txt").read_text(encoding="utf-8").splitlines():
        if "<-" in satir:
            d, u = [x.strip() for x in satir.split("<-", 1)]
            adres[d] = u
    return adres


def main():
    adres = kaynaklar()
    cikti = {"olusturuldu": date.today().isoformat(), "donemler": {}, "programlar": [], "sonuclar": [], "ekProgramlar": [], "ekSonuclar": [],
             "belgeler": []}
    for donem, b in DONEMLER.items():
        d = {"ad": b["ad"]}
        if "kontenjan" in b:
            cikti["programlar"] += kontenjan_oku(donem, b["kontenjan"])
            d["notlar"] = notlar_oku(b["tercih"])
        cikti["sonuclar"] += sonuc_oku(donem, b["sonuc"])
        if "ekKontenjan" in b:
            cikti["ekProgramlar"] += kontenjan_oku(donem, b["ekKontenjan"])
            d["ekNotlar"] = notlar_oku(b["ekTercih"])
        if "ekSonuc" in b:
            cikti["ekSonuclar"] += sonuc_oku(donem, b["ekSonuc"])
        cikti["donemler"][donem] = d
        for rol in ("kilavuz", "tercih", "kontenjan", "sonuc", "ekTercih", "ekKontenjan", "ekSonuc"):
            if rol in b:
                cikti["belgeler"].append({"donem": donem, "rol": rol, "dosya": b[rol], "adres": adres.get(b[rol]), "sha256": ozet(b[rol])})
    CIKTI.parent.mkdir(parents=True, exist_ok=True)
    CIKTI.write_text(json.dumps(cikti, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(f"{CIKTI.relative_to(KOK)}: {len(cikti['programlar'])} kontenjan satırı, {len(cikti['sonuclar'])} sonuç satırı, "
          f"ek yerleştirme {len(cikti['ekProgramlar'])} kontenjan + {len(cikti['ekSonuclar'])} sonuç satırı, "
          + ", ".join(f"{k}: {len(v.get('notlar', {}))} not" for k, v in cikti["donemler"].items()))


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    main()
