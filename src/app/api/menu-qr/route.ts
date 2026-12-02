import QRCode from "qrcode";

export async function GET(request: Request) {
  const requestUrl = new URL(request.url);
  const productionHost = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  const menuUrl = new URL("/menu", productionHost ? `https://${productionHost}` : requestUrl.origin);
  const table = requestUrl.searchParams.get("table")?.trim();
  if (table && table.length > 30) return new Response(null, { status: 400 });
  if (table) menuUrl.searchParams.set("table", table);
  const svg = await QRCode.toString(menuUrl.href, {
    type: "svg",
    errorCorrectionLevel: "M",
    margin: 4,
    color: { dark: "#16110D", light: "#FFFFFF" },
  });

  return new Response(svg, {
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
