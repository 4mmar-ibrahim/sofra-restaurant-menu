"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Lock,
  Eye,
  EyeOff,
  ArrowLeft,
  AlertCircle,
  ShieldCheck,
  ExternalLink,
} from "lucide-react";
import { loginWithCredentials } from "@/lib/services/auth-service";
import { useToast } from "@/components/ui/toast";
import { isSupabaseConfigured } from "@/lib/supabase/client";

export function AdminLoginView() {
  const router = useRouter();
  const { showToast } = useToast();

  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const configured = isSupabaseConfigured();
  const [email, setEmail] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const cleanPassword = password.trim();
    if (!cleanPassword) {
      setErrorMessage("يرجى إدخال كلمة مرور الحساب للمتابعة");
      return;
    }

    setIsLoading(true);

    try {
      const result = await loginWithCredentials({
        email,
        password: cleanPassword,
      });

      setIsLoading(false);

      if (result.success && result.user) {
        showToast({
          title: "تم التحقق بنجاح",
          description: `مرحباً بك مجدداً، ${result.user.name}`,
          type: "success",
        });
        router.replace("/admin/dashboard");
      } else {
        setErrorMessage(
          result.error || "كلمة المرور غير صحيحة. يرجى التأكد والمحاولة مرة أخرى."
        );
      }
    } catch {
      setIsLoading(false);
      setErrorMessage("حدث خطأ أثناء محاولة تسجيل الدخول. يرجى المحاولة لاحقاً.");
    }
  };

  return (
    <div className="w-full max-w-md mx-auto space-y-6">
      {/* SaaS Card */}
      <div className="bg-white dark:bg-[#0a192f] rounded-3xl border border-slate-200/90 dark:border-slate-800 shadow-xl overflow-hidden transition-all">
        {/* Brand Header */}
        <div className="pt-8 pb-6 px-6 sm:px-8 text-center border-b border-slate-100 dark:border-slate-800/80 bg-gradient-to-b from-[#0f305b]/5 via-transparent to-transparent dark:from-[#0f305b]/20">
          {/* Logo with link or container */}
          <div className="inline-flex items-center justify-center mb-4 transition-transform hover:scale-105">
            <Link href="/" className="inline-flex items-center gap-2 select-none" aria-label="سفرة | Sofra">
              <div className="w-12 h-12 rounded-2xl bg-[#d97706] flex items-center justify-center text-white font-black text-xl shadow-md">
                🍽️
              </div>
              <div className="flex flex-col text-right">
                <span className="text-xl font-black text-[#d97706] dark:text-white">سفرة</span>
                <span className="text-[10px] font-bold text-slate-400">إدارة المطعم والمنيو</span>
              </div>
            </Link>
          </div>

          <div className="space-y-1">
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
              بوابة تسجيل دخول الإدارة
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
              سفرة | حساب الإدارة
            </p>
          </div>

          {/* Security badge pill */}
          <div className="mt-4 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#18b2ca]/10 border border-[#18b2ca]/20 text-[#0e7b8c] dark:text-[#18b2ca] text-[11px] font-bold">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>جلسة دخول مشفرة ومحمية (256-Bit SSL)</span>
          </div>
        </div>

        {/* Card Content & Password-Only Form */}
        <div className="p-6 sm:p-8 space-y-5">
          {/* Error Message Display */}
          {errorMessage && (
            <div className="p-3.5 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-300 text-xs font-bold flex items-start gap-2.5 animate-in fade-in">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span className="leading-relaxed flex-1">{errorMessage}</span>
            </div>
          )}

          {/* Password-Only Form */}
          {!configured && <p role="status" className="mb-4 text-sm text-amber-700 dark:text-amber-300">اضبط اتصال Supabase لتسجيل دخول الإدارة.</p>}
          <form onSubmit={handleLogin} className="space-y-4">
              <label className="block space-y-2 text-sm font-bold text-slate-700 dark:text-slate-200">
                <span>البريد الإلكتروني</span>
                <input type="email" required autoComplete="username" dir="ltr" value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  className="block w-full rounded-xl border border-slate-300 bg-transparent px-3 py-2.5" />
              </label>
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="admin-password"
                  className="text-xs font-black text-slate-800 dark:text-slate-200 flex items-center gap-1.5"
                >
                  <Lock className="w-3.5 h-3.5 text-[#18b2ca]" />
                  <span>كلمة المرور الرئيسية</span>
                </label>
                <span className="text-[11px] font-medium text-slate-400 font-mono" dir="ltr">
                  Owner Authentication
                </span>
              </div>

              {/* Password Input with Visibility Toggle */}
              <div className="relative">
                <input
                  id="admin-password"
                  type={showPassword ? "text" : "password"}
                  dir="ltr"
                  required
                  autoFocus
                  placeholder="••••••••••••"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (errorMessage) setErrorMessage(null);
                  }}
                  className="w-full text-left font-mono text-sm px-4 py-3 pl-11 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#18b2ca] focus:border-transparent transition-all shadow-inner"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute left-3 top-1/2 -translate-y-1/2 p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors cursor-pointer"
                  title={showPassword ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"}
                  aria-label={showPassword ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"}
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4 text-[#ff7a00]" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>


            {/* Sign In Button */}
            <button
              type="submit"
              disabled={isLoading || !configured}
              className="w-full py-3.5 px-4 rounded-xl font-black text-sm text-white bg-gradient-to-r from-[#0f305b] via-[#12396b] to-[#0f305b] hover:from-[#133e75] hover:to-[#164786] border border-[#18b2ca]/30 shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2.5 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed group active:scale-[0.99]"
            >
              {isLoading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>جاري التحقق والدخول...</span>
                </>
              ) : (
                <>
                  <span>تسجيل الدخول للوحة الإدارة</span>
                  <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1 text-[#18b2ca]" />
                </>
              )}
            </button>
          </form>

        </div>
      </div>

      {/* Return to Public Catalog */}
      <div className="text-center pt-1">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-[#0f305b] dark:hover:text-[#18b2ca] transition-colors"
        >
          <span>العودة إلى المتجر والكتالوج العام</span>
          <ExternalLink className="w-3.5 h-3.5 text-[#ff7a00]" />
        </Link>
      </div>
    </div>
  );
}
export default AdminLoginView;
