"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Receipt,
  Armchair,
  Grid,
  UtensilsCrossed,
  PlusCircle,
  Tag,
  Users,
  Settings,
  Palette,
  Printer,
  Globe,
  Shield,
  Activity,
  DatabaseBackup,
  Layers,
  Store,
  ChevronRight,
  ChevronLeft,
  X,
} from "lucide-react";
import { ADMIN_NAV_SECTIONS } from "@/lib/constants/navigation";
import { useAdminUiStore } from "@/lib/stores/admin-ui-store";
import { ARBrandLogo } from "@/features/admin/components";
import { cn } from "@/lib/utils";

const iconMap: Record<string, React.ElementType> = {
  LayoutDashboard,
  Receipt,
  Armchair,
  Grid,
  UtensilsCrossed,
  PlusCircle,
  Tag,
  Users,
  Settings,
  Palette,
  Printer,
  Globe,
  Shield,
  Activity,
  DatabaseBackup,
  Layers,
};

export function AdminSidebar() {
  const pathname = usePathname();
  const {
    isSidebarCollapsed,
    toggleSidebar,
    isMobileSidebarOpen,
    setMobileSidebarOpen,
  } = useAdminUiStore();

  return (
    <>
      {/* Mobile Backdrop Overlay */}
      {isMobileSidebarOpen && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-xs z-40 md:hidden animate-in fade-in"
          onClick={() => setMobileSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside
        className={cn(
          "bg-[#0a1b33] text-slate-300 flex flex-col h-screen border-l border-[#142a4a] shrink-0 select-none transition-all duration-300",
          // Desktop styles
          "hidden md:flex md:sticky md:top-0",
          isSidebarCollapsed ? "md:w-20" : "md:w-64",
          // Mobile Drawer styles
          isMobileSidebarOpen
            ? "!flex fixed inset-y-0 right-0 z-50 w-72 shadow-2xl animate-in slide-in-from-right duration-300"
            : ""
        )}
      >
        {/* Brand & Store header */}
        <div className="h-16 px-4 flex items-center justify-between border-b border-[#142a4a]">
          <Link
            href="/admin/dashboard"
            onClick={() => setMobileSidebarOpen(false)}
            className="flex items-center gap-2.5 group overflow-hidden"
          >
            {isSidebarCollapsed && !isMobileSidebarOpen ? (
              <ARBrandLogo variant="icon" className="w-8 h-8" />
            ) : (
              <ARBrandLogo variant="full" isDark={true} />
            )}
          </Link>

          {/* Desktop Collapse Toggle */}
          <button
            type="button"
            onClick={toggleSidebar}
            className="hidden md:inline-flex p-1 rounded-lg text-slate-400 hover:text-white hover:bg-[#122b4f] transition-colors"
            title={isSidebarCollapsed ? "توسيع القائمة الجانبية" : "طي القائمة الجانبية"}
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
            className="md:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-[#122b4f] transition-colors"
            aria-label="إغلاق القائمة الجانبية"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Sections */}
        <div className="flex-1 overflow-y-auto px-2 py-4 space-y-6">
          {ADMIN_NAV_SECTIONS.map((section, idx) => (
            <div key={idx} className="space-y-1">
              {(!isSidebarCollapsed || isMobileSidebarOpen) && (
                <h5 className="px-3 text-[10px] font-bold tracking-wider text-slate-500 uppercase">
                  {section.title}
                </h5>
              )}
              <div className="space-y-0.5 pt-1">
                {section.items.map((item) => {
                  const IconComponent = item.icon ? iconMap[item.icon] : null;
                  const isActive =
                    pathname === item.href ||
                    (item.href !== "/admin/dashboard" && pathname.startsWith(item.href + "/"));

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileSidebarOpen(false)}
                      className={cn(
                        "flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-colors",
                        isActive
                          ? "bg-[#113461] text-white shadow-sm border-r-2 border-[#18b2ca]"
                          : "text-slate-400 hover:text-white hover:bg-[#122b4f]"
                      )}
                    >
                      <div className="flex items-center gap-2.5">
                        {IconComponent && (
                          <IconComponent
                            className={cn(
                              "w-4 h-4 shrink-0",
                              isActive ? "text-[#18b2ca]" : "text-slate-400"
                            )}
                          />
                        )}
                        {(!isSidebarCollapsed || isMobileSidebarOpen) && (
                          <span>{item.title}</span>
                        )}
                      </div>

                      {(!isSidebarCollapsed || isMobileSidebarOpen) && item.badge && (
                        <span
                          className={cn(
                            "px-1.5 py-0.5 rounded-full text-[10px] font-bold",
                            isActive
                              ? "bg-white/20 text-white"
                              : "bg-[#ff7a00]/20 text-[#ff9100]"
                          )}
                        >
                          {item.badge}
                        </span>
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Switch to Storefront button */}
        <div className="p-3 border-t border-[#142a4a] bg-[#071529]">
          <Link
            href="/"
            target="_blank"
            onClick={() => setMobileSidebarOpen(false)}
            className="flex items-center justify-center gap-2 w-full py-2 px-3 rounded-xl bg-[#0f305b]/40 hover:bg-[#0f305b] text-xs text-slate-200 transition-colors border border-[#18b2ca]/20"
            title="معاينة الموقع الخارجي"
          >
            <Store className="w-3.5 h-3.5 text-[#18b2ca]" />
            {(!isSidebarCollapsed || isMobileSidebarOpen) && <span>الموقع الخارجي</span>}
          </Link>
        </div>
      </aside>
    </>
  );
}
