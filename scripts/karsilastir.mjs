// İki bağımsız okumayı alan alan karşılaştırır: node scripts/karsilastir.mjs <ikinci.json> [<ikinci_ek.json>]
import { readFileSync } from "node:fs";
const a = JSON.parse(readFileSync("public/data/dus.json", "utf8")), b = JSON.parse(readFileSync(process.argv[2], "utf8"));
const P = ["donem", "kod", "tur", "il", "kurum", "dal", "puanTuru", "genel", "ybu", "ozel"];
const S = ["donem", "kod", "ad", "kontenjanTuru", "kontenjan", "yerlesen", "birlikte", "bos", "enKucuk", "enBuyuk"];
let fark = 0, alan = 0;
const kars = (ad, x, y, anahtar, alanlar) => {
  const m = new Map(y.map((r) => [anahtar(r), r]));
  if (x.length !== y.length) { fark++; console.log(`${ad}: satır sayısı ${x.length} / ${y.length}`); }
  for (const r of x) {
    const s = m.get(anahtar(r));
    if (!s) { fark++; console.log(`${ad}: ikincide yok ${anahtar(r)}`); continue; }
    for (const f of alanlar) { alan++; if (JSON.stringify(r[f]) !== JSON.stringify(s[f])) { fark++; console.log(`${ad} ${anahtar(r)} ${f}: ${JSON.stringify(r[f])} / ${JSON.stringify(s[f])}`); } }
  }
};
kars("program", a.programlar, b.programlar, (r) => r.donem + " " + r.kod, P);
kars("sonuç", a.sonuclar, b.sonuclar, (r) => `${r.donem} ${r.kod} ${r.kontenjanTuru}`, S);
for (const [d, v] of Object.entries(a.donemler)) for (const [n, t] of Object.entries(v.notlar ?? {})) { alan++; if (b.notlar?.[d]?.[n] !== t) { fark++; console.log(`not ${d}/${n}:\n  ${t}\n  ${b.notlar?.[d]?.[n]}`); } }
if (process.argv[3]) {
  const e = JSON.parse(readFileSync(process.argv[3], "utf8"));
  kars("ek program", a.ekProgramlar, e.ekProgramlar, (r) => r.donem + " " + r.kod, P);
  kars("ek sonuç", a.ekSonuclar, e.ekSonuclar, (r) => `${r.donem} ${r.kod} ${r.kontenjanTuru}`, S);
  const ena = Object.entries(a.donemler).flatMap(([d, v]) => Object.entries(v.ekNotlar ?? {}).map(([n, t]) => [d, n, t]));
  for (const [d, n, t] of ena) { alan++; if (e.ekNotlar?.[d]?.[n] !== t) { fark++; console.log(`ek not ${d}/${n}:\n  ${t}\n  ${e.ekNotlar?.[d]?.[n]}`); } }
  const enb = Object.values(e.ekNotlar ?? {}).reduce((s, v) => s + Object.keys(v).length, 0);
  if (ena.length !== enb) { fark++; console.log(`ek not sayısı ${ena.length} / ${enb}`); }
  console.log(`ek yerleştirme: ${a.ekProgramlar.length} program + ${a.ekSonuclar.length} sonuç satırı + ${ena.length} not`);
}
const nb = Object.values(b.notlar ?? {}).reduce((s, v) => s + Object.keys(v).length, 0), na = Object.values(a.donemler).reduce((s, v) => s + Object.keys(v.notlar ?? {}).length, 0);
if (na !== nb) { fark++; console.log(`not sayısı ${na} / ${nb}`); }
console.log(`karşılaştırma: ${a.programlar.length} program + ${a.sonuclar.length} sonuç satırı + ${na} not, ${alan} alan; ${fark} fark`);
process.exit(fark ? 1 : 0);
