import { test } from "node:test";
import assert from "node:assert/strict";
import { BELGELER, yayimTarihi, yayimYaz } from "../src/lib/veri.ts";
import YAYIM from "../src/veri/yayim.json" with { type: "json" };

test("yayım: her sonuç ve kontenjan belgesinin kaydı var, tarihler geçerli", () => {
  const t = YAYIM.tarihler as Record<string, Record<string, { tarih: string | null; duyuru?: string }>>;
  for (const b of BELGELER.filter((x) => ["sonuc", "kontenjan", "ekSonuc", "ekKontenjan"].includes(x.rol)))
    assert.ok(t[b.donem]?.[b.rol], `${b.donem} ${b.rol} için yayım kaydı yok`);
  for (const [d, r] of Object.entries(t)) for (const [rol, k] of Object.entries(r)) {
    if (k.tarih == null) continue;
    assert.match(k.tarih, /^20\d\d-\d\d-\d\d$/, `${d} ${rol}`);
    assert.ok(k.tarih <= YAYIM.kaynak.okundu, `${d} ${rol} gelecekte`);
    assert.ok(k.duyuru?.startsWith("https://osym.gov.tr/"), `${d} ${rol}: tarihi olan kaydın ÖSYM duyuru adresi olmalı`);
    // Yayım dönem yılında ya da (ek yerleştirme gibi) en geç ertesi yıl
    assert.ok(Number(k.tarih.slice(0, 4)) - Number(d.slice(0, 4)) <= (rol.startsWith("ek") ? 1 : 0), `${d} ${rol}: dönem yılıyla uyumsuz`);
  }
  assert.equal(yayimYaz(yayimTarihi("2026-2", "sonuc")), "24 Aralık 2026");
  assert.equal(yayimYaz(yayimTarihi("2025-1", "sonuc")), "—");
});
