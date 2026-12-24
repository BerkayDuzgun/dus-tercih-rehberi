# Bağımsız ikinci okuma (DATA_SOURCES.md): ilk ayrıştırıcının kodunu görmeden, kelime koordinatları + tablo çizgisi ızgarasıyla.
# Çalıştırma (depo kökünden): py -3 -B data/dogrulama/ikinci_okuma.py  → data/dogrulama/ikinci_okuma.json
import sys, re, json, pdfplumber
from pathlib import Path
B = Path(__file__).resolve().parent
R = str(B.parent / "raw") + "/"
log = open(B / "ikinci_okuma.log", "w", encoding="utf-8")
def L(*a): print(*a, file=log)

def dedupe(vals, tol=2.0):
    vals = sorted(vals); out = []
    for v in vals:
        if not out or v - out[-1] > tol: out.append(v)
    return out

def grid_rows(page):
    hs = [r for r in page.rects if (r['bottom']-r['top']) < 1.5 and (r['x1']-r['x0']) > 300]
    vs = [r for r in page.rects if (r['x1']-r['x0']) < 1.5 and (r['bottom']-r['top']) > 30]
    # also lines if any
    for l in page.lines:
        if abs(l['top']-l['bottom']) < 1 and (l['x1']-l['x0'])>300: hs.append(l)
        if abs(l['x0']-l['x1']) < 1 and (l['bottom']-l['top'])>30: vs.append(l)
    ys = dedupe([(r['top']+r['bottom'])/2 for r in hs])
    xs = dedupe([(r['x0']+r['x1'])/2 for r in vs])
    words = page.extract_words(keep_blank_chars=False, use_text_flow=False, extra_attrs=[])
    rows = []
    stray = []
    for i in range(len(ys)-1):
        cells = [[] for _ in range(len(xs)-1)]
        rows.append((ys[i], ys[i+1], cells))
    for w in words:
        cy = (w['top']+w['bottom'])/2; cx = (w['x0']+w['x1'])/2
        ri = next((i for i,(a,b,_) in enumerate(rows) if a < cy < b), None)
        ci = next((j for j in range(len(xs)-1) if xs[j] < cx < xs[j+1]), None)
        if ri is None or ci is None: stray.append(w); continue
        rows[ri][2][ci].append(w)
    def celltext(ws):
        if not ws: return ""
        ws = sorted(ws, key=lambda w: (w['top'], w['x0']))
        lines = []
        for w in ws:
            if lines and abs(w['top'] - lines[-1][0]['top']) < 3: lines[-1].append(w)
            else: lines.append([w])
        return " ".join(" ".join(x['text'] for x in sorted(l, key=lambda w: w['x0'])) for l in lines).strip()
    out = [[celltext(c) for c in cells] for (_,_,cells) in rows]
    return xs, ys, out, stray

def num(s, f=int):
    s = s.strip()
    if s == "" : return None
    if s == "--": return None
    return f(s)

CODE = re.compile(r"^\d{9}$")

def kontenjan(fn, donem):
    recs = []
    with pdfplumber.open(R+fn) as pdf:
        for pi, page in enumerate(pdf.pages):
            xs, ys, rows, stray = grid_rows(page)
            if len(xs)-1 != 9: L(fn, pi, "kolon sayisi", len(xs)-1); 
            for r in rows:
                if not any(r): continue
                if not CODE.match(r[0]):
                    if r[0].startswith("Kodu") or "Kontenjan" in " ".join(r): continue
                    L(fn, pi, "kodsuz satir", r); continue
                oz = r[8].strip()
                ozel = [int(x) for x in re.split(r"\s*,\s*|\s+", oz) if x] if oz else []
                recs.append(dict(donem=donem, kod=r[0], tur=r[1] or None, il=r[2] or None, kurum=r[3] or None,
                    dal=r[4] or None, puanTuru=r[5] or None, genel=num(r[6]), ybu=num(r[7]), ozel=ozel))
            for w in stray:
                if w['top'] > 60 and not re.fullmatch(r"\d+", w['text']): L(fn, pi, "tablo disi", round(w['top']), w['text'])
    return recs

def sonuc(fn, donem):
    recs = []
    with pdfplumber.open(R+fn) as pdf:
        for pi, page in enumerate(pdf.pages):
            xs, ys, rows, stray = grid_rows(page)
            if len(xs)-1 != 8: L(fn, pi, "kolon sayisi", len(xs)-1)
            for r in rows:
                if not any(r): continue
                if not CODE.match(r[0]):
                    if r[0].startswith("Program"): continue
                    L(fn, pi, "kodsuz satir", r); continue
                y = r[4].strip()
                star = y.endswith("*")
                yv = num(y.rstrip("*"))
                fl = lambda s: float(s.replace(",", "."))
                recs.append(dict(donem=donem, kod=r[0], ad=r[1] or None, kontenjanTuru=r[2] or None,
                    kontenjan=num(r[3]), yerlesen=yv, birlikte=star, bos=num(r[5]),
                    enKucuk=num(r[6], fl), enBuyuk=num(r[7], fl)))
            for w in stray:
                if w['top'] > 80: L(fn, pi, "tablo disi", round(w['top']), round(w['x0']), w['text'])
    return recs

def notlar(fn):
    with pdfplumber.open(R+fn) as pdf:
        page = pdf.pages[1]
        ws = page.extract_words()
    ws = [w for w in ws if w['top'] > 95 and w['top'] < page.height - 70]
    ws.sort(key=lambda w: (round(w['top']), w['x0']))
    # labels
    labs = []
    for i, w in enumerate(ws):
        if w['text'] == "Bk." and w['x0'] < 110:
            n = next(x for x in ws if abs(x['top']-w['top']) < 2 and x['x0'] > w['x1'] and x['x0'] < 120)
            labs.append((w['top'], n['text']))
    labs.sort()
    res = {}
    for k, (t, n) in enumerate(labs):
        t0 = t - 3
        t1 = labs[k+1][0] - 3 if k+1 < len(labs) else 1e9
        body = [w for w in ws if w['x0'] >= 120 and t0 <= w['top'] < t1]
        # body may start slightly above label: tolerate (handled by -3)
        body.sort(key=lambda w: (w['top'], w['x0']))
        lines = []
        for w in body:
            if lines and abs(w['top']-lines[-1][0]['top']) < 3: lines[-1].append(w)
            else: lines.append([w])
        res[n] = " ".join(" ".join(x['text'] for x in sorted(l, key=lambda w: w['x0'])) for l in lines)
    leftover = [w['text'] for w in ws if w['x0'] < 120 and w['text'] != "Bk." and not any(abs(w['top']-t)<2 for t,_ in labs)]
    if leftover: L(fn, "notlar sol artik", leftover)
    return res

P = kontenjan("dus2026_1_kontenjan.pdf", "2026-1") + kontenjan("dus2026_2_kontenjan.pdf", "2026-2")
S = []
for fn, d in [("dus2025_1_en_kucuk_buyuk.pdf","2025-1"),("dus2025_2_en_kucuk_buyuk.pdf","2025-2"),("dus2026_1_en_kucuk_buyuk.pdf","2026-1"),("dus2026_2_en_kucuk_buyuk.pdf","2026-2")]:
    S += sonuc(fn, d)
N = {"2026-1": notlar("dus2026_1_tercih_kilavuzu.pdf"), "2026-2": notlar("dus2026_2_tercih_kilavuzu.pdf")}
json.dump({"programlar": P, "sonuclar": S, "notlar": N}, open(B / "ikinci_okuma.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
log.close()
