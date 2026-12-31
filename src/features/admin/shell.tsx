"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Activity,
  Package,
  Grid,
  ShoppingBag,
  QrCode,
  Users,
  Tag,
  Flame,
  Settings,
  Palette,
  Globe,
  Printer,
  ShieldCheck,
  DatabaseBackup,
  ChevronLeft,
  ChevronRight,
  Menu,
  MoreHorizontal,
  X,
  Sun,
  Moon,
  LogOut,
  ExternalLink,
  ChevronDown,
} from "lucide-react";
import { ARBrandLogo } from "./components";
import { OrderAlertMonitor } from "@/components/admin/OrderAlertMonitor";
import { useAdminUiStore } from "@/lib/stores/admin-ui-store";
import { importLegacyCatalog } from "@/lib/supabase/catalog";
import { readStorefrontSettings } from "@/lib/supabase/storefront-settings";
import { isSupabaseConfigured } from "@/lib/supabase/client";
import { getGeneralSettings } from "@/lib/services/settings-service";
import { useThemeStore } from "@/lib/stores/theme-store";
import { getCurrentAdminUser, logoutAdmin } from "@/lib/services/auth-service";
import { useToast } from "@/components/ui/toast";
import type { AdminUser } from "@/types";
import styles from "./shell.module.css";

/* ----------------------------------------------------
   NAVIGATION STRUCTURE WITH CONSOLES
   ---------------------------------------------------- */
interface NavItem {
  title: string;
  href: string;
  icon: React.ElementType;
}

interface NavGroup {
  title: string;
  items: NavItem[];
}

const ADMIN_NAV_GROUPS: NavGroup[] = [
  {
    title: "الرئيسية والتحليلات",
    items: [
      { title: "لوحة التحكم", href: "/admin/dashboard", icon: LayoutDashboard },
      { title: "سجل النشاطات", href: "/admin/activity", icon: Activity },
    ],
  },
  {
    title: "إدارة المنيو والكتالوج",
    items: [
      { title: "المنتجات والأصناف", href: "/admin/products", icon: Package },
      { title: "قسم العروض", href: "/admin/offers", icon: Flame },
      { title: "أقسام المنيو", href: "/admin/categories", icon: Grid },
    ],
  },
  {
    title: "العمليات والطلبات",
    items: [
      { title: "إدارة الطلبات", href: "/admin/orders", icon: ShoppingBag },
      { title: "الطاولات و QR", href: "/admin/tables", icon: QrCode },
    ],
  },
  {
    title: "التسويق والعملاء",
    items: [
      { title: "قاعدة العملاء", href: "/admin/customers", icon: Users },
      { title: "العروض والكوبونات", href: "/admin/promotions", icon: Tag },
    ],
  },
  {
    title: "إعدادات المطعم والنظام",
    items: [
      { title: "تغيير كلمة المرور", href: "/admin/settings/account", icon: ShieldCheck },
      { title: "الإعدادات العامة", href: "/admin/settings/general", icon: Settings },
      { title: "استوديو الهوية", href: "/admin/settings/themes", icon: Palette },
      { title: "الفواتير والطباعة", href: "/admin/settings/receipt", icon: Printer },
      { title: "اللغات والمحاذاة", href: "/admin/settings/localization", icon: Globe },
      { title: "فريق العمل والصلاحيات", href: "/admin/users", icon: ShieldCheck },
      { title: "النسخ الاحتياطي", href: "/admin/backup", icon: DatabaseBackup },
    ],
  },
];

const MOBILE_NAV = [
  { href: "/admin/dashboard", label: "الرئيسية", icon: LayoutDashboard },
  { href: "/admin/orders", label: "الطلبات", icon: ShoppingBag },
  { href: "/admin/products", label: "المنتجات", icon: Package },
];

/* ----------------------------------------------------
   TITLE & BREADCRUMB RESOLVER
   ---------------------------------------------------- */
function getPageMeta(pathname: string): { title: string; breadcrumb: string } {
  if (pathname.includes("/admin/dashboard")) return { title: "لوحة التحكم الرئيسية", breadcrumb: "نظرة عامة" };
  if (pathname.includes("/admin/products")) return { title: "المنتجات والأصناف", breadcrumb: "المنتجات" };
  if (pathname.includes("/admin/offers")) return { title: "إدارة قسم العروض", breadcrumb: "العروض" };
  if (pathname.includes("/admin/categories")) return { title: "أقسام وتصنيفات المنيو", breadcrumb: "التصنيفات" };
  if (pathname.includes("/admin/orders")) return { title: "إدارة ومتابعة الطلبات", breadcrumb: "الطلبات" };
  if (pathname.includes("/admin/tables")) return { title: "إدارة الطاولات ورموز QR", breadcrumb: "الطاولات" };
  if (pathname.includes("/admin/customers")) return { title: "سجل وبيانات العملاء", breadcrumb: "العملاء" };
  if (pathname.includes("/admin/promotions")) return { title: "العروض الترويجية والخصومات", breadcrumb: "العروض" };
  if (pathname.includes("/admin/settings/account")) return { title: "تغيير كلمة المرور", breadcrumb: "الإعدادات" };
  if (pathname.includes("/admin/settings/general")) return { title: "الإعدادات العامة للمطعم", breadcrumb: "الإعدادات" };
  if (pathname.includes("/admin/settings/themes")) return { title: "استوديو الهوية والمظهر", breadcrumb: "المظهر" };
  if (pathname.includes("/admin/settings/receipt")) return { title: "إعدادات الفاتورة والطباعة", breadcrumb: "الفاتورة" };
  if (pathname.includes("/admin/settings/localization")) return { title: "إعدادات اللغة والمحاذاة", breadcrumb: "اللغات" };
  if (pathname.includes("/admin/users")) return { title: "فريق العمل والصلاحيات", breadcrumb: "المستخدمين" };
  if (pathname.includes("/admin/activity")) return { title: "سجل العمليات والنشاطات", breadcrumb: "السجل" };
  if (pathname.includes("/admin/backup")) return { title: "النسخ الاحتياطي واستعادة البيانات", breadcrumb: "النسخ الاحتياطي" };
  return { title: "لوحة إدارة المطعم", breadcrumb: "الرئيسية" };
}

/* ----------------------------------------------------
   ADMIN SHELL COMPONENT
   ---------------------------------------------------- */
export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { showToast } = useToast();

  const { isSidebarCollapsed, toggleSidebar, isMobileSidebarOpen, setMobileSidebarOpen } =
    useAdminUiStore();
  const { mode, setMode } = useThemeStore();

  const [currentUser, setCurrentUser] = useState<AdminUser | null>(null);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [brand, setBrand] = useState<{ name?: string; tagline?: string; logoUrl?: string }>({});

  const sidebarRef = useRef<HTMLElement>(null);
  const previousFocus = useRef<HTMLElement | null>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);

  // Load dynamic restaurant branding from Supabase (multi-tenant safe)
  useEffect(() => {
    let active = true;
    async function loadBrand() {
      try {
        const general = isSupabaseConfigured()
          ? (await readStorefrontSettings())?.general
          : await getGeneralSettings();
        if (!active || !general) return;
        setBrand({
          name: general.restaurantName?.ar?.trim() || undefined,
          tagline: general.tagline?.ar?.trim() || undefined,
          logoUrl: general.branding?.logoUrl?.trim() || undefined,
        });
      } catch {
        // Keep generic neutral fallback
      }
    }
    void loadBrand();
    const onUpdated = () => { void loadBrand(); };
    window.addEventListener("sofra-branding-updated", onUpdated);
    return () => {
      active = false;
      window.removeEventListener("sofra-branding-updated", onUpdated);
    };
  }, []);

  // Load current user
  useEffect(() => {
    useThemeStore.getState().applyToDOM();
    let active = true;
    getCurrentAdminUser().catch(() => null).then(async (user) => {
      if (user) {
        try { await importLegacyCatalog(); }
        catch { showToast({ title: "تعذّر نقل بيانات المنيو المحفوظة في المتصفح", type: "error" }); }
      }
      if (!active) return;
      if (user) setCurrentUser(user);
      else router.replace("/admin/login");
    });
    return () => { active = false; };
  }, [router, showToast]);

  // Handle outside click for menus
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setIsUserMenuOpen(false);
      }
    }
    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMobileSidebarOpen(false);
        setIsUserMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [setMobileSidebarOpen]);

  useEffect(() => {
    if (!isMobileSidebarOpen) return;

    const desktop = window.matchMedia("(min-width: 64rem)");
    if (desktop.matches) {
      setMobileSidebarOpen(false);
      return;
    }

    const bodyOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    sidebarRef.current?.querySelector<HTMLButtonElement>("[data-close-navigation]")?.focus();
    const closeOnDesktop = () => {
      if (desktop.matches) setMobileSidebarOpen(false);
    };
    desktop.addEventListener("change", closeOnDesktop);
    return () => {
      document.body.style.overflow = bodyOverflow;
      desktop.removeEventListener("change", closeOnDesktop);
      previousFocus.current?.focus();
    };
  }, [isMobileSidebarOpen, setMobileSidebarOpen]);

  const openMobileNavigation = (event: React.MouseEvent<HTMLButtonElement>) => {
    previousFocus.current = event.currentTarget;
    setIsUserMenuOpen(false);
    setMobileSidebarOpen(true);
  };

  const handleLogout = async () => {
    try {
      await logoutAdmin();
    } catch {
      showToast({ title: "تعذّر تسجيل الخروج. حاول مرة أخرى.", type: "error" });
      return;
    }
    setCurrentUser(null);
    showToast({
      title: "تم تسجيل الخروج",
      description: "تم إنهاء جلستك بأمان من لوحة الإدارة.",
      type: "info",
    });
    router.replace("/admin/login");
  };

  if (!currentUser) {
    return (
      <main
        className={`grid min-h-dvh place-items-center text-sm font-bold ${
          mode === "dark" ? "bg-[#0f1014] text-[#f7f5f2]" : "bg-[#f7f4f0] text-[#14151a]"
        }`}
        role="status"
      >
        <div className="flex flex-col items-center gap-3">
          <div className="size-10 rounded-full border-2 border-[#f5b301]/30 border-t-[#f5b301] animate-spin" />
          <span>جاري التحقق من جلسة الإدارة…</span>
        </div>
      </main>
    );
  }

  const pageMeta = getPageMeta(pathname);
  const isDarkMode = mode === "dark";

  return (
    <div className={`admin-scope ${styles.shellContainer} ${isDarkMode ? "dark" : ""}`} dir="rtl">
      {/* ----------------------------------------------------
          MOBILE BACKDROP
          ---------------------------------------------------- */}
      {isMobileSidebarOpen && (
        <div
          className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs z-50 lg:hidden animate-in fade-in"
          onClick={() => setMobileSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* ----------------------------------------------------
          SIDEBAR
          ---------------------------------------------------- */}
      <aside
        id="admin-sidebar"
        ref={sidebarRef}
        role={isMobileSidebarOpen ? "dialog" : undefined}
        aria-modal={isMobileSidebarOpen || undefined}
        aria-label="أقسام لوحة الإدارة"
        className={`
          ${styles.sidebar}
          ${isSidebarCollapsed ? styles.sidebarCollapsed : styles.sidebarExpanded}
          ${
            isMobileSidebarOpen
              ? `flex shadow-2xl lg:shadow-none ${styles.mobileSidebarOpen}`
              : "hidden lg:flex"
          }
        `}
      >
        {/* Brand & Collapse Bar */}
        <div className={styles.sidebarHeader}>
          <Link
            href="/admin/dashboard"
            onClick={() => setMobileSidebarOpen(false)}
            className="flex items-center gap-3 overflow-hidden py-1 min-w-0"
          >
            {isSidebarCollapsed && !isMobileSidebarOpen ? (
              <ARBrandLogo
                variant="icon"
                className="w-9 h-9"
                name={brand.name}
                tagline={brand.tagline}
                logoUrl={brand.logoUrl}
              />
            ) : (
              <ARBrandLogo
                variant="full"
                isDark={true}
                name={brand.name}
                tagline={brand.tagline}
                logoUrl={brand.logoUrl}
              />
            )}
          </Link>

          {/* Desktop Toggle Button */}
          <button
            type="button"
            onClick={toggleSidebar}
            className="hidden lg:inline-flex p-1.5 rounded-lg text-stone-400 hover:text-[#f5b301] hover:bg-white/10 transition-colors cursor-pointer shrink-0"
            title={isSidebarCollapsed ? "توسيع القائمة" : "طي القائمة"}
            aria-label="تبديل حجم القائمة الجانبية"
          >
            {isSidebarCollapsed ? (
              <ChevronLeft className="w-4 h-4" />
            ) : (
              <ChevronRight className="w-4 h-4" />
            )}
          </button>

          {/* Mobile Close Button */}
          <button
            type="button"
            onClick={() => setMobileSidebarOpen(false)}
            data-close-navigation
            className="lg:hidden grid size-11 shrink-0 place-items-center rounded-lg text-stone-400 hover:text-[#f5b301] hover:bg-white/10 transition-colors"
            aria-label="إغلاق القائمة"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Groups */}
        <nav className={styles.sidebarNav} aria-label="كل أقسام الإدارة">
          {ADMIN_NAV_GROUPS.map((group, groupIdx) => (
            <div key={groupIdx} className="space-y-1">
              {(!isSidebarCollapsed || isMobileSidebarOpen) && (
                <h5 className={styles.groupTitle}>{group.title}</h5>
              )}
              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const isActive =
                    pathname === item.href ||
                    (item.href !== "/admin/dashboard" && pathname.startsWith(`${item.href}/`));

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      aria-current={isActive ? "page" : undefined}
                      onClick={() => setMobileSidebarOpen(false)}
                      title={isSidebarCollapsed && !isMobileSidebarOpen ? item.title : undefined}
                      className={`
                        ${styles.navItem}
                        ${isActive ? styles.navItemActive : ""}
                        ${isSidebarCollapsed && !isMobileSidebarOpen ? "justify-center px-0 py-2.5" : ""}
                      `}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <Icon
                          className={`w-4 h-4 shrink-0 ${
                            isActive ? "text-[#f5b301]" : "text-stone-400 group-hover:text-white"
                          }`}
                        />
                        {(!isSidebarCollapsed || isMobileSidebarOpen) && (
                          <span className="truncate">{item.title}</span>
                        )}
                      </div>

                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Sidebar Footer: View Storefront Link */}
        <div className={styles.sidebarFooter}>
          <Link
            href="/"
            target="_blank"
            onClick={() => setMobileSidebarOpen(false)}
            className="flex items-center justify-center gap-2 w-full py-2.5 px-3 rounded-xl bg-[#f5b301]/10 hover:bg-[#f5b301] border border-[#f5b301]/35 text-xs font-bold text-[#ffd45c] hover:text-[#101116] transition-all"
            title="معاينة الموقع والكتالوج العام"
          >
            <ExternalLink className="w-3.5 h-3.5 shrink-0" />
            {(!isSidebarCollapsed || isMobileSidebarOpen) && <span>الموقع الخارجي</span>}
          </Link>
        </div>
      </aside>

      {/* ----------------------------------------------------
          MAIN WRAPPER (TOPBAR + CONTENT)
          ---------------------------------------------------- */}
      <div className={styles.mainContent} inert={isMobileSidebarOpen}>
        {/* Topbar */}
        <header className={styles.topbar}>
          {/* Left section: Hamburger (Mobile) + Breadcrumbs & Title */}
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={openMobileNavigation}
              className="lg:hidden grid size-11 shrink-0 place-items-center rounded-xl text-text-secondary hover:bg-surface-secondary transition-colors"
              aria-label="فتح القائمة"
              aria-expanded={isMobileSidebarOpen}
              aria-controls="admin-sidebar"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="flex flex-col min-w-0">
              <div className={styles.breadcrumbs}>
                <Link
                  href="/admin/dashboard"
                  className="text-text-muted hover:text-text-primary transition-colors"
                >
                  الرئيسية
                </Link>
                <span className="text-text-muted text-[10px]">/</span>
                <span className={styles.breadcrumbCurrent}>{pageMeta.breadcrumb}</span>
              </div>
              <h1 className="text-sm sm:text-base font-black text-text-primary truncate">
                <span className="sm:hidden">{pageMeta.breadcrumb}</span>
                <span className="hidden sm:inline">{pageMeta.title}</span>
              </h1>
            </div>
          </div>

          {/* Right section: System pills, Theme, Notifications, User */}
          <div className="flex shrink-0 items-center gap-1 sm:gap-3">

            <OrderAlertMonitor />

            {/* Theme Toggle (Light / Dark) */}
            <button
              type="button"
              onClick={() => setMode(isDarkMode ? "light" : "dark")}
              className="grid size-11 place-items-center rounded-xl border border-border bg-surface text-text-primary hover:bg-surface-secondary transition-colors cursor-pointer"
              title={isDarkMode ? "تفعيل الوضع المضيء" : "تفعيل الوضع الليلي"}
              aria-label="تبديل وضع الألوان"
            >
              {isDarkMode ? (
                <Sun className="w-4 h-4 text-[#f5b301]" />
              ) : (
                <Moon className="w-4 h-4 text-[#c98200]" />
              )}
            </button>

            {/* User Account Menu */}
            <div className="relative" ref={userMenuRef}>
              <button
                type="button"
                onClick={() => setIsUserMenuOpen((prev) => !prev)}
                className="flex min-h-11 min-w-11 items-center justify-center gap-2 p-1.5 sm:px-2.5 rounded-xl hover:bg-surface-secondary transition-colors cursor-pointer select-none"
                aria-label="قائمة المستخدم"
                aria-expanded={isUserMenuOpen}
              >
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#f5b301] to-[#d97706] text-[#101116] flex items-center justify-center font-black text-xs shrink-0 shadow-[0_0_12px_rgba(245,179,1,0.3)] overflow-hidden border border-[#f5b301]/50">
                  {brand.logoUrl ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img src={brand.logoUrl} alt={brand.name || "المطعم"} className="size-full object-cover" />
                  ) : (
                    currentUser?.name ? currentUser.name.charAt(0) : "A"
                  )}
                </div>
                <div className="hidden sm:flex flex-col text-right leading-tight">
                  <span className="text-xs font-black text-text-primary">
                    {currentUser?.name || "مدير النظام"}
                  </span>
                  <span className="text-[10px] font-bold text-primary">
                    {brand.name || "إدارة المطعم"}
                  </span>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-text-muted hidden sm:block" />
              </button>

              {/* User Dropdown */}
              {isUserMenuOpen && (
                <div className="absolute left-0 top-full mt-2 w-56 bg-surface border border-border rounded-2xl shadow-xl z-50 p-2 animate-in fade-in zoom-in-95">
                  <div className="p-2.5 border-b border-border mb-1">
                    <p className="text-xs font-black text-text-primary">
                      {currentUser?.name || "مدير المطعم"}
                    </p>
                    <p className="text-[11px] text-text-muted font-mono" dir="ltr">
                      {currentUser.email}
                    </p>
                    <span className="inline-block mt-1.5 px-2 py-0.5 text-[10px] font-extrabold rounded-md bg-primary-subtle text-primary border border-primary/25">
                      {currentUser?.role || "Owner"}
                    </span>
                  </div>

                  <Link
                    href="/admin/settings/account"
                    onClick={() => setIsUserMenuOpen(false)}
                    className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold text-text-secondary hover:text-text-primary hover:bg-surface-secondary transition-colors"
                  >
                    <Settings className="w-4 h-4 text-text-muted" />
                    <span>إعدادات الحساب</span>
                  </Link>

                  <button
                    type="button"
                    onClick={() => {
                      setIsUserMenuOpen(false);
                      handleLogout();
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold text-red-500 hover:bg-red-500/10 transition-colors cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>تسجيل الخروج</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Content Body */}
        <main id="admin-main" className={styles.contentWrapper}>
          {children}
        </main>

        <nav className={styles.mobileNav} aria-label="التنقل السريع للإدارة">
          {MOBILE_NAV.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              aria-current={pathname === href || pathname.startsWith(`${href}/`) ? "page" : undefined}
            >
              <Icon className="size-5" aria-hidden="true" />
              {label}
            </Link>
          ))}
          <button
            type="button"
            onClick={openMobileNavigation}
            aria-expanded={isMobileSidebarOpen}
            aria-controls="admin-sidebar"
          >
            <MoreHorizontal className="size-5" aria-hidden="true" />
            المزيد
          </button>
        </nav>
      </div>
    </div>
  );
}
export default AdminShell;
