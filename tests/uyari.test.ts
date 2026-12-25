import { test } from "node:test";
import assert from "node:assert/strict";
import { uyarilar, type Puanlar } from "../src/lib/uyari";
import type { ProgramOzet } from "../src/lib/dus";

const p = (s: string, e: number | null, ek: Partial<ProgramOzet> = {}): ProgramOzet => ({
  s, u: s, il: "Ankara", d: "endodonti", t: "uni", y: false, k: 1, kd: "2026-2",
  r: { e, b: e, n: 1, c: 1, x: false, d: "2026-2" }, o: false, g: [e, 0, 0, 0], ...ek,
});
const K = (x: number | null, t: number | null = null): Puanlar => ({ K: x, T: t });
const turler = (l: ProgramOzet[], pu: Puanlar) => uyarilar(l, pu).map((u) => u.tur);

test("boş liste: uyarı yok", () => assert.deepEqual(uyarilar([], K(60)), []));

test("sıra ters: rahat tercih, tabanı yüksek tercihin üstünde", () => {
  const u = uyarilar([p("a", 60), p("b", 64), p("c", 58)], K(63));
  const s = u.find((x) => x.tur === "sira-ters");
  assert.ok(s);
  assert.deepEqual(s.sira, [1, 2]);
  assert.match(s.kaynak, /5\.2 ve 5\.7/);
});

test("sıra doğru (tabanı yüksekten düşüğe): sıra uyarısı yok", () => {
  assert.ok(!turler([p("b", 64), p("a", 60), p("c", 58)], K(63)).includes("sira-ters"));
});

test("sınırdaki tercih (pay < 0,5) sıra uyarısı vermez; 'tabanın üstünde' verir", () => {
  assert.ok(!turler([p("a", 62.6), p("b", 64)], K(63)).includes("sira-ters"));
  assert.ok(turler([p("a", 62.4), p("b", 64)], K(63)).includes("sira-ters"));
});

test("sıra uyarısı tek: yalnız ilk rahat tercih için", () => {
  const u = uyarilar([p("a", 60), p("b", 61), p("c", 64)], K(63)).filter((x) => x.tur === "sira-ters");
  assert.equal(u.length, 1);
  assert.deepEqual(u[0]!.sira, [1, 2, 3]);
});

test("farklı puan türü ya da aday kümesi sıra karşılaştırmasına girmez", () => {
  assert.ok(!turler([p("a", 60), p("op", 66, { d: "oralpatoloji" })], K(63, 50)).includes("sira-ters"));
  assert.ok(!turler([p("a", 60), p("yu", 66, { y: true })], K(63)).includes("sira-ters"));
  assert.ok(!turler([p("a", 60), p("ic", 66, { t: "icisleri" })], K(63)).includes("sira-ters"));
});

test("yerleşen yok (taban null) sıra uyarısına girmez", () => {
  assert.ok(!turler([p("a", null), p("b", 64)], K(63)).includes("sira-ters"));
});

test("puan türü: Oral Patoloji için T girilmemiş", () => {
  const u = uyarilar([p("a", 60), p("op", 55, { d: "oralpatoloji" })], K(63));
  const t = u.find((x) => x.tur === "puan-turu");
  assert.ok(t);
  assert.deepEqual(t.sira, [2]);
  assert.match(t.metin, /T puanıyla/);
});

test("puan türü: yalnız T girilmiş, K dalları karşılaştırılamaz", () => {
  assert.ok(turler([p("a", 60)], K(null, 62)).includes("puan-turu"));
  assert.ok(!turler([p("a", 60)], K(null, null)).includes("puan-turu"), "hiç puan yoksa uyarı yok");
});

test("baraj: 45 altı", () => {
  const u = uyarilar([p("a", 60)], K(44.9));
  assert.ok(u.some((x) => x.tur === "baraj" && /5\.5/.test(x.kaynak)));
  assert.ok(!turler([p("a", 60)], K(45)).includes("baraj"));
});

test("baraj altı puan sıra uyarısı üretmez", () => {
  assert.ok(!turler([p("a", 40), p("b", 44)], K(44.9)).includes("sira-ters"));
});

test("kısıtlı kontenjanlar: yabancı uyruklu, İçişleri, MSB, MAP", () => {
  const u = uyarilar([p("a", 60, { y: true }), p("b", 50, { t: "icisleri" }), p("c", 50, { t: "msb" }), p("d", null, { t: "map" })], K(null));
  const k = u.filter((x) => x.tur === "kisitli");
  assert.equal(k.length, 4);
  assert.deepEqual(k[0]!.sira, [1]);
  assert.match(k[0]!.metin, /çift uyruklu/);
});

test("iddialı liste: hiçbir tercihte puan açıkça üstünde değil", () => {
  assert.ok(turler([p("a", 64), p("b", 63.2)], K(63)).includes("iddiali"));
  assert.ok(!turler([p("a", 64), p("b", 61)], K(63)).includes("iddiali"));
  assert.ok(!turler([p("a", 64)], K(null)).includes("iddiali"), "puan yoksa karşılaştırma yok");
  assert.ok(!turler([p("a", 64)], K(44)).includes("iddiali"), "baraj altında iddialı uyarısı yok (baraj uyarısı yeter)");
});

// Yenileme 19 (taze göz bulgusu): puan hiçbir programa yetmiyorsa "iddialı" demek ve var olmayan programı önermek yanıltıcı
test("hepsi tabanın altında: 'yetmiyor'; bütün listede yeten genel program yoksa ekleme önerilmez", () => {
  const tum = [p("a", 64), p("b", 61.782), p("yu", 50, { y: true }), p("msb", 50, { t: "msb" })];
  const u = uyarilar([p("a", 64), p("b", 61.782)], K(58), tum);
  const y = u.find((x) => x.tur === "yetmiyor");
  assert.ok(y);
  assert.ok(!u.some((x) => x.tur === "iddiali"));
  assert.match(y.metin, /en yakını 3,78 puan uzakta/);
  assert.match(y.metin, /açıkça yettiği genel kontenjanlı program yok; en düşük en küçük K puanı 61,782\./);
  assert.doesNotMatch(y.metin, /ekleyebilirsiniz/);
});

test("hepsi altında ama başka yeten genel program var: sayısıyla ekleme önerilir", () => {
  const tum = [p("a", 64), p("c", 55), p("d", 50), p("e", 57.8)];
  const y = uyarilar([p("a", 64)], K(58), tum).find((x) => x.tur === "yetmiyor");
  assert.ok(y);
  assert.match(y.metin, /açıkça yettiği 2 genel kontenjanlı program \(K\) var/);
});

test("son dönemde kadro yok: eski dönem uyarısı", () => {
  const u = uyarilar([p("a", 60), p("eski", 59, { kd: "2026-1" })], K(63)).find((x) => x.tur === "kadro-yok");
  assert.ok(u);
  assert.deepEqual(u.sira, [2]);
  assert.match(u.baslik, /2026\/2 döneminde kadro açılmamış/);
});
