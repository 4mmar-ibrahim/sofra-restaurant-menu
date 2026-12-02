import { connection } from "next/server";
import { getStorefrontSettings } from "@/lib/supabase/storefront-settings";

const imageData = /^data:(image\/(?:png|jpeg|webp|gif|x-icon|vnd\.microsoft\.icon));base64,([A-Za-z0-9+/=]+)$/i;
const headers = { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" };

export async function GET(request: Request) {
  await connection();
  const { general } = await getStorefrontSettings();
  const candidates = [general.branding?.browserIconUrl, general.branding?.logoUrl, "/assets/brand/ar-logo.svg"];

  for (const candidate of candidates) {
    if (!candidate) continue;
    const data = imageData.exec(candidate);
    if (data) {
      return new Response(new Uint8Array(Buffer.from(data[2], "base64")), {
        headers: { ...headers, "Content-Type": data[1] },
      });
    }

    try {
      const url = new URL(candidate, request.url);
      if (url.origin === new URL(request.url).origin) {
        if (!url.pathname.startsWith("/assets/")) continue;
      } else if (!candidate.startsWith("https://") || url.protocol !== "https:") continue;
      return new Response(null, { status: 302, headers: { ...headers, Location: url.href } });
    } catch {
      continue;
    }
  }

  return new Response(null, { status: 404, headers });
}
