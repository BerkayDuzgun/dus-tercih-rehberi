import { test } from "node:test";
import assert from "node:assert/strict";
import { adreslereCevir, kisaKod, paylasimOku, paylasimSorgusu } from "../src/lib/paylasim.ts";
import { TERCIH_SINIRI } from "../src/lib/dus.ts";
import { PROGRAMLAR } from "../src/lib/veri.ts";

const S = PROGRAMLAR.map((p) => p.slug);

test("paylaşım: kısa kodlar çakışmıyor ve 6 karakter", () => {
  const k = S.map(kisaKod);
  assert.equal(new Set(k).size, S.length, "iki programın kodu aynı: kod uzunluğunu artır");
  for (const x of k) assert.match(x, /^[0-9a-z]{6}$/);
  assert.equal(kisaKod(S[0]!), kisaKod(S[0]!), "aynı adres her zaman aynı kod");
});

test("paylaşım: 30 programlık bağlantı gidip geliyor, kısa kalıyor", () => {
  const l = S.slice(0, TERCIH_SINIRI);
  const q = paylasimSorgusu(l);
  assert.ok(q.length <= 3 + 7 * TERCIH_SINIRI, `sorgu ${q.length} karakter`);
  const g = paylasimOku(q)!;
  assert.equal(g.tur, "k");
  assert.deepEqual(adreslereCevir(g, S), l, "sıra korunur");
});

test("paylaşım: eski ?l= bağlantıları okunmaya devam eder", () => {
  const g = paylasimOku(`?l=${S[2]},${S[1]},${S[2]},bozuk adres`)!;
  assert.equal(g.tur, "l");
  assert.deepEqual(adreslereCevir(g, S), [S[2], S[1]], "yinelenen tek, bozuk atlanır");
  assert.equal(g.bozuk, 1);
});

test("paylaşım: bilinmeyen kod atlanır, sınırı aşan sayılır, paylaşım yoksa null", () => {
  const g = paylasimOku(`?k=${[...S.slice(0, TERCIH_SINIRI + 2).map(kisaKod), "zzzzzz", "ab"].join("-")}`)!;
  assert.equal(g.degerler.length, TERCIH_SINIRI);
  assert.equal(g.fazla, 3, "2 fazla program + 1 bilinmeyen ama geçerli biçimli kod");
  assert.equal(g.bozuk, 1);
  assert.equal(paylasimOku("?q=x"), null);
});
