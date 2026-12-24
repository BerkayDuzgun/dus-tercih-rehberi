import { test } from "node:test";
import assert from "node:assert/strict";
import { PROGRAMLAR, PROGRAM, IL_SAYFALARI } from "../src/lib/veri";
import { yon, slugla, ilAdi } from "../src/lib/dus";

test("her program kalıcı ve benzersiz bir ad adresi taşır, kod içermez", () => {
  assert.equal(PROGRAM.size, PROGRAMLAR.length);
  for (const p of PROGRAMLAR) assert.match(p.slug, /^[a-z0-9]+(-[a-z0-9]+)*$/), assert.doesNotMatch(p.slug, /\d{9}/);
});
test("2026 tablolarındaki her kod bir varlığa düşer", () => {
  const n = PROGRAMLAR.reduce((a, p) => a + (p.kontenjanlar["2026-2"] ? 1 : 0), 0);
  assert.ok(n >= 430, `2026-2 varlık ${n}`);
});
test("Gülhane 2025 satırları eşleştirilmez", () => {
  for (const p of PROGRAMLAR.filter((p) => /Gülhane/i.test(p.kurum))) {
    assert.equal(p.sonuclar["2025-1"], undefined);
    assert.equal(p.sonuclar["2025-2"], undefined);
  }
});
test("yön: ±0,5 içinde sınırda", () => {
  assert.equal(yon(60, 60.3), "sinirda");
  assert.equal(yon(61, 60.3), "ustunde");
  assert.equal(yon(59, 60.3), "altinda");
  assert.equal(yon(60, null), null);
});
test("il ve adres biçimi", () => {
  assert.equal(ilAdi("KAHRAMAN MARAŞ"), "Kahramanmaraş");
  assert.equal(ilAdi("Afyon"), "Afyonkarahisar");
  assert.equal(ilAdi("İSTANBUL"), "İstanbul");
  assert.equal(slugla("Çocuk Diş Hekimliği"), "cocuk-dis-hekimligi");
  assert.ok(IL_SAYFALARI.length > 20);
});
