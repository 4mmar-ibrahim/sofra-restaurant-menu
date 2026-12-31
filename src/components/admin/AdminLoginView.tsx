"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import {
  Lock,
  Eye,
  EyeOff,
  ArrowLeft,
  AlertCircle,
  ShieldCheck,
  UtensilsCrossed,
  ChevronRight,
} from "lucide-react";
import { loginWithPasswordOnly } from "@/lib/services/auth-service";
import { useToast } from "@/components/ui/toast";
import { isSupabaseConfigured } from "@/lib/supabase/client";

interface AdminLoginViewProps {
  restaurantName?: string;
  tagline?: string;
  logoUrl?: string;
}

export function AdminLoginView({
  restaurantName,
  tagline,
  logoUrl,
}: AdminLoginViewProps) {
  const router = useRouter();
  const { showToast } = useToast();

  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const configured = isSupabaseConfigured();
  const displayName = restaurantName || "لوحة إدارة المطعم";

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const cleanPassword = password.trim();
    if (!cleanPassword) {
      setErrorMessage("يرجى إدخال كلمة المرور للمتابعة.");
      return;
    }

    setIsLoading(true);
    try {
      const result = await loginWithPasswordOnly(cleanPassword);
      setIsLoading(false);

      if (result.success && result.user) {
        showToast({
          title: "أهلاً بك في لوحة الإدارة",
          description: "تم تسجيل الدخول بنجاح.",
          type: "success",
        });
        router.replace("/admin/dashboard");
      } else {
        setErrorMessage(result.error || "كلمة المرور غير صحيحة.");
      }
    } catch {
      setIsLoading(false);
      setErrorMessage("حدث خطأ أثناء الاتصال. حاول مرة أخرى.");
    }
  };

  return (
    <div className="space-y-5">
      {/* Main Glass Card */}
      <div className="rounded-[2rem] border border-white/12 bg-[#161820]/85 backdrop-blur-2xl shadow-[0_24px_64px_-16px_rgba(0,0,0,0.8),inset_0_1px_0_rgba(255,255,255,0.1)] overflow-hidden">
        {/* Top gold/flame hairline */}
        <div className="h-1 w-full bg-gradient-to-r from-red-600 via-[#f5b301] to-red-600" />

        {/* Brand Identity Section */}
        <div className="px-6 pt-8 pb-6 sm:px-8 text-center space-y-4">
          <div className="relative mx-auto flex size-20 items-center justify-center overflow-hidden rounded-full border-2 border-[#f5b301]/50 bg-black/50 shadow-[0_0_32px_rgba(245,179,1,0.2)]">
            {logoUrl ? (
              <Image
                unoptimized
                src={logoUrl}
                alt={displayName}
                fill
                sizes="80px"
                className="object-cover"
              />
            ) : (
              <UtensilsCrossed className="size-8 text-[#f5b301]" />
            )}
          </div>

          <div className="space-y-1">
            <h1 className="text-2xl font-black tracking-tight text-white">
              {displayName}
            </h1>
            <p className="text-xs font-semibold text-[#ffd45c]">
              {tagline || "بوابة إدارة المنيو والطلبات"}
            </p>
          </div>

          <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1 text-[11px] font-bold text-emerald-300">
            <ShieldCheck className="size-3.5 shrink-0" />
            <span>دخول محمي لإدارة المطعم</span>
          </div>
        </div>

        {/* Password-Only Form */}
        <div className="px-6 pb-8 sm:px-8 space-y-5">
          {!configured && (
            <div
              role="status"
              className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-3 text-center text-xs font-bold text-amber-200"
            >
              اضبط اتصال Supabase أولاً لتسجيل الدخول.
            </div>
          )}

          {errorMessage && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-2xl border border-red-500/35 bg-red-500/12 p-3.5 text-xs font-bold text-red-200 animate-in fade-in"
            >
              <AlertCircle className="mt-0.5 size-4 shrink-0 text-red-400" />
              <span className="leading-relaxed">{errorMessage}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-5">
            <div className="space-y-2">
              <label
                htmlFor="admin-password"
                className="flex items-center gap-1.5 text-xs font-bold text-stone-200"
              >
                <Lock className="size-3.5 text-[#f5b301]" />
                <span>كلمة مرور الإدارة</span>
              </label>

              <div className="relative">
                <input
                  id="admin-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  dir="ltr"
                  required
                  autoFocus
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (errorMessage) setErrorMessage(null);
                  }}
                  className="block w-full min-h-13 rounded-2xl border border-white/15 bg-black/35 px-4 py-3.5 pl-12 text-center font-mono text-base tracking-widest text-white placeholder:text-stone-500 transition-all focus:border-[#f5b301] focus:bg-black/50 focus:outline-none focus:ring-2 focus:ring-[#f5b301]/30"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute left-3 top-1/2 -translate-y-1/2 grid size-9 place-items-center rounded-xl text-stone-400 transition-colors hover:bg-white/10 hover:text-[#f5b301] cursor-pointer"
                  aria-label={showPassword ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"}
                >
                  {showPassword ? (
                    <EyeOff className="size-4" />
                  ) : (
                    <Eye className="size-4" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading || !configured}
              className="group flex min-h-13 w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-l from-[#f5b301] via-[#ffca2c] to-[#e09f00] px-5 py-3.5 text-sm font-black text-[#101116] shadow-[0_10px_28px_-8px_rgba(245,179,1,0.55)] transition-all hover:brightness-105 active:scale-[0.985] cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <>
                  <span className="size-4 rounded-full border-2 border-[#101116]/30 border-t-[#101116] animate-spin" />
                  <span>جاري التحقق...</span>
                </>
              ) : (
                <>
                  <span>دخول لوحة الإدارة</span>
                  <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-1" />
                </>
              )}
            </button>
          </form>
        </div>
      </div>

      {/* Back to Public Menu Link */}
      <div className="text-center">
        <Link
          href="/menu"
          className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs font-bold text-stone-300 backdrop-blur-md transition-colors hover:border-[#f5b301]/40 hover:text-[#ffd45c]"
        >
          <ChevronRight className="size-3.5" />
          <span>العودة إلى قائمة الطعام</span>
        </Link>
      </div>
    </div>
  );
}

export default AdminLoginView;
