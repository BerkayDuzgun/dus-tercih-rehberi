// Kimlik görselleri: favicon, uygulama ikonları, manifest kısayol simgeleri. Kullanım: node scripts/kimlik.cjs [önizleme klasörü]
// Amblem geometrisi src/components/BrandLogo.tsx ile aynı (DIS_YOLU, YOL_YOLU); orada değişirse burada da değiştir.
const fs = require("fs"), path = require("path"), sharp = require("sharp");
const P = path.join(__dirname, "..", "public");
const BORDO = "#9D174D", KREM = "#FDF9F7", ARDIC = "#3F6212";
const DIS = "M8 8C8 4.7 11 3.6 13.6 4.7L16 5.7L18.4 4.7C21 3.6 24 4.7 24 8C24 11.4 23 13.9 22.3 17.3C21.6 21.2 21 27.5 18.9 27.5C17.2 27.5 17.4 21.8 16 21.8C14.6 21.8 14.8 27.5 13.1 27.5C11 27.5 10.4 21.2 9.7 17.3C9 13.9 8 11.4 8 8Z";
const YOL = "M10.2 15.6C13.6 15.9 17.6 14.4 21.4 10.2";
// Diş kutusu x 8–24, y 3.6–27.5 → merkez (16, 15.55), yükseklik 23.9, köşegenin yarısı ≈ 14.4 birim
const amblem = (boy, yukseklik) => {
  const s = (yukseklik * boy) / 23.9, tx = boy / 2 - 16 * s, ty = boy / 2 - 15.55 * s;
  return `<g transform="translate(${tx} ${ty}) scale(${s})"><path d="${DIS}" fill="${KREM}"/><path d="${YOL}" fill="none" stroke="${ARDIC}" stroke-width="2.2" stroke-linecap="round"/></g>`;
};
const kare = (boy, oran, rx = 0) => `<svg xmlns="http://www.w3.org/2000/svg" width="${boy}" height="${boy}" viewBox="0 0 ${boy} ${boy}"><rect width="${boy}" height="${boy}" rx="${rx}" fill="${BORDO}"/>${amblem(boy, oran)}</svg>`;
const yaz = async (svg, ad, boy) => { await sharp(Buffer.from(svg)).resize(boy, boy).png({ compressionLevel: 9 }).toFile(path.join(P, ad)); console.log(ad, boy); };
// Kısayol simgeleri: bordo zemin, Lucide çizgi simgesi (krem), ardıç vurgu çizgisi (açık ardıç: bordo üzerinde görünür)
const VURGU = "#C3DE94";
const GLIF = {
  hesapla: `<rect width="16" height="20" x="4" y="2" rx="2"/><line x1="8" x2="16" y1="6" y2="6" stroke="${VURGU}"/><line x1="16" x2="16" y1="14" y2="18"/><path d="M16 10h.01"/><path d="M12 10h.01"/><path d="M8 10h.01"/><path d="M12 14h.01"/><path d="M8 14h.01"/><path d="M12 18h.01"/><path d="M8 18h.01"/>`,
  tercihlerim: `<path d="M10 12h11"/><path d="M10 18h11"/><path d="M10 6h11" stroke="${VURGU}"/><path d="M4 10h2"/><path d="M4 6h1v4"/><path d="M6 18H4c0-1 2-2 2-3s-1-1.5-2-1"/>`,
};
(async () => {
  await yaz(kare(512, 0.66), "icon-512.png", 512);
  await yaz(kare(192, 0.66), "icon-192.png", 192);
  await yaz(kare(180, 0.64), "apple-touch-icon.png", 180);
  // maskable: güvenli alan merkezden %40 yarıçaplı daire. Köşegen yarısı 14.4 birim → yarıçap %35 olacak ölçek
  const mOran = (0.35 * 23.9) / 14.4;
  await yaz(kare(512, mOran), "icon-maskable-512.png", 512);
  console.log("maskable amblem yarıçapı %", ((14.4 * mOran) / 23.9 * 100).toFixed(1), "(sınır 40)");
  const fav = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="8" fill="${BORDO}"/>${amblem(32, 0.82)}</svg>`;
  fs.writeFileSync(path.join(P, "favicon.svg"), fav);
  await yaz(fav, "favicon-48.png", 48);
  const png = await Promise.all([16, 32].map((b) => sharp(Buffer.from(fav)).resize(b, b).png().toBuffer()));
  const bas = Buffer.alloc(6); bas.writeUInt16LE(0, 0); bas.writeUInt16LE(1, 2); bas.writeUInt16LE(png.length, 4);
  let ofs = 6 + 16 * png.length;
  const girdi = png.map((b, i) => { const e = Buffer.alloc(16), s = [16, 32][i]; e[0] = s; e[1] = s; e.writeUInt16LE(1, 4); e.writeUInt16LE(32, 6); e.writeUInt32LE(b.length, 8); e.writeUInt32LE(ofs, 12); ofs += b.length; return e; });
  fs.writeFileSync(path.join(P, "favicon.ico"), Buffer.concat([bas, ...girdi, ...png])); console.log("favicon.ico 16,32");
  for (const [ad, g] of Object.entries(GLIF)) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96"><rect width="96" height="96" rx="24" fill="${BORDO}"/><g transform="translate(24 24) scale(2)" fill="none" stroke="${KREM}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${g}</g></svg>`;
    await yaz(svg, `kisayol-${ad}.png`, 96);
  }
  const on = process.argv[2];
  if (on) {
    fs.mkdirSync(on, { recursive: true });
    const daire = Buffer.from(`<svg width="512" height="512"><circle cx="256" cy="256" r="205" fill="#fff"/></svg>`);
    await sharp(path.join(P, "icon-maskable-512.png")).composite([{ input: daire, blend: "dest-in" }]).png().toFile(path.join(on, "maskable-daire.png"));
    const parca = await Promise.all(["icon-512.png", "favicon-48.png", "kisayol-hesapla.png", "kisayol-tercihlerim.png", "apple-touch-icon.png"].map((f) => sharp(path.join(P, f)).resize(96, 96).png().toBuffer()));
    await sharp({ create: { width: 560, height: 120, channels: 4, background: "#ffffff" } }).composite(parca.map((input, i) => ({ input, left: 10 + i * 110, top: 12 }))).png().toFile(path.join(on, "simgeler.png"));
  }
})();
