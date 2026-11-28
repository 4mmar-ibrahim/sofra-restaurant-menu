import QRCode from "qrcode";

export async function GET(request: Request) {
  const menuUrl = new URL("/menu", request.url);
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
