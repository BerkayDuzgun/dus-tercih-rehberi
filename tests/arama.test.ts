// Yenileme 19 (taze göz bulgusu): Türkçe karaktersiz yazılan arama ("saglik") Türkçe adı ("Sağlık") bulmalı.
import assert from "node:assert/strict";
import test from "node:test";
import { aramaAnahtari as a } from "../src/lib/dus.ts";

test("Türkçe harf, büyük/küçük ve şapka farkı yok sayılır", () => {
  assert.equal(a("İstanbul Sağlık ve Teknoloji"), "istanbul saglik ve teknoloji");
  assert.equal(a("ISTANBUL SAGLIK"), a("istanbul sağlık"));
  assert.equal(a("Çene Cerrahisi"), "cene cerrahisi");
  assert.equal(a("Gülhane Diş Hekimliği"), "gulhane dis hekimligi");
  assert.equal(a("Âlî"), "ali");
  for (const k of a("agiz dis").split(" ")) assert.ok(a("Ağız, Diş ve Çene Radyolojisi").includes(k));
});
