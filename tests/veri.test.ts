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

import { metaAciklama, metaBaslik } from "../src/lib/meta";
test("program başlıkları ≤60 ve benzersiz, açıklamalar ≤155", () => {
  const b = PROGRAMLAR.map(metaBaslik);
  for (const [i, t] of b.entries()) assert.ok(t.length <= 60, `${t.length}: ${t}`);
  assert.equal(new Set(b).size, b.length, "yinelenen başlık");
  for (const p of PROGRAMLAR) { const d = metaAciklama(p); assert.ok(d.length <= 155, `${d.length}: ${d}`); }
});

test("ek yerleştirme: 2026/1'de 4 program, ana sonuçtan ayrı", async () => {
  const { EK_PROGRAMLAR } = await import("../src/lib/veri");
  assert.equal(EK_PROGRAMLAR.length, 4);
  for (const p of EK_PROGRAMLAR) {
    const e = p.ek["2026-1"]!;
    assert.ok(e && p.kontenjanlar["2026-1"]?.kod === e.kod, "aynı dönem kodu");
    assert.notEqual(p.sonuclar["2026-1"]!.enKucuk, e.enKucuk, "ana en küçük puan ek puanla değişmedi");
  }
});

test("dal dönem özeti bütün belge satırlarını kapsar", async () => {
  const { dalDonemOzeti } = await import("../src/lib/veri");
  const { DALLAR, DONEMLER } = await import("../src/lib/dus");
  const veri = JSON.parse((await import("node:fs")).readFileSync("public/data/dus.json", "utf8"));
  const oz = DALLAR.map((d) => dalDonemOzeti(d.kod));
  DONEMLER.forEach((donem, i) => {
    const satir = veri.sonuclar.filter((s: { donem: string }) => s.donem === donem);
    assert.equal(oz.reduce((t, o) => t + o[i]!.satir, 0), satir.length, donem);
    assert.equal(oz.reduce((t, o) => t + o[i]!.kont, 0), satir.reduce((t: number, s: { kontenjan: number }) => t + s.kontenjan, 0), donem);
  });
});

test("2025/2 ek yerleştirme: 3 satır, hiçbiri programa bağlanmaz (rehber metni buna dayanır)", async () => {
  const { ekSatirlari } = await import("../src/lib/veri.ts");
  const l = ekSatirlari("2025-2");
  assert.equal(l.length, 3);
  assert.ok(l.every((s) => s.program === null));
  assert.equal(l.filter((s) => /gülhane/i.test(s.ad)).length, 2);
  assert.ok(l.some((s) => /ERCİYES/.test(s.ad) && /PROTETİK/.test(s.ad)));
});
