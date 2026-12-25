"""public/data/dus.json doğrulaması. Herhangi bir denetim kalırsa 1 ile çıkar.

Satır sayıları tablo okuyucusundan bağımsız olarak, PDF'teki kelimelerden (sol kenardaki 9 haneli kodlar) yeniden sayılır.
"""
import hashlib
import json
import re
import sys
from collections import Counter, defaultdict
from pathlib import Path

import pdfplumber

KOK = Path(__file__).resolve().parent.parent
HAM = KOK / "data" / "raw"
VERI = json.loads((KOK / "public" / "data" / "dus.json").read_text(encoding="utf-8"))
gecti = kaldi = 0


def denetle(kosul, ad, ayrinti=""):
    global gecti, kaldi
    if kosul:
        gecti += 1
    else:
        kaldi += 1
        print(f"KALDI  {ad} {ayrinti}")


def kod_say(dosya):
    """Sayfadaki 9 haneli sayılar: yalnız tablonun ilk sütunundakiler (sol kenar)"""
    n = 0
    with pdfplumber.open(HAM / dosya) as pdf:
        for s in pdf.pages:
            n += sum(1 for w in s.extract_words() if re.fullmatch(r"\d{9}", w["text"]) and w["x0"] < 80)
    return n


# 1. Belge özetleri: KAYNAKLAR.txt'teki dosyalar, koordinatörün indirdiği hâliyle (SHA256SUMS)
beklenen = dict(reversed(l.split(" *", 1)) for l in (HAM / "SHA256SUMS").read_text().splitlines() if l.strip())
for b in VERI["belgeler"]:
    gercek = hashlib.sha256((HAM / b["dosya"]).read_bytes()).hexdigest()
    denetle(gercek == beklenen.get(b["dosya"]) == b["sha256"], "SHA-256", b["dosya"])
    denetle(bool(b["adres"]) and b["adres"].startswith("https://dokuman.osym.gov.tr/"), "kaynak adres", b["dosya"])

def grupla(liste):
    g = defaultdict(list)
    for r in liste:
        g[r["donem"]].append(r)
    return g


P, S = grupla(VERI["programlar"]), grupla(VERI["sonuclar"])
EP, ES = grupla(VERI["ekProgramlar"]), grupla(VERI["ekSonuclar"])
TABLO = {"kontenjan": P, "sonuc": S, "ekKontenjan": EP, "ekSonuc": ES}

# 2. Satır sayıları: belgedeki kod sayısıyla
for b in VERI["belgeler"]:
    if b["rol"] in TABLO:
        n = len(TABLO[b["rol"]][b["donem"]])
        say = kod_say(b["dosya"])
        denetle(n == say, "satır sayısı", f"{b['dosya']}: json {n}, belge {say}")
        print(f"       {b['dosya']}: {n} satır (belgede {say} kod)")

# 3. Tekrar eden kod yok
for ek, (PP, SS) in (("", (P, S)), ("ek ", (EP, ES))):
    for d, l in PP.items():
        c = Counter(r["kod"] for r in l)
        denetle(max(c.values()) == 1, f"tekrarlanan kod ({ek}kontenjan)", f"{d}: {[k for k, v in c.items() if v > 1]}")
    for d, l in SS.items():
        c = Counter((r["kod"], r["kontenjanTuru"]) for r in l)
        denetle(max(c.values()) == 1, f"tekrarlanan kod ({ek}sonuç)", f"{d}: {[k for k, v in c.items() if v > 1]}")

# 4. Sonuç satırı iç tutarlılığı (ana ve ek yerleştirme)
for r in VERI["sonuclar"] + VERI["ekSonuclar"]:
    ad = f"{r['donem']} {r['kod']}"
    denetle(r["kontenjanTuru"] in ("Genel", "Yabancı Uyruklu"), "kontenjan türü", ad + f" {r['kontenjanTuru']}")
    denetle(None not in (r["kontenjan"], r["yerlesen"], r["bos"]), "sayılar dolu", ad)
    if None in (r["kontenjan"], r["yerlesen"], r["bos"]):
        continue
    if r["birlikte"]:
        # Yönetmelik md. 13/4: puanı ve tercih sırası aynı adaylar birlikte yerleştirilir (belgenin dipnotu)
        denetle(r["bos"] == 0 and r["yerlesen"] > r["kontenjan"], "birlikte yerleştirme (*)", ad + f" {r['kontenjan']}/{r['yerlesen']}/{r['bos']}")
    else:
        denetle(r["kontenjan"] == r["yerlesen"] + r["bos"], "kontenjan = yerleşen + boş", ad + f" {r['kontenjan']}/{r['yerlesen']}/{r['bos']}")
    if r["yerlesen"] == 0:
        denetle(r["enKucuk"] is None and r["enBuyuk"] is None, "yerleşen yokken puan yok", ad)
    else:
        denetle(r["enKucuk"] is not None and r["enBuyuk"] is not None, "yerleşen varken puan var", ad)
    if r["enKucuk"] is not None:
        denetle(45 <= r["enKucuk"] <= r["enBuyuk"] <= 85, "puan aralığı 45–85, en küçük ≤ en büyük", ad + f" {r['enKucuk']}–{r['enBuyuk']}")
        denetle(r["yerlesen"] > 1 or r["enKucuk"] == r["enBuyuk"], "tek yerleşende en küçük = en büyük", ad)

# 5. Kontenjan tablosu ↔ sonuç tablosu (aynı dönem): kod kümeleri, kontenjan sayısı ve dal (ana ve ek yerleştirme)
for d, l, SS, notlar in [(d, l, S, "notlar") for d, l in P.items()] + [(d, l, ES, "ekNotlar") for d, l in EP.items()]:
    sk = {(r["kod"], r["kontenjanTuru"]): r for r in SS[d]}
    denetle({r["kod"] for r in l} == {k for k, _ in sk}, "kod kümeleri eşit", d)
    for r in l:
        for alan, tur in (("genel", "Genel"), ("ybu", "Yabancı Uyruklu")):
            s = sk.get((r["kod"], tur))
            if r[alan]:
                denetle(s is not None and s["kontenjan"] == r[alan], f"{tur} kontenjanı iki tabloda aynı", f"{d} {r['kod']}")
            else:
                denetle(s is None, f"{tur} kontenjanı yokken sonuç satırı yok", f"{d} {r['kod']}")
        s = sk.get((r["kod"], "Genel")) or sk.get((r["kod"], "Yabancı Uyruklu"))
        denetle(s is not None and s["ad"].endswith("/" + r["dal"]), "dal adı iki tabloda aynı", f"{d} {r['kod']} {r['dal']}")
        denetle(r["puanTuru"] == ("T" if r["dal"] == "ORAL PATOLOJİ" else "K"), "puan türü (Oral Patoloji T, diğerleri K)", f"{d} {r['kod']}")
        denetle(all(str(n) in VERI["donemler"][d].get(notlar, {}) for n in r["ozel"]), "özel koşul notu var", f"{d} {r['kod']} {r['ozel']}")
        denetle(all(r[a] for a in ("tur", "il", "kurum", "dal")), "metin alanları dolu", f"{d} {r['kod']}")
    top_k = sum((r["genel"] or 0) + (r["ybu"] or 0) for r in l)
    top_s = sum(r["kontenjan"] for r in SS[d])
    denetle(top_k == top_s, "toplam kontenjan iki tabloda aynı", f"{d}: {top_k} / {top_s}")
    print(f"       {d}{' ek' if notlar == 'ekNotlar' else ''}: toplam kontenjan {top_k} (genel {sum(r['genel'] or 0 for r in l)}, yabancı uyruklu {sum(r['ybu'] or 0 for r in l)})")

# 5b. Ek yerleştirme kodu ana dönemle aynı programı mı gösteriyor? Aynı dönemin ana kontenjan tablosunda aynı kod;
#     tür, kurum, dal, puan türü birebir, il boşluksuz aynı ("KAHRAMAN MARAŞ" / "KAHRAMANMARAŞ"). Ek notlar ana notlarla aynı metin.
for d, l in EP.items():
    ana = {r["kod"]: r for r in P[d]}
    for r in l:
        a = ana.get(r["kod"])
        denetle(a is not None, "ek kodu ana dönemde var", f"{d} {r['kod']}")
        if a:
            denetle(all(a[k] == r[k] for k in ("tur", "kurum", "dal", "puanTuru")) and a["il"].replace(" ", "") == r["il"].replace(" ", ""),
                    "ek kodu ana dönemle aynı program", f"{d} {r['kod']}")
    for n, t in VERI["donemler"][d].get("ekNotlar", {}).items():
        denetle(VERI["donemler"][d]["notlar"].get(n) == t, "ek özel koşul notu ana notla aynı", f"{d} Bk. {n}")

# 5c. Ek kontenjan tablosu olmayan dönem (2025/2): her ek sonuç kodu aynı dönemin ana sonuç belgesinde aynı ad ve kontenjan türüyle var
for d, l in ES.items():
    if d in EP:
        continue
    ana = {(r["kod"], r["kontenjanTuru"]): r for r in S[d]}
    for r in l:
        a = ana.get((r["kod"], r["kontenjanTuru"]))
        denetle(a is not None and a["ad"] == r["ad"], "ek sonuç kodu ana sonuçta aynı programla var", f"{d} {r['kod']}")

# 6. Başvuru dönemi kontenjan planlaması (2026/2) ile tercih dönemi tablosu: bilgi amaçlı karşılaştırma
with pdfplumber.open(HAM / "dus2026_2_basvuru_kontenjan.pdf") as pdf:
    plan = [int(m.group(1)) for s in pdf.pages for l in (s.extract_text() or "").splitlines() if (m := re.match(r"^[A-Z] .+ (\d+)$", l))]
print(f"BİLGİ  2026/2 başvuru kontenjan planlaması: {len(plan)} satır, toplam {sum(plan)} (tercih tablosu: {len(P['2026-2'])} satır)")

# 7. Türkçe karakter: bozuk kodlama izi yok, Türkçe harfler var
metin = json.dumps(VERI, ensure_ascii=False)
denetle("\ufffd" not in metin and not re.search(r"[ÝÞÐýþð]", metin), "bozuk karakter yok")
denetle(all(h in metin for h in "İŞĞÇÖÜışğçöü"), "Türkçe harfler mevcut")

print(f"validate_data: {gecti} GEÇTİ, {kaldi} KALDI")
sys.exit(1 if kaldi else 0)
