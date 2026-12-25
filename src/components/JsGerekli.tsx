import Link from "next/link";

/** JavaScript kapalıyken araç sayfalarında görünen not (Yenileme 21). Sunucuda çizilir; JS açıkken hiç görünmez. */
export function JsGerekli({ arac }: { arac: string }) {
  return (
    <noscript>
      {/* JS kapalıyken yalnız JS ile dolan yer tutucular ("yükleniyor") gizlenir */}
      <style>{".js-gerek{display:none!important}"}</style>
      <p className="kart my-4 text-[15px]" data-testid="js-gerekli">
        {arac} JavaScript gerektirir. Tarayıcınızda JavaScript&apos;i açarak kullanabilirsiniz. Programları JavaScript olmadan da inceleyebilirsiniz:{" "}
        <Link href="/dal/ortodonti/" className="font-semibold text-gul underline underline-offset-4">dallara göre</Link> ve{" "}
        <Link href="/il/ankara/" className="font-semibold text-gul underline underline-offset-4">illere göre</Link> program sayfaları; dal ve il bağlantıları aşağıda.
      </p>
    </noscript>
  );
}
