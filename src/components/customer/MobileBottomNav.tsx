"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  UtensilsCrossed,
  Clock,
  ShoppingBag,
  MoreHorizontal,
  Globe,
  Phone,
  Info,
  Receipt,
  ExternalLink,
  Shield,
  ChevronRight,
  Sparkles,
} from "lucide-react";
import { useCart } from "@/lib/context/cart-context";
import { useTranslation } from "@/lib/i18n";
import { Drawer } from "@/components/ui/drawer";
import { StatusBadge } from "@/components/ui/status-badge";
import { getSessionOrders, getOrderStatusBadge } from "@/lib/services/order-service";
import { formatCurrency } from "@/lib/utils";
import { usePublicRestaurant } from "@/lib/context/public-settings";
import type { Order } from "@/types";

export function MobileBottomNav() {
  const restaurant = usePublicRestaurant();
  const pathname = usePathname();
  const { totalItems } = useCart();
  const { t, locale, toggleLocale } = useTranslation();

  // Drawers state
  const [isOrdersOpen, setIsOrdersOpen] = useState(false);
  const [isMoreOpen, setIsMoreOpen] = useState(false);
  const [sessionOrders, setSessionOrders] = useState<Order[]>([]);

  const refreshOrders = useCallback(() => {
    setSessionOrders(getSessionOrders());
  }, []);

  useEffect(() => {
    const initialRefresh = setTimeout(refreshOrders, 0);
    const handleStorage = () => {
      refreshOrders();
    };
    window.addEventListener("storage", handleStorage);
    window.addEventListener("sofra_order_placed", handleStorage);
    return () => {
      clearTimeout(initialRefresh);
      window.removeEventListener("storage", handleStorage);
      window.removeEventListener("sofra_order_placed", handleStorage);
    };
  }, [refreshOrders]);

  // Determine active item
  const isHomeActive = pathname === "/" || pathname === "/welcome";
  const isMenuActive = pathname.startsWith("/menu") || pathname.startsWith("/product");
  const isCartActive = pathname === "/cart" || pathname === "/checkout";

  return (
    <>
      {/* Fixed Bottom Navigation Bar (Mobile & Small Tablet Only) */}
      <nav
        aria-label="التنقل السفلي للهاتف"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-surface/95 backdrop-blur-md border-t border-border shadow-[0_-4px_16px_rgba(0,0,0,0.06)] pb-[env(safe-area-inset-bottom)]"
      >
        <div className="grid grid-cols-5 h-16 max-w-lg mx-auto px-1 items-center">
          {/* 1. Menu */}
          <Link
            href="/menu"
            className={`flex flex-col items-center justify-center py-1 transition-all group ${
              isMenuActive || pathname === "/"
                ? "text-primary font-bold"
                : "text-text-muted hover:text-text-primary"
            }`}
          >
            <div className="relative p-1">
              <UtensilsCrossed
                className={`w-5 h-5 transition-transform duration-200 ${
                  isMenuActive || pathname === "/"
                    ? "scale-110 stroke-[2.5]"
                    : "group-hover:scale-105"
                }`}
              />
            </div>
            <span className="text-[10px] leading-tight mt-0.5 truncate max-w-full">
              {t.navMenu}
            </span>
          </Link>

          {/* 2. My Orders */}
          <button
            type="button"
            onClick={() => {
              refreshOrders();
              setIsOrdersOpen(true);
            }}
            className="flex flex-col items-center justify-center py-1 transition-all group text-text-muted hover:text-text-primary cursor-pointer"
          >
            <div className="relative p-1">
              <Clock className="w-5 h-5 transition-transform duration-200 group-hover:scale-105" />
              {sessionOrders.length > 0 && (
                <span className="absolute top-0.5 right-0.5 w-2 h-2 rounded-full bg-primary ring-2 ring-surface animate-pulse" />
              )}
            </div>
            <span className="text-[10px] leading-tight mt-0.5 truncate max-w-full">
              {t.navOrders}
            </span>
          </button>

          {/* 3. Cart */}
          <Link
            href="/cart"
            className={`flex flex-col items-center justify-center py-1 transition-all group ${
              isCartActive
                ? "text-primary font-bold"
                : "text-text-muted hover:text-text-primary"
            }`}
          >
            <div className="relative p-1">
              <ShoppingBag
                className={`w-5 h-5 transition-transform duration-200 ${
                  isCartActive ? "scale-110 stroke-[2.5]" : "group-hover:scale-105"
                }`}
              />
              {totalItems > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-4.5 px-1 rounded-full bg-primary text-[10px] font-black text-primary-foreground flex items-center justify-center shadow-xs tabular-nums">
                  {totalItems}
                </span>
              )}
            </div>
            <span className="text-[10px] leading-tight mt-0.5 truncate max-w-full">
              {t.navCart}
            </span>
          </Link>

          {/* 4. About */}
          <Link
            href="/about"
            className={`flex flex-col items-center justify-center py-1 transition-all group ${
              pathname === "/about"
                ? "text-primary font-bold"
                : "text-text-muted hover:text-text-primary"
            }`}
          >
            <div className="relative p-1">
              <Home
                className={`w-5 h-5 transition-transform duration-200 ${
                  pathname === "/about" ? "scale-110 stroke-[2.5]" : "group-hover:scale-105"
                }`}
              />
            </div>
            <span className="text-[10px] leading-tight mt-0.5 truncate max-w-full">
              {t.navAbout}
            </span>
          </Link>

          {/* 5. More */}
          <button
            type="button"
            onClick={() => setIsMoreOpen(true)}
            className="flex flex-col items-center justify-center py-1 transition-all group text-text-muted hover:text-text-primary cursor-pointer"
          >
            <div className="relative p-1">
              <MoreHorizontal className="w-5 h-5 transition-transform duration-200 group-hover:scale-105" />
            </div>
            <span className="text-[10px] leading-tight mt-0.5 truncate max-w-full">
              {t.navMore}
            </span>
          </button>
        </div>
      </nav>

      {/* Drawer 1: My Orders (Bottom Sheet) */}
      <Drawer
        isOpen={isOrdersOpen}
        onClose={() => setIsOrdersOpen(false)}
        position="bottom"
        title={
          <div className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-primary" />
            <span className="text-base font-black text-text-primary">
              {t.navOrders}
            </span>
          </div>
        }
        description={t.recentOrders}
      >
        <div className="space-y-3 pb-6 max-h-[60vh] overflow-y-auto pr-1">
          {sessionOrders.length === 0 ? (
            <div className="py-8 text-center space-y-2">
              <div className="w-12 h-12 rounded-2xl bg-surface-secondary mx-auto flex items-center justify-center text-text-muted">
                <Receipt className="w-6 h-6 stroke-[1.5]" />
              </div>
              <h4 className="font-bold text-sm text-text-primary">
                {t.noOrdersYet}
              </h4>
              <p className="text-xs text-text-secondary max-w-xs mx-auto leading-relaxed">
                {t.noOrdersDesc}
              </p>
              <div className="pt-2">
                <Link
                  href="/menu"
                  onClick={() => setIsOrdersOpen(false)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary text-white text-xs font-bold shadow-xs hover:bg-primary-hover"
                >
                  <UtensilsCrossed className="w-3.5 h-3.5" />
                  <span>{t.browseMenu}</span>
                </Link>
              </div>
            </div>
          ) : (
            sessionOrders.map((ord) => {
              const badge = getOrderStatusBadge(ord.status);
              return (
                <div
                  key={ord.id}
                  className="p-3.5 rounded-2xl border border-border bg-surface-secondary/40 space-y-2.5 hover:border-primary/40 transition-colors"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-black text-sm text-text-primary">
                        {ord.orderNumber}
                      </span>
                      <span className="text-2xs text-text-muted">
                        • {ord.items.length}{" "}
                        {ord.items.length === 1 ? t.cartItemSingle : t.cartItems}
                      </span>
                    </div>
                    <StatusBadge
                      status={badge.variant === "success" ? "success" : badge.variant === "danger" ? "danger" : badge.variant === "warning" ? "warning" : "info"}
                      label={badge.label}
                      className="py-0.5 px-2 text-2xs"
                    />
                  </div>

                  <div className="flex items-center justify-between text-xs pt-1 border-t border-border/60">
                    <span className="text-text-muted">
                      {ord.type === "dine_in"
                        ? ord.tableNumber
                          ? `${t.dineIn} (${ord.tableNumber})`
                          : t.dineIn
                        : t.takeaway}
                    </span>
                    <span className="font-mono font-bold text-primary">
                      {formatCurrency(ord.total, t.currency)}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    <Link
                      href={`/order/${ord.orderNumber}`}
                      onClick={() => setIsOrdersOpen(false)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-xl bg-primary text-white text-xs font-bold hover:bg-primary-hover transition-colors shadow-2xs"
                    >
                      <span>{t.viewStatus}</span>
                      <ExternalLink className="w-3 h-3" />
                    </Link>
                    <Link
                      href={`/receipt/${ord.orderNumber}`}
                      onClick={() => setIsOrdersOpen(false)}
                      className="inline-flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-xl border border-border bg-surface text-text-secondary hover:text-text-primary text-xs font-semibold hover:bg-surface-secondary transition-colors"
                    >
                      <Receipt className="w-3.5 h-3.5 text-primary" />
                      <span>{t.viewReceipt}</span>
                    </Link>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </Drawer>

      {/* Drawer 2: More Options (Bottom Sheet) */}
      <Drawer
        isOpen={isMoreOpen}
        onClose={() => setIsMoreOpen(false)}
        position="bottom"
        title={
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-primary" />
            <span className="text-base font-black text-text-primary">
              {locale === "en" ? "More Options" : "خيارات إضافية"}
            </span>
          </div>
        }
        description={
          locale === "en"
            ? "Restaurant services and settings"
            : "خدمات المطعم وإعدادات التصفح"
        }
      >
        <div className="space-y-2 pb-6">
          {/* Language Switcher Button */}
          <button
            type="button"
            onClick={() => {
              toggleLocale();
              setIsMoreOpen(false);
            }}
            className="w-full flex items-center justify-between p-3.5 rounded-2xl border border-border bg-surface hover:bg-surface-secondary transition-colors cursor-pointer text-start"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                <Globe className="w-4 h-4" />
              </div>
              <div>
                <span className="text-sm font-bold text-text-primary block">
                  {locale === "ar" ? "اللغة الحالية: العربية" : "Current Language: English"}
                </span>
                <span className="text-2xs text-text-muted">
                  {locale === "ar" ? "اضغط للتبديل إلى English" : "Tap to switch to العربية"}
                </span>
              </div>
            </div>
            <span className="font-mono text-xs font-extrabold px-2 py-1 rounded-lg bg-surface-secondary border border-border text-primary uppercase">
              {locale === "ar" ? "EN" : "عربي"}
            </span>
          </button>

          {/* Hotline Quick Call */}
          <a
            href={`tel:${restaurant.contact.phone}`}
            className="w-full flex items-center justify-between p-3.5 rounded-2xl border border-border bg-surface hover:bg-surface-secondary transition-colors text-start"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                <Phone className="w-4 h-4" />
              </div>
              <div>
                <span className="text-sm font-bold text-text-primary block">
                  {t.restaurantHotline}
                </span>
                <span className="text-2xs text-text-muted font-mono" dir="ltr">
                  {restaurant.contact.phone}
                </span>
              </div>
            </div>
            <ChevronRight className={`w-4 h-4 text-text-muted ${locale === "ar" ? "rotate-180" : ""}`} />
          </a>

          {/* About Us */}
          <Link
            href="/about"
            onClick={() => setIsMoreOpen(false)}
            className="w-full flex items-center justify-between p-3.5 rounded-2xl border border-border bg-surface hover:bg-surface-secondary transition-colors text-start"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                <Info className="w-4 h-4" />
              </div>
              <div>
                <span className="text-sm font-bold text-text-primary block">
                  {t.navAbout}
                </span>
                <span className="text-2xs text-text-muted">
                  {locale === "en" ? "Our story and heritage" : "قصة مطعمنا وأصالة ضيافتنا"}
                </span>
              </div>
            </div>
            <ChevronRight className={`w-4 h-4 text-text-muted ${locale === "ar" ? "rotate-180" : ""}`} />
          </Link>

          {/* Contact Us */}
          <Link
            href="/contact"
            onClick={() => setIsMoreOpen(false)}
            className="w-full flex items-center justify-between p-3.5 rounded-2xl border border-border bg-surface hover:bg-surface-secondary transition-colors text-start"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                <Phone className="w-4 h-4" />
              </div>
              <div>
                <span className="text-sm font-bold text-text-primary block">
                  {t.navContact}
                </span>
                <span className="text-2xs text-text-muted">
                  {locale === "en" ? "Locations, inquiries and suggestions" : "الفروع، الاقتراحات والاستفسارات"}
                </span>
              </div>
            </div>
            <ChevronRight className={`w-4 h-4 text-text-muted ${locale === "ar" ? "rotate-180" : ""}`} />
          </Link>
        </div>
      </Drawer>
    </>
  );
}
