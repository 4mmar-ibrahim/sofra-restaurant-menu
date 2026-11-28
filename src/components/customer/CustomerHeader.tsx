"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ShoppingBag, Globe, Shield, PhoneCall, UtensilsCrossed } from "lucide-react";
import { CUSTOMER_NAV_LINKS } from "@/lib/constants/navigation";
import { initialRestaurant } from "@/data/defaults";
import { initialSettings } from "@/data/defaults/settings";
import { getGeneralSettings } from "@/lib/services/settings-service";
import type { SystemGeneralSettings } from "@/types/restaurant";
import { useCart } from "@/lib/context/cart-context";
import { useTranslation } from "@/lib/i18n";
import { StatusBadge } from "@/components/ui/status-badge";

export function CustomerHeader() {
  const { totalItems } = useCart();
  const { t, locale, toggleLocale } = useTranslation();
  const [settings, setSettings] = React.useState<SystemGeneralSettings>(initialSettings.general);
  const [logoFailed, setLogoFailed] = React.useState(false);

  React.useEffect(() => {
    let isMounted = true;
    const fetchSettings = () => {
      getGeneralSettings().then((res) => {
        if (isMounted) {
          setSettings(res);
          setLogoFailed(false);
        }
      });
    };
    fetchSettings();

    const handleStorage = (e: StorageEvent) => {
      if (e.key?.includes("settings")) {
        fetchSettings();
      }
    };
    const handleBranding = (e: Event) => {
      const custom = e as CustomEvent<SystemGeneralSettings>;
      if (custom.detail) {
        setSettings(custom.detail);
        setLogoFailed(false);
      } else {
        fetchSettings();
      }
    };

    window.addEventListener("storage", handleStorage);
    window.addEventListener("sofra-branding-updated", handleBranding);

    return () => {
      isMounted = false;
      window.removeEventListener("storage", handleStorage);
      window.removeEventListener("sofra-branding-updated", handleBranding);
    };
  }, []);

  const isActuallyOpen =
    settings.operatingHours.isOpen &&
    !settings.operatingHours.isTemporarilyClosed &&
    settings.orderingSettings.isAcceptingOrders;

  const getNavTitle = (href: string, fallback: string) => {
    if (href === "/menu") return t.navMenu;
    if (href === "/cart") return t.navCart;
    if (href === "/about") return t.navAbout;
    if (href === "/contact") return t.navContact;
    return fallback;
  };

  return (
    <header className="sticky top-0 z-40 w-full backdrop-blur-md bg-surface/90 border-b border-border transition-colors">
      <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-2.5">
        {/* Restaurant Identity & Logo */}
        <Link href="/menu" className="flex items-center gap-2.5 group shrink-0 min-w-0">
          <div className="relative w-8 h-8 sm:w-9 sm:h-9 rounded-xl overflow-hidden border border-border shadow-subtle shrink-0 bg-surface flex items-center justify-center">
            {settings.branding?.logoUrl && !logoFailed ? (
              <Image
                unoptimized
                src={settings.branding.logoUrl}
                alt={locale === "en" ? (settings.restaurantName.en || "Sofra Gourmet") : settings.restaurantName.ar}
                fill
                className="object-cover"
                sizes="36px"
                onError={() => setLogoFailed(true)}
              />
            ) : (
              <div className="w-full h-full bg-primary/10 text-primary flex items-center justify-center font-bold text-xs">
                <UtensilsCrossed className="w-4 h-4 stroke-[2]" />
              </div>
            )}
          </div>

          <div className="flex flex-col min-w-0">
            <div className="flex items-center gap-1.5 min-w-0">
              <span className="font-extrabold text-text-primary text-xs sm:text-base leading-tight truncate max-w-[140px] min-[380px]:max-w-[190px] sm:max-w-none">
                {locale === "en" ? (settings.restaurantName.en || "Sofra Gourmet") : settings.restaurantName.ar}
              </span>
              <div className="hidden sm:block shrink-0">
                <StatusBadge
                  status={isActuallyOpen ? "success" : "warning"}
                  label={isActuallyOpen ? t.open : t.closed}
                  className="py-0 px-2 text-[10px]"
                />
              </div>
            </div>
            <span className="text-[10px] sm:text-[11px] text-primary font-medium truncate">
              {t.digitalMenu}
            </span>
          </div>
        </Link>

        {/* Desktop Navigation Links */}
        <nav className="hidden md:flex items-center gap-1">
          {CUSTOMER_NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="px-3.5 py-1.5 rounded-xl text-xs font-semibold text-text-secondary hover:text-primary hover:bg-surface-secondary transition-colors"
            >
              {getNavTitle(link.href, link.title)}
            </Link>
          ))}
        </nav>

        {/* Header Actions: Language Switcher, Cart, Contact, Admin */}
        <div className="flex items-center gap-2">
          {/* Language Switcher */}
          <button
            type="button"
            onClick={toggleLocale}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-border bg-surface hover:bg-surface-secondary text-xs font-bold text-text-secondary hover:text-primary transition-colors cursor-pointer shadow-2xs"
            title={locale === "ar" ? "Switch to English" : "التبديل إلى العربية"}
            aria-label="تبديل اللغة"
          >
            <Globe className="w-3.5 h-3.5 text-primary" />
            <span className="font-mono text-xs uppercase font-extrabold">
              {locale === "ar" ? "EN" : "عربي"}
            </span>
          </button>

          {/* Cart Icon with Live Count */}
          <Link
            href="/cart"
            className="relative inline-flex items-center justify-center p-2 rounded-xl border border-border bg-surface hover:bg-surface-secondary text-text-primary transition-colors"
            aria-label={`Cart contains ${totalItems} items`}
          >
            <ShoppingBag className="w-4 h-4" />
            {totalItems > 0 && (
              <span className="absolute -top-1.5 -right-1.5 min-w-[20px] h-5 px-1 rounded-full bg-primary text-[10px] font-black text-primary-foreground flex items-center justify-center shadow-subtle tabular-nums animate-in zoom-in-75 duration-200">
                {totalItems}
              </span>
            )}
          </Link>

          {/* Contact quick link (desktop) */}
          <Link
            href="/contact"
            className="hidden lg:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-border text-xs font-medium text-text-secondary hover:bg-surface-secondary transition-colors"
          >
            <PhoneCall className="w-3.5 h-3.5 text-primary" />
            <span>{t.navContact}</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
