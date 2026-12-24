/**
 * Diş Uzman Yolu amblemi: iki köklü bir azı dişi silueti ve tacın üzerinden yukarı doğru kıvrılan bir yol.
 * Favicon ve uygulama ikonları (public/favicon.svg, icon-*.png, apple-touch-icon.png, kisayol-*.png, og-v1.png)
 * bu geometrinin aynısını kullanır (scripts/kimlik.cjs): burayı değiştirirsen o dosyaları yeniden üret.
 */
export const AMBLEM_VIEWBOX = "0 0 32 32";
export const DIS_YOLU = "M8 8C8 4.7 11 3.6 13.6 4.7L16 5.7L18.4 4.7C21 3.6 24 4.7 24 8C24 11.4 23 13.9 22.3 17.3C21.6 21.2 21 27.5 18.9 27.5C17.2 27.5 17.4 21.8 16 21.8C14.6 21.8 14.8 27.5 13.1 27.5C11 27.5 10.4 21.2 9.7 17.3C9 13.9 8 11.4 8 8Z";
export const YOL_YOLU = "M10.2 15.6C13.6 15.9 17.6 14.4 21.4 10.2";

const RENK = {
  acik: { dis: "#9D174D", yol: "#C3DE94" },
  koyu: { dis: "#FDF9F7", yol: "#3F6212" },
} as const;

type Ozellik = {
  surum?: "tam" | "amblem";
  zemin?: "acik" | "koyu";
  className?: string;
  /** Yanında zaten "Diş Uzman Yolu" yazan yerlerde ekran okuyucudan gizler */
  dekoratif?: boolean;
};

export function Amblem({ zemin, className }: { zemin: "acik" | "koyu"; className?: string }) {
  const r = RENK[zemin];
  return (
    <svg viewBox={AMBLEM_VIEWBOX} aria-hidden="true" focusable="false" className={className}>
      <path d={DIS_YOLU} fill={r.dis} />
      <path d={YOL_YOLU} fill="none" stroke={r.yol} strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

export function BrandLogo({ surum = "tam", zemin = "acik", className, dekoratif = false }: Ozellik) {
  const erisim = dekoratif ? { "aria-hidden": true as const } : { role: "img", "aria-label": "Diş Uzman Yolu" };
  if (surum === "amblem") {
    return (
      <span {...erisim} className={`inline-block shrink-0 ${className ?? "size-8"}`}>
        <Amblem zemin={zemin} className="block size-full" />
      </span>
    );
  }
  const koyu = zemin === "koyu";
  return (
    <span {...erisim} className={`inline-flex items-center gap-2 ${className ?? ""}`}>
      <Amblem zemin={zemin} className="block size-8 shrink-0" />
      <span className={`text-[19px] leading-none font-extrabold tracking-[-0.02em] whitespace-nowrap ${koyu ? "text-[#FDF9F7]" : "text-gul"}`}>
        Diş Uzman Yolu
      </span>
    </span>
  );
}
