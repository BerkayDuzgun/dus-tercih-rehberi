// Yenileme 19: 2027-DUS takvimi. Veri dosyasındaki tarihler ham ÖSYM takvim sayfasından yeniden okunup karşılaştırılır.
import assert from "node:assert/strict";
import test from "node:test";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { TAKVIM, aralik, kisaAralik } from "../src/lib/takvim.ts";

const HAM = readFileSync(TAKVIM.kaynak.dosya);
const ENT: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', nbsp: " " };
/** Etiketler " | " ile ayrılır; ardışık ayırıcılar teke iner */
const METIN = HAM.toString("utf8").replace(/<[^>]+>/g, " | ")
  .replace(/&(#x[\da-f]+|#\d+|[a-z]+);/gi, (m, e: string) =>
    e[0] !== "#" ? ENT[e] ?? m : String.fromCodePoint(e[1] === "x" || e[1] === "X" ? parseInt(e.slice(2), 16) : Number(e.slice(1))))
  .replace(/\s+/g, " ").replace(/( ?\| ?)+/g, " | ");

/** "07.09.2027" ya da "23.09.2027 10:00" → "2027-09-07" / "2027-09-23T10:00" */
const iso = (s: string) => { const m = s.match(/^(\d{2})\.(\d{2})\.(\d{4})(?: (\d{2}:\d{2}))?$/)!; return `${m[3]}-${m[2]}-${m[1]}${m[4] ? `T${m[4]}` : ""}`; };

test("ham kayıt SHA256SUMS ile aynı", () => {
  const ad = TAKVIM.kaynak.dosya.split("/").pop()!;
  const satir = readFileSync("data/raw/SHA256SUMS", "utf8").split("\n").find((l) => l.endsWith(`*${ad}`));
  assert.ok(satir, `${ad} SHA256SUMS'ta yok`);
  assert.equal(createHash("sha256").update(HAM).digest("hex"), satir.split(" ")[0]);
});

for (const a of TAKVIM.adimlar) {
  test(`${TAKVIM.sinav} ${a.ad}: ham sayfadaki tarihle aynı`, () => {
    const re = new RegExp(`${TAKVIM.sinav} \\| ${a.etiket} \\| (\\d{2}\\.\\d{2}\\.\\d{4}(?: \\d{2}:\\d{2})?)(?: \\| (\\d{2}\\.\\d{2}\\.\\d{4}(?: \\d{2}:\\d{2})?))? \\|`);
    // Aynı satır sayfada birden çok görünümde (kart, liste) tekrar eder; hepsi aynı olmalı
    const bulunan = new Set([...METIN.matchAll(new RegExp(re, "g"))].map((m) => `${iso(m[1]!)}|${m[2] ? iso(m[2]) : ""}`));
    assert.equal(bulunan.size, 1, `${a.etiket}: ${[...bulunan].join(", ") || "bulunamadı"}`);
    assert.equal([...bulunan][0], `${a.bas}|${a.bit ?? ""}`);
  });
}

test("gösterim biçimleri", () => {
  const [b, g, s] = TAKVIM.adimlar;
  assert.equal(aralik(b!), "07.09.2027 – 15.09.2027");
  assert.equal(aralik(g!), "23.09.2027 Perşembe (10.00–23.59)");
  assert.equal(aralik(s!), "24.10.2027 Pazar");
  assert.equal(kisaAralik(b!), "7–15 Eylül 2027");
  assert.equal(kisaAralik(g!), "23 Eylül 2027 Perşembe");
  assert.equal(kisaAralik(s!), "24 Ekim 2027 Pazar");
});
