import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";
import { MENU, PAGES, pageMeta } from "../src/lib/site.ts";

const sayfaDosyasi = (p: string) => `src/app${p === "/" ? "" : p.replace(/\/$/, "")}/page.tsx`;

test("site haritasındaki ve menüdeki her adresin sayfası var", () => {
  for (const p of [...PAGES, ...MENU.map((m) => m.href)]) assert.ok(existsSync(sayfaDosyasi(p)), p);
});
test("pageMeta: canonical ve og adresi aynı yol", () => {
  const m = pageMeta("Başlık", "Açıklama", "/sss/");
  assert.equal(m.alternates?.canonical, "http://localhost:3000/sss/");
  assert.equal((m.openGraph as { url: string }).url, "http://localhost:3000/sss/");
});
test("manifest ve kimlik dosyaları var; manifest yalnız var olan görsellere bağlanır", () => {
  for (const f of ["favicon.svg", "favicon.ico", "favicon-48.png", "icon-192.png", "icon-512.png", "icon-maskable-512.png", "apple-touch-icon.png", "kisayol-hesapla.png", "kisayol-tercihlerim.png", "og-v1.png"])
    assert.ok(existsSync(`public/${f}`), f);
  const m = readFileSync("src/app/manifest.ts", "utf8");
  for (const [, f] of m.matchAll(/\$\{b\}\/([\w./-]+\.png)/g)) assert.ok(existsSync(`public/${f}`), f!);
});
test("kodda kişisel e-posta ya da reklam kimliği yok", () => {
  for (const f of ["src/lib/site.ts", "src/app/iletisim/page.tsx", ".env.example"]) {
    const t = readFileSync(f, "utf8");
    assert.ok(!/[\w.-]+@[\w-]+\.(com|net|org|tr)/.test(t.replace(/iletisim@<alan adı>/g, "")), f);
    assert.ok(!/ca-pub-\d{6,}/.test(t), f);
  }
});
