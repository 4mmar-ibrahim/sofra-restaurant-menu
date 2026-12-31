import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { AdminLoginView } from "@/components/admin/AdminLoginView";
import { getStorefrontSettings } from "@/lib/supabase/storefront-settings";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getStorefrontSettings().catch(() => undefined);
  const name = settings?.general.restaurantName.ar;
  return {
    title: name ? `دخول الإدارة | ${name}` : "تسجيل دخول لوحة الإدارة",
    description: name ? `بوابة إدارة مطعم ${name}` : "بوابة تسجيل الدخول للوحة إدارة المطعم.",
  };
}

async function LoginContent() {
  await connection();
  const settings = await getStorefrontSettings().catch(() => undefined);
  return (
    <AdminLoginView
      restaurantName={settings?.general.restaurantName.ar}
      tagline={settings?.general.tagline?.ar}
      logoUrl={settings?.general.branding?.logoUrl}
    />
  );
}

export default function AdminLoginPage() {
  return (
    <Suspense fallback={<div className="h-[460px] rounded-3xl border border-white/10 bg-white/5 animate-pulse" />}>
      <LoginContent />
    </Suspense>
  );
}
