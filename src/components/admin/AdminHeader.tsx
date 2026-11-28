"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Bell, LogOut, ExternalLink, User, Menu, Globe } from "lucide-react";
import { initialRestaurant } from "@/data/defaults/restaurant";
import { getCurrentAdminUser, logoutAdmin } from "@/lib/services/auth-service";
import type { AdminUser } from "@/types";
import { useToast } from "@/components/ui/toast";
import { useAdminUiStore } from "@/lib/stores/admin-ui-store";
import { useLocalizationStore } from "@/lib/stores/localization-store";

export function AdminHeader() {
  const router = useRouter();
  const { showToast } = useToast();
  const { toggleMobileSidebar } = useAdminUiStore();
  const { locale, toggleLocale } = useLocalizationStore();
  const [currentUser, setCurrentUser] = useState<AdminUser | null>(null);

  useEffect(() => {
    getCurrentAdminUser().then((user) => {
      if (user) setCurrentUser(user);
    }).catch(() => {});
  }, []);

  const handleLogout = async () => {
    await logoutAdmin();
    showToast({
      title: "تم تسجيل الخروج",
      description: "نراك قريباً، تم تسجيل خروجك بأمان.",
      type: "info",
    });
    router.push("/admin/login");
  };

  const isOpen = initialRestaurant.operatingHours.isOpen;

  return (
    <header className="h-16 bg-surface border-b border-border px-4 sm:px-6 flex items-center justify-between sticky top-0 z-30">
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Mobile Hamburger Menu Toggle */}
        <button
          type="button"
          onClick={toggleMobileSidebar}
          className="md:hidden p-2 rounded-xl text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
          aria-label="فتح القائمة الجانبية"
        >
          <Menu className="w-5 h-5" />
        </button>

        <span className="inline-flex items-center px-2 sm:px-2.5 py-1 rounded-md bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 text-[11px] sm:text-xs font-semibold border border-emerald-200 dark:border-emerald-800 truncate max-w-[200px] sm:max-w-none">
          <span className={`w-1.5 h-1.5 rounded-full mr-1.5 shrink-0 ${isOpen ? "bg-emerald-500 animate-pulse" : "bg-amber-500"}`} />
          <span className="truncate">{isOpen ? "متاح للطلبات المباشرة" : "استقبال الطلبات متوقف"}</span>
        </span>
      </div>

      <div className="flex items-center gap-3">
        {/* Language Switcher */}
        <button
          type="button"
          onClick={toggleLocale}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-border bg-surface hover:bg-surface-secondary text-xs font-bold text-text-secondary hover:text-primary transition-colors cursor-pointer shadow-2xs"
          title={locale === "ar" ? "Switch to English" : "التبديل إلى العربية"}
          aria-label="تبديل اللغة"
        >
          <Globe className="w-3.5 h-3.5 text-primary" />
          <span className="font-mono text-xs uppercase font-extrabold">
            {locale === "ar" ? "EN" : "عربي"}
          </span>
        </button>

        {/* View Customer Menu link */}
        <Link
          href="/menu"
          target="_blank"
          className="hidden md:inline-flex items-center gap-1.5 text-xs text-text-secondary hover:text-primary transition-colors px-2.5 py-1.5 rounded-lg hover:bg-surface-secondary"
        >
          <span>فتح قائمة الطعام</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </Link>

        {/* Notifications Icon */}
        <button
          type="button"
          aria-label="الإشعارات"
          className="relative p-2 rounded-xl text-text-secondary hover:bg-surface-secondary transition-colors cursor-pointer"
          title="الإشعارات"
        >
          <Bell className="w-4 h-4" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-amber-500" />
        </button>

        {/* User Badge */}
        <div className="flex items-center gap-2.5 pl-2 border-r border-border">
          <div className="w-8 h-8 rounded-full bg-surface-secondary border border-border flex items-center justify-center text-text-primary">
            <User className="w-4 h-4" />
          </div>
          <div className="hidden sm:flex flex-col text-right" suppressHydrationWarning>
            <span className="text-xs font-bold text-text-primary leading-none" suppressHydrationWarning>
              {currentUser?.name}
            </span>
            <span className="text-2xs text-text-muted font-medium capitalize mt-0.5" suppressHydrationWarning>
              {currentUser?.role}
            </span>
          </div>
        </div>

        {/* Logout Button */}
        <button
          type="button"
          onClick={handleLogout}
          className="p-2 rounded-xl text-text-muted hover:text-danger hover:bg-danger-subtle/40 transition-colors cursor-pointer"
          title="تسجيل الخروج"
          aria-label="تسجيل الخروج"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
}
