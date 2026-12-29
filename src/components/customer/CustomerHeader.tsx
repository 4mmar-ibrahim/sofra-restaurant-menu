"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { ShoppingBag, Globe, PhoneCall, Search, UtensilsCrossed, X, Moon, Sun } from "lucide-react";
import { CUSTOMER_NAV_LINKS } from "@/lib/constants/navigation";
import { usePublicAppearance, usePublicSettings } from "@/lib/context/public-settings";
import { SearchInput } from "@/components/ui/search-input";
import { useMenuSearch } from "@/lib/context/menu-search";
import { useCart } from "@/lib/context/cart-context";
import { useTranslation } from "@/lib/i18n";
import { StatusBadge } from "@/components/ui/status-badge";

export function CustomerHeader() {
  const { totalItems } = useCart();
  const router = useRouter();
  const pathname = usePathname();
  const isMenuPage = pathname === "/menu" || pathname.startsWith("/menu/");
  const menuSearch = useMenuSearch();
  const [showSearch, setIsSearchOpen] = React.useState(false);
  const isSearchOpen = isMenuPage && showSearch;
  const searchButton = React.useRef<HTMLButtonElement>(null);
  const searchPanelId = React.useId();

  function closeSearch() {
    menuSearch?.setSearchQuery("");
    setIsSearchOpen(false);
    searchButton.current?.focus();
  }
  const { t, locale, toggleLocale } = useTranslation();
  const settings = usePublicSettings();
  const appearance = usePublicAppearance();
  const themeAction = appearance?.mode === "dark"
    ? (locale === "ar" ? "الوضع النهاري" : "Light mode")
    : (locale === "ar" ? "الوضع الليلي" : "Dark mode");
  const logoUrl = settings.branding?.logoUrl;
  const [failedLogo, setFailedLogo] = React.useState<string>();
  const restaurantName = locale === "en" ? settings.restaurantName.en || settings.restaurantName.ar : settings.restaurantName.ar;

  const isActuallyOpen =
    settings.operatingHours.isOpen &&
    !settings.operatingHours.isTemporarilyClosed &&
    settings.orderingSettings.isAcceptingOrders;

  const getNavTitle = (href: string, fallback: string) => {
    if (href === "/menu") return t.navMenu;
    if (href === "/about") return t.navAbout;
    if (href === "/contact") return t.navContact;
    return fallback;
  };

  return (
    <header className="storefront-header sticky top-0 z-40 w-full backdrop-blur-md bg-surface/90 border-b border-border transition-colors">
      <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-2.5">
        {/* Restaurant Identity & Logo */}
        <Link href="/menu" className="flex items-center gap-2.5 group min-w-0">
          <div className="relative w-8 h-8 sm:w-9 sm:h-9 rounded-xl overflow-hidden border border-border shadow-subtle shrink-0 bg-surface flex items-center justify-center">
            {logoUrl && failedLogo !== logoUrl ? (
              <Image
                unoptimized
                src={logoUrl}
                loading="eager"
                fetchPriority="high"
                alt={restaurantName}
                fill
                className="object-cover"
                sizes="36px"
                onError={() => setFailedLogo(logoUrl)}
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
                {restaurantName}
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
        <nav className="hidden md:flex shrink-0 items-center gap-1">
          {CUSTOMER_NAV_LINKS.filter(({ href }) => href !== "/cart").map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="whitespace-nowrap px-2 py-1.5 rounded-xl text-xs font-semibold lg:px-3.5 text-text-secondary hover:text-primary hover:bg-surface-secondary transition-colors"
            >
              {getNavTitle(link.href, link.title)}
            </Link>
          ))}
        </nav>

        {/* Header Actions: Language Switcher, Cart, Contact, Admin */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          {menuSearch && (
            <button
              ref={searchButton}
              type="button"
              aria-label={locale === "en" ? "Search dishes" : "البحث في المنيو"}
              aria-expanded={isSearchOpen}
              aria-controls={isSearchOpen ? searchPanelId : undefined}
              onClick={() => {
                if (isSearchOpen) {
                  closeSearch();
                  return;
                }
                setIsSearchOpen(true);
                if (!isMenuPage) router.push("/menu");
              }}
              className="inline-flex size-9 items-center justify-center rounded-xl border border-border bg-surface text-primary hover:bg-surface-secondary aria-expanded:border-primary"
            >
              <Search aria-hidden="true" className="size-4" />
            </button>
          )}
          {appearance && (
            <button
              type="button"
              onClick={appearance.toggleMode}
              aria-label={themeAction}
              title={themeAction}
              className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl border border-border bg-surface text-primary hover:bg-surface-secondary focus-visible:outline-2 focus-visible:outline-primary"
            >
              {appearance.mode === "dark" ? <Sun aria-hidden="true" className="size-4" /> : <Moon aria-hidden="true" className="size-4" />}
            </button>
          )}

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
            className="relative hidden items-center justify-center p-2 md:inline-flex rounded-xl border border-border bg-surface hover:bg-surface-secondary text-text-primary transition-colors"
            aria-label={`${t.navCart} (${totalItems})`}
          >
            <ShoppingBag className="w-4 h-4" />
            {totalItems > 0 && (
              <span className="absolute -top-1.5 -end-1.5 min-w-[20px] h-5 px-1 rounded-full bg-secondary text-[10px] font-black text-white flex items-center justify-center shadow-subtle tabular-nums animate-in zoom-in-75 duration-200 ring-2 ring-surface">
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
      {menuSearch && isSearchOpen && (
        <div
          id={searchPanelId}
          role="search"
          aria-label={locale === "en" ? "Menu search" : "البحث في المنيو"}
          className="mx-auto flex max-w-7xl items-center gap-2 px-3.5 pb-2 sm:px-6 lg:px-8"
          onKeyDown={(event) => {
            if (event.key === "Escape") closeSearch();
          }}
        >
          <SearchInput
            autoFocus
            value={menuSearch.searchQuery}
            onChange={(event) => menuSearch.setSearchQuery(event.target.value)}
            onClear={() => menuSearch.setSearchQuery("")}
            aria-label={t.searchPlaceholder}
            placeholder={t.searchPlaceholder}
            className="min-h-11 text-base"
          />
          <button
            type="button"
            onClick={closeSearch}
            aria-label={locale === "en" ? "Close search" : "إغلاق البحث"}
            className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl border border-border bg-surface text-text-secondary hover:bg-surface-secondary"
          >
            <X aria-hidden="true" className="size-4" />
          </button>
        </div>
      )}
    </header>
  );
}
