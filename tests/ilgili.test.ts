import { test } from "node:test";
import assert from "node:assert/strict";
import { ILGILI_SINIR, ilgiliProgramlar, type IlgiliAday } from "../src/lib/ilgili.ts";
import { PROGRAMLAR, ince, sonSonuc } from "../src/lib/veri.ts";

const a = (slug: string, kurum: string, il: string, dal: IlgiliAday["dal"], enKucuk: number | null, o: Partial<IlgiliAday> = {}): IlgiliAday =>
  ({ slug, kurum, il, dal, yabanci: false, son: { donem: "2026-2", enKucuk }, dizinde: true, ...o });

const P = a("p", "K1", "Ankara", "ortodonti", 60);
const TUM = [
  P,
  a("p-ybu", "K1", "Ankara", "ortodonti", 58, { yabanci: true }),
  a("k1-endo", "K1", "Ankara", "endodonti", 55),
  a("k1-cerr", "K1", "Ankara", "cerrahi", 54),
  a("k1-pedo", "K1", "Ankara", "pedodonti", 53),
  a("k2-orto", "K2", "Ankara", "ortodonti", 62),
  a("k3-orto", "K3", "Ankara", "ortodonti", null),
  a("ince", "K4", "Ankara", "ortodonti", 61, { dizinde: false }),
  a("iz-1", "K5", "İzmir", "ortodonti", 59.9),
  a("iz-2", "K6", "İzmir", "ortodonti", 70),
  a("br-1", "K7", "Bursa", "ortodonti", 60.2),
  a("br-eski", "K8", "Bursa", "ortodonti", 60, { son: { donem: "2025-1", enKucuk: 60 } }),
  a("ko-1", "K9", "Konya", "ortodonti", 50),
  a("ko-2", "K10", "Konya", "ortodonti", 45),
];

test("ilgili: gruplar, sıralar ve sınırlar", () => {
  const r = ilgiliProgramlar(P, TUM);
  assert.deepEqual(r.kurum.map((x) => x.slug), ["p-ybu", "k1-cerr", "k1-pedo"], "önce aynı dalın öbür kontenjanı, sonra dal sırası");
  assert.deepEqual(r.il.map((x) => x.slug), ["k2-orto", "k3-orto"], "aynı il ve dal; ince sayfa yok, puansız sonda");
  // Kalan 3 yer: aynı dönemde puanı en yakın olanlar: 59,9 (0,1), 60,2 (0,2), sonra 70 ile 50 eşit uzaklıkta -> ad sırası; eski dönem (2025/1, 60) aynı dönemdekilerden sonra gelir
  assert.deepEqual(r.yakin.map((x) => x.slug), ["iz-1", "br-1", "iz-2"]);
  const hepsi = [...r.kurum, ...r.il, ...r.yakin].map((x) => x.slug);
  assert.ok(hepsi.length <= ILGILI_SINIR.toplam);
  assert.equal(new Set(hepsi).size, hepsi.length, "yinelenen yok");
  assert.ok(!hepsi.includes("p") && !hepsi.includes("ince"));
});

test("ilgili: puanı olmayan programa yakın puanlı grup çıkmaz", () => {
  const r = ilgiliProgramlar({ ...P, son: null }, TUM);
  assert.equal(r.yakin.length, 0);
});

test("ilgili: gerçek veride her program için belirlenimci ve sınırlı", () => {
  const ad = PROGRAMLAR.map((x) => { const s = sonSonuc(x); return { slug: x.slug, kurum: x.kurum, il: x.il, dal: x.dal, yabanci: x.yabanci, son: s ? { donem: s.donem, enKucuk: s.enKucuk } : null, dizinde: !ince(x) }; });
  const ters = [...ad].reverse();
  for (const p of ad) {
    const r = ilgiliProgramlar(p, ad), t = ilgiliProgramlar(p, ters);
    const s = (o: typeof r) => [...o.kurum, ...o.il, ...o.yakin].map((x) => x.slug);
    assert.deepEqual(s(r), s(t), `${p.slug}: girdi sırası sonucu değiştirmemeli`);
    assert.ok(s(r).length <= ILGILI_SINIR.toplam);
  }
});
