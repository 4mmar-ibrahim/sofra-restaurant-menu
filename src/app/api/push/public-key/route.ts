import { NextResponse } from "next/server";
import { isWebPushConfigured } from "@/lib/push/server";

export async function GET() {
  return NextResponse.json({
    configured: isWebPushConfigured(),
    publicKey: process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY || null,
  });
}
