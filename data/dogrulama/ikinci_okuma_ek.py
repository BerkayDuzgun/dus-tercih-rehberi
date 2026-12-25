# Bağımsız ikinci okuma — 2026-DUS 1. dönem EK yerleştirme belgeleri.
# Yöntem: pdfplumber kelime koordinatları + tablo çizgisi (ince dikdörtgen) ızgarası; notlarda "Bk. n" etiket hizası.
# Çalıştırma (depo kökünden): py -3 -E -P -B data/dogrulama/ikinci_okuma_ek.py → data/dogrulama/ikinci_okuma_ek.json (+ .log)
import re, json, pdfplumber
from pathlib import Path

B = Path(__file__).resolve().parent
RAW = B.parent / "raw"
DONEM = "2026-1"
log = open(B / "ikinci_okuma_ek.log", "w", encoding="utf-8")
def L(*a): print(*a, file=log)

def kumele(vals, tol=2.0):
    out = []
    for v in sorted(vals):
        if not out or v - out[-1] > tol: out.append(v)
    return out

def satirla(ws, tol=3.0):
    ws = sorted(ws, key=lambda w: (w['top'], w['x0']))
    lines = []
    for w in ws:
        if lines and abs(w['top'] - lines[-1][0]['top']) < tol: lines[-1].append(w)
        else: lines.append([w])
    return [" ".join(x['text'] for x in sorted(l, key=lambda w: w['x0'])) for l in lines]

def bosluk(s): return re.sub(r"\s+", " ", s).strip()

def izgara(page):
    yatay, dikey = [], []
    for o in list(page.rects) + list(page.lines):
        w, h = o['x1'] - o['x0'], o['bottom'] - o['top']
        if h < 1.5 and w > 300: yatay.append((o['top'] + o['bottom']) / 2)
        elif w < 1.5 and h > 30: dikey.append((o['x0'] + o['x1']) / 2)
    ys, xs = kumele(yatay), kumele(dikey)
    hucre = [[[] for _ in range(len(xs) - 1)] for _ in range(len(ys) - 1)]
    disari = []
    for w in page.extract_words():
        cy, cx = (w['top'] + w['bottom']) / 2, (w['x0'] + w['x1']) / 2
        ri = next((i for i in range(len(ys) - 1) if ys[i] < cy < ys[i + 1]), None)
        ci = next((j for j in range(len(xs) - 1) if xs[j] < cx < xs[j + 1]), None)
        if ri is None or ci is None: disari.append(w); continue
        hucre[ri][ci].append(w)
    return xs, ys, [[bosluk(" ".join(satirla(c))) for c in r] for r in hucre], disari

def sayi(s, f=int):
    s = s.strip()
    return None if s in ("", "--") else f(s)

KOD = re.compile(r"^\d{9}$")

def kontenjan():
    out = []
    with pdfplumber.open(RAW / "dus2026_1_ek_kontenjan.pdf") as pdf:
        L("kontenjan sayfa", len(pdf.pages))
        for pi, page in enumerate(pdf.pages):
            xs, ys, rows, disari = izgara(page)
            L("kontenjan s%d sutun=%d satir=%d" % (pi, max(len(xs) - 1, 0), max(len(ys) - 1, 0)))
            for r in rows:
                if not any(r): continue
                if len(r) != 9: L("  9 sutun degil", r); continue
                if not KOD.match(r[0]):
                    L("  kodsuz satir (baslik?)", r); continue
                out.append(dict(donem=DONEM, kod=r[0], tur=r[1], il=r[2], kurum=r[3], dal=r[4], puanTuru=r[5],
                                genel=sayi(r[6]), ybu=sayi(r[7]), ozel=[int(x) for x in re.findall(r"\d+", r[8])]))
            for w in disari:
                if w['top'] > 85: L("  tablo disi", pi, round(w['top'], 1), round(w['x0'], 1), w['text'])
    return out

def sonuc(DONEM, dosya):
    out = []
    fl = lambda s: float(s.replace(",", "."))
    with pdfplumber.open(RAW / dosya) as pdf:
        L("sonuc sayfa", len(pdf.pages))
        for pi, page in enumerate(pdf.pages):
            xs, ys, rows, disari = izgara(page)
            L("sonuc s%d sutun=%d satir=%d" % (pi, max(len(xs) - 1, 0), max(len(ys) - 1, 0)))
            for r in rows:
                if not any(r): continue
                if len(r) != 8: L("  8 sutun degil", r); continue
                if not KOD.match(r[0]):
                    L("  kodsuz satir (baslik?)", r); continue
                y = r[4]
                out.append(dict(donem=DONEM, kod=r[0], ad=r[1], kontenjanTuru=r[2], kontenjan=sayi(r[3]),
                                yerlesen=sayi(y.replace("*", "")), birlikte="*" in y, bos=sayi(r[5]),
                                enKucuk=sayi(r[6], fl), enBuyuk=sayi(r[7], fl)))
            for w in disari:
                if w['top'] > 85: L("  tablo disi", pi, round(w['top'], 1), round(w['x0'], 1), w['text'])
    return out

def notlar():
    with pdfplumber.open(RAW / "dus2026_1_ek_tercih_kilavuzu.pdf") as pdf:
        page = pdf.pages[1]
        H = page.height
        ws = page.extract_words()
    baslik = [w for w in ws if "Açıklamalar" in w['text']]
    ust = max(w['bottom'] for w in baslik) + 2 if baslik else 90
    alt = H - 70  # sayfa numarası / alt bilgi
    gov = [w for w in ws if ust < w['top'] < alt]
    L("notlar ust=%.1f alt=%.1f; disarida kalan:" % (ust, alt), [w['text'] for w in ws if not (ust < w['top'] < alt) and w['top'] > ust])
    etiket = []
    for w in gov:
        if w['text'] == "Bk." and w['x0'] < 115:
            n = [x for x in gov if abs(x['top'] - w['top']) < 2 and w['x1'] < x['x0'] < 115]
            if len(n) != 1: L("  etiket numarasi belirsiz", w['top'], [x['text'] for x in n]); continue
            etiket.append((w['top'], n[0]['text']))
    etiket.sort()
    solx = 115
    sol_artik = [w['text'] for w in gov if w['x0'] < solx and w['text'] != "Bk." and not any(abs(w['top'] - t) < 2 for t, _ in etiket)]
    if sol_artik: L("  sol sutun artik", sol_artik)
    res = {}
    for k, (t, n) in enumerate(etiket):
        t0 = t - 3
        t1 = etiket[k + 1][0] - 3 if k + 1 < len(etiket) else 1e9
        body = [w for w in gov if w['x0'] >= solx and t0 <= w['top'] < t1]
        if n in res: L("  tekrarlanan etiket", n)
        res[n] = bosluk(" ".join(satirla(body)))
    onceki = [w['text'] for w in gov if w['x0'] >= solx and etiket and w['top'] < etiket[0][0] - 3]
    if onceki: L("  ilk etiketten once sag sutun", onceki)
    return res

# 2025/2 ek yerleştirmede yalnız sonuç belgesi var (Yenileme 21)
P, N = kontenjan(), notlar()
S = sonuc("2026-1", "dus2026_1_ek_en_kucuk_buyuk.pdf") + sonuc("2025-2", "dus2025_2_ek_en_kucuk_buyuk.pdf")
L("ekProgramlar", len(P), "ekSonuclar", len(S), "ekNotlar", sorted(N, key=int))
json.dump({"ekProgramlar": P, "ekSonuclar": S, "ekNotlar": {DONEM: N}},
          open(B / "ikinci_okuma_ek.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
log.close()
