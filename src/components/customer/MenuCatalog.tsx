"use client";

import { useMenuLabels } from "@/lib/use-menu-labels";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  Search,
  ChevronDown,
  LayoutGrid,
  Plus,
  ArrowDown,
  Flame,
  Tag,
  UtensilsCrossed,
  AlertTriangle,
  Check,
  Copy,
} from "lucide-react";
import type { MenuItem, MenuCategory, Promotion } from "@/types";
import { getPromotions } from "@/lib/services/discount-engine";
import { useMenuSearch } from "@/lib/context/menu-search";
import { usePublicSettings } from "@/lib/context/public-settings";
import { getCustomerMenuProducts } from "@/lib/services/product-service";
import { getActiveCategories } from "@/lib/services/category-service";
import { useCart } from "@/lib/context/cart-context";
import { useTranslation } from "@/lib/i18n";
import {
  Button,
  EmptyState,
  useToast,
} from "@/components/ui";

interface MenuCatalogProps {
  categories: MenuCategory[];
  products: MenuItem[];
  initialCategory?: string;
  initialCatalogReady?: boolean;
}

export function MenuCatalog({
  categories,
  products,
  initialCategory = "all",
  initialCatalogReady = false,
}: MenuCatalogProps) {
  const router = useRouter();
  const { addItem } = useCart();
  const { showToast } = useToast();
  const { t, locale } = useTranslation();

  // Search & Filter State
  const [activeProducts, setActiveProducts] = React.useState<MenuItem[]>(products);
  const [activeCategories, setActiveCategories] = React.useState<MenuCategory[]>(categories);
  const restaurantSettings = usePublicSettings();
  const banner = restaurantSettings.branding.menuBanner;
  const label = useMenuLabels(locale, [
    banner?.title,
    banner?.description,
    ...activeCategories.map((category) => category.name),
    ...activeProducts.map((product) => product.name),
  ]);
  const menuSearch = useMenuSearch();
  const searchQuery = menuSearch?.searchQuery ?? "";
  const setSearchQuery = menuSearch?.setSearchQuery;
  const [selectedCategory, setSelectedCategory] = React.useState<string>(initialCategory);
  const [isCategoryOpen, setIsCategoryOpen] = React.useState(false);
  const categoryPicker = React.useRef<HTMLDivElement>(null);
  const categoryTrigger = React.useRef<HTMLButtonElement>(null);
  const categoryPanelId = React.useId();
  const currentCategory = activeCategories.find((category) => category.id === selectedCategory);
  const categoryCounts = new Map<string, number>();
  for (const product of activeProducts) {
    categoryCounts.set(product.categoryId, (categoryCounts.get(product.categoryId) ?? 0) + 1);
  }
  const categoryOptions = [
    { id: "all", name: t.allCategories, imageUrl: undefined, count: activeProducts.length },
    ...activeCategories.map((category) => ({
      id: category.id,
      name: label(category.name),
      imageUrl: category.imageUrl,
      count: categoryCounts.get(category.id) ?? 0,
    })),
  ];

  React.useEffect(() => {
    if (!isCategoryOpen) return;
    function closeOnOutsidePress(event: PointerEvent) {
      if (event.target instanceof Node && !categoryPicker.current?.contains(event.target)) {
        setIsCategoryOpen(false);
      }
    }
    document.addEventListener("pointerdown", closeOnOutsidePress);
    return () => document.removeEventListener("pointerdown", closeOnOutsidePress);
  }, [isCategoryOpen]);
  const [activeFilterTab, setActiveFilterTab] = React.useState<
    "all" | "bestseller" | "offers"
  >("all");
  const [activePromos, setActivePromos] = React.useState<Promotion[]>([]);
  const [recentlyAddedId, setRecentlyAddedId] = React.useState<string | null>(null);
  const [copiedCouponCode, setCopiedCouponCode] = React.useState<string | null>(null);
  const bannerImage = banner?.imageUrl || restaurantSettings.branding.coverUrl
    || activeProducts.find((product) => product.isBestSeller && product.isAvailable && product.imageUrl)?.imageUrl
    || activeProducts.find((product) => product.isAvailable && product.imageUrl)?.imageUrl;
  const bannerTitle = label(banner?.title) || (locale === "en" ? "Discover the flavors of Sofra" : "اكتشف نكهات سفرة");
  const bannerDescription = label(banner?.description);
  const showBanner = initialCategory === "all" && !searchQuery.trim() && banner?.enabled !== false;

  const handleCopyPromo = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      showToast({
        title: locale === "en" ? "Could not copy coupon" : "تعذّر نسخ الكوبون",
        description: code,
        type: "error",
      });
      return;
    }
    setCopiedCouponCode(code);
    setTimeout(() => {
      setCopiedCouponCode((curr) => (curr === code ? null : curr));
    }, 1800);
    showToast({
      title: locale === "en" ? `Coupon "${code}" copied` : `تم نسخ كود الخصم "${code}"`,
      description: locale === "en" ? "Paste coupon in cart to apply discount." : "الصق الكوبون في صفحة السلة لتطبيق الخصم فوراً.",
      type: "success",
    });
  };

  const [catalogStatus, setCatalogStatus] = React.useState<"loading" | "ready" | "error">(initialCatalogReady ? "ready" : "loading");

  React.useEffect(() => {
    let isMounted = true;
    let request = 0;
    let hasLoaded = initialCatalogReady;

    function refreshPromotions(version: number) {
      void getPromotions().then((promos) => {
        if (!isMounted || version !== request) return;
        const now = new Date();
        setActivePromos(promos.filter((promotion) => promotion.isActive && new Date(promotion.endDate) >= now));
      }).catch(() => {});
    }

    async function refreshCatalog() {
      if (document.visibilityState === "hidden") return;
      const version = ++request;
      refreshPromotions(version);
      try {
        const [cats, prods] = await Promise.all([getActiveCategories(), getCustomerMenuProducts()]);
        if (!isMounted || version !== request) return;
        const activeIds = new Set(cats.map((category) => category.id));
        setActiveProducts(prods.filter((product) => activeIds.has(product.categoryId)));
        setActiveCategories(cats);
        setSelectedCategory((selected) => activeIds.has(selected) ? selected : "all");
        setCatalogStatus("ready");
        hasLoaded = true;
      } catch {
        if (isMounted && version === request && !hasLoaded) setCatalogStatus("error");
      }
    }

    if (initialCatalogReady) refreshPromotions(request);
    else void refreshCatalog();
    const timer = window.setInterval(refreshCatalog, 30_000);
    const events = ["focus", "sofra-products-updated", "sofra-categories-updated"];
    events.forEach((event) => window.addEventListener(event, refreshCatalog));
    document.addEventListener("visibilitychange", refreshCatalog);
    return () => {
      isMounted = false;
      window.clearInterval(timer);
      events.forEach((event) => window.removeEventListener(event, refreshCatalog));
      document.removeEventListener("visibilitychange", refreshCatalog);
    };
  }, [initialCatalogReady]);

  // Filtering Logic
  const filteredProducts = React.useMemo(() => {
    let result = activeProducts;

    // Filter by Special Tab
    if (activeFilterTab === "bestseller") {
      result = result.filter((p) => p.isBestSeller);
    } else if (activeFilterTab === "offers") {
      // Include items with item-level discounts OR items targeted by active promotions
      result = result.filter((p) => {
        const hasOriginalPriceDiscount = p.originalPrice !== undefined && p.originalPrice > p.price;
        const isTargetedByPromo = activePromos.some((promo) => {
          if (promo.targetType === "specific_products") {
            return promo.targetProductIds?.includes(p.id);
          }
          if (promo.targetType === "specific_categories") {
            return promo.targetCategoryIds?.includes(p.categoryId);
          }
          return false;
        });
        return hasOriginalPriceDiscount || isTargetedByPromo;
      });
    }

    // Filter by Category
    if (selectedCategory !== "all") {
      result = result.filter((p) => p.categoryId === selectedCategory);
    }

    // Filter by Search Query (Name AR, Name EN, Description AR)
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(
        (p) =>
          p.name.ar.toLowerCase().includes(q) ||
          p.name.en.toLowerCase().includes(q) ||
          label(p.name).toLowerCase().includes(q) ||
          p.description?.ar?.toLowerCase().includes(q) ||
          p.description?.en?.toLowerCase().includes(q)
      );
    }

    return result;
  }, [activeProducts, selectedCategory, activeFilterTab, searchQuery, activePromos, label]);

  // Quick Add to Cart Handler
  const handleQuickAdd = (e: React.MouseEvent, product: MenuItem) => {
    e.preventDefault();
    e.stopPropagation();

    // If product has variants or required modifiers, redirect to details page to customize
    const hasVariants = product.variants && product.variants.length > 0;
    const hasRequiredModifiers = product.modifiers?.some((m) => m.required);
    if (hasVariants || hasRequiredModifiers) {
      router.push(`/product/${product.id}`);
      return;
    }

    addItem(product, 1);
    setRecentlyAddedId(product.id);
    setTimeout(() => {
      setRecentlyAddedId((curr) => (curr === product.id ? null : curr));
    }, 1500);

    showToast({
      title: locale === "en" ? "Added to Cart" : "تمت الإضافة إلى السلة",
      description:
        locale === "en"
          ? `Added "${label(product.name)}" successfully.`
          : `أضيف "${product.name.ar}" بنجاح.`,
      type: "success",
    });
  };

  return (
    <div className="menu-catalog w-full space-y-3 sm:space-y-4 pb-6 sm:pb-8 text-start">
      <div className="mx-auto w-full max-w-7xl px-3.5 pt-2 sm:px-6 sm:pt-4 lg:px-8">
        {showBanner && (
          <section aria-labelledby="menu-banner-title" className="sofra-menu-banner relative isolate grid min-h-44 grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] overflow-hidden rounded-[1.4rem] border border-white/10 sm:min-h-56 lg:min-h-72">
            <div className={`z-10 flex min-w-0 flex-col items-start justify-center gap-2 p-4 sm:gap-3 sm:p-8 lg:p-10 ${bannerImage ? "" : "col-span-2"}`}>
              <h2 id="menu-banner-title" className="break-words text-xl font-black leading-tight text-[#fff5e7] sm:text-3xl lg:text-5xl">{bannerTitle}</h2>
              {bannerDescription && <p className="max-w-md break-words text-xs leading-relaxed text-[#f2dcc7] sm:text-base">{bannerDescription}</p>}
              <a href="#menu-dishes" className="mt-1 inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-[#ffe5c4] px-2.5 py-1 text-xs font-extrabold text-[#362014] hover:bg-white sm:px-4 sm:text-sm">
                {locale === "en" ? "Browse dishes" : "تصفح الأصناف"}
                <ArrowDown aria-hidden="true" className="size-3.5 shrink-0" />
              </a>
            </div>
            {bannerImage && (
              <div className="sofra-banner-photo relative min-h-full">
                <Image src={bannerImage} alt="" fill unoptimized loading="eager" sizes="(max-width: 640px) 46vw, 40vw" className="object-cover" />
              </div>
            )}
          </section>
        )}

        <div className="mt-3 sm:mt-4">
          <h1 className="text-base font-black text-text-primary sm:text-xl">{t.menuTitle}</h1>
          <p className="hidden text-xs text-text-secondary sm:block">{t.menuSubtitle}</p>
          {/* Temporary Closure Notice if applicable */}
          {(!restaurantSettings.orderingSettings.isAcceptingOrders ||
            restaurantSettings.operatingHours.isTemporarilyClosed) && (
            <div className="mt-2 p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-700 dark:text-amber-300 text-xs font-bold flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600 dark:text-amber-400" />
              <span className="truncate">
                {restaurantSettings.operatingHours.temporaryClosureReason ||
                  (locale === "en"
                    ? "We apologize, the restaurant is temporarily not accepting new orders."
                    : "نعتذر، المطعم متوقف عن استقبال الطلبات مؤقتاً.")}
              </span>
            </div>
          )}
        </div>
      </div>

      <div className="border-y border-border bg-surface/90">
        <div className="mx-auto grid max-w-7xl gap-2 px-3 py-2 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:px-6 lg:px-8">
          <div
            ref={categoryPicker}
            className="relative min-w-0"
            onBlur={(event) => {
              if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) {
                setIsCategoryOpen(false);
              }
            }}
            onKeyDown={(event) => {
              if (event.key === "Escape" && isCategoryOpen) {
                setIsCategoryOpen(false);
                categoryTrigger.current?.focus();
              }
            }}
          >
            <button
              ref={categoryTrigger}
              type="button"
              aria-label={`${locale === "en" ? "Menu categories" : "أقسام المنيو"}: ${currentCategory ? label(currentCategory.name) : t.allCategories}`}
              aria-expanded={isCategoryOpen}
              aria-controls={isCategoryOpen ? categoryPanelId : undefined}
              onClick={() => setIsCategoryOpen((open) => !open)}
              className="flex min-h-12 w-full items-center gap-2.5 rounded-xl border border-primary/30 bg-primary-subtle px-2.5 py-1.5 text-start text-text-primary hover:border-primary focus-visible:outline-2 focus-visible:outline-primary"
            >
              <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary text-primary-foreground">
                {currentCategory?.imageUrl ? <Image src={currentCategory.imageUrl} alt="" width={32} height={32} unoptimized className="size-8 rounded-lg object-cover" />
                  : <LayoutGrid aria-hidden="true" className="size-4" />}
              </span>
              <span className="min-w-0 flex-1 truncate text-sm font-bold">
                {currentCategory ? label(currentCategory.name) : t.allCategories}
              </span>
              <span className="rounded-md bg-surface px-2 py-0.5 text-xs font-semibold text-text-secondary tabular-nums">
                {currentCategory ? (categoryCounts.get(currentCategory.id) ?? 0) : activeProducts.length}
              </span>
              <ChevronDown aria-hidden="true" className={`size-4 shrink-0 text-primary transition-transform motion-reduce:transition-none ${isCategoryOpen ? "rotate-180" : ""}`} />
            </button>

            {isCategoryOpen && (
              <div id={categoryPanelId} className="absolute inset-x-0 top-full z-30 mt-1.5 overflow-hidden rounded-2xl border border-border bg-surface shadow-xl">
                <div className="border-b border-border bg-surface-secondary px-3 py-2 text-xs font-bold text-text-secondary">
                  {locale === "en" ? "Menu categories" : "أقسام المنيو"}
                </div>
                <ul className="max-h-[min(20rem,48dvh)] space-y-0.5 overflow-y-auto overscroll-contain p-1.5">
                  {categoryOptions.map((category) => {
                    const selected = category.id === selectedCategory && activeFilterTab === "all";
                    return (
                      <li key={category.id}>
                        <button
                          type="button"
                          aria-pressed={selected}
                          onClick={() => {
                            setSelectedCategory(category.id);
                            setActiveFilterTab("all");
                            setIsCategoryOpen(false);
                            categoryTrigger.current?.focus();
                          }}
                          className={`flex min-h-11 w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-start text-sm font-semibold focus-visible:outline-2 focus-visible:outline-primary ${selected ? "bg-primary-subtle text-text-primary" : "text-text-primary hover:bg-surface-secondary"}`}
                        >
                          {category.imageUrl ? (
                            <Image src={category.imageUrl} alt="" width={32} height={32} unoptimized className="size-8 shrink-0 rounded-lg object-cover" />
                          ) : (
                            <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-surface-secondary text-primary">
                              {category.id === "all" ? <LayoutGrid aria-hidden="true" className="size-4" /> : <UtensilsCrossed aria-hidden="true" className="size-4" />}
                            </span>
                          )}
                          <span className="min-w-0 flex-1 break-words">{category.name}</span>
                          <span className="shrink-0 rounded-md bg-surface-secondary px-2 py-0.5 text-xs text-text-secondary tabular-nums">{category.count}</span>
                          {selected && <Check aria-hidden="true" className="size-4 shrink-0 text-primary" />}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </div>

          <div role="group" aria-label={locale === "en" ? "Quick filters" : "فلاتر سريعة"} className="grid grid-cols-2 divide-x rtl:divide-x-reverse divide-border rounded-xl border border-border p-0.5 text-xs font-bold sm:divide-x-0">
            {[
              { id: "bestseller" as const, name: t.bestSellers, Icon: Flame },
              { id: "offers" as const, name: t.offers, Icon: Tag },
            ].map(({ id, name, Icon }) => {
              const filter = id;
              const selected = activeFilterTab === filter;
              return (
                <button
                  key={filter}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => {
                    setActiveFilterTab(selected ? "all" : filter);
                    setSelectedCategory("all");
                  }}
                  className={`flex min-h-10 min-w-0 items-center justify-center gap-1 rounded-[9px] px-1.5 py-1 text-center leading-tight sm:px-3 ${selected ? "text-primary underline underline-offset-4" : "text-text-secondary hover:text-text-primary"}`}
                >
                  <Icon aria-hidden="true" className="size-3 shrink-0" />
                  <span>{name}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 3. Product Cards Grid */}
      <div id="menu-dishes" className="mx-auto w-full max-w-7xl scroll-mt-24 space-y-2 px-3.5 sm:space-y-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between text-xs text-text-muted">
          <span>
            {catalogStatus !== "ready" ? null : searchQuery
              ? `${t.searchResultsFor} "${searchQuery}": ${filteredProducts.length} ${t.dishesCount}`
              : `${t.showing} ${filteredProducts.length} ${t.of} ${activeProducts.length} ${t.dishesCount}`}
          </span>
          {(searchQuery || selectedCategory !== "all" || activeFilterTab !== "all") && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery?.("");
                setSelectedCategory("all");
                setActiveFilterTab("all");
              }}
              className="text-primary hover:underline font-bold text-2xs cursor-pointer"
            >
              {t.resetFilters}
            </button>
          )}
        </div>

        {catalogStatus === "loading" ? (
          <span role="status" className="sr-only">{locale === "en" ? "Preparing the menu" : "تجهيز قائمة الطعام"}</span>
        ) : catalogStatus === "error" ? (
          <p role="status" className="rounded-xl border border-border bg-surface p-5 text-center text-sm font-medium text-text-secondary">
            {locale === "en" ? "Could not load the menu. Refresh to try again." : "تعذّر تحميل الأصناف. حدّث الصفحة للمحاولة مرة تانية."}
          </p>
        ) : filteredProducts.length === 0 ? (
          <EmptyState
            icon={<Search className="w-6 h-6 text-text-muted" />}
            title={t.noResultsTitle}
            description={
              searchQuery
                ? `${t.noResultsDesc} ("${searchQuery}")`
                : t.noProductsCategory
            }
            action={
              (searchQuery || selectedCategory !== "all" || activeFilterTab !== "all") && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setSearchQuery?.("");
                    setSelectedCategory("all");
                    setActiveFilterTab("all");
                  }}
                >
                  {t.resetFilters}
                </Button>
              )
            }
          />
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-4 lg:gap-5">
            {filteredProducts.map((product, index) => {
              const hasDiscount =
                product.originalPrice !== undefined &&
                product.originalPrice > product.price;

              const discountPercent = hasDiscount
                ? Math.round(
                    ((product.originalPrice! - product.price) /
                      product.originalPrice!) *
                      100
                  )
                : 0;

              const targetedPromo = activePromos.find(
                (p) =>
                  (p.targetType === "specific_products" &&
                    p.targetProductIds?.includes(product.id)) ||
                  (p.targetType === "specific_categories" &&
                    p.targetCategoryIds?.includes(product.categoryId))
              );

              const isRecentlyAdded = recentlyAddedId === product.id;
              const productName = label(product.name);
              const description = locale === "en" ? product.description?.en || product.description?.ar : product.description?.ar;

              return (
                <article
                  key={product.id}
                  style={{ animationDelay: `${Math.round(index * Math.min(55, 850 / Math.max(1, filteredProducts.length - 1)))}ms` }}
                  className="menu-card-enter group flex min-w-0 flex-col overflow-hidden rounded-[1.2rem] border border-border/80 bg-surface p-1.5 shadow-sm transition-colors hover:border-primary/40 sm:p-2"
                >
                  <div className="flex flex-col flex-1">
                    {/* 1. Product Image Banner */}
                    <Link
                      href={`/product/${product.id}`}
                      className="relative block aspect-[6/5] w-full shrink-0 overflow-hidden rounded-[0.85rem] bg-surface-secondary"
                    >
                      {product.imageUrl ? (
                        <Image
                          unoptimized
                          loading={index < 6 ? "eager" : "lazy"}
                          decoding={index < 6 ? "sync" : "async"}
                          src={product.imageUrl}
                          alt={productName}
                          fill
                          className="object-cover group-hover:scale-105 transition-transform duration-300"
                          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-text-muted">
                          <UtensilsCrossed className="w-8 h-8" />
                        </div>
                      )}

                      {/* Badges Container */}
                      <div className="absolute top-2 right-2 flex flex-col gap-1 items-end z-10 pointer-events-none">
                        {product.isBestSeller && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-extrabold text-white drop-shadow-[0_1px_2px_#000] [text-shadow:0_1px_4px_#000,0_0_5px_#000]">
                            <Flame className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
                            <span>{t.bestSellerBadge}</span>
                          </span>
                        )}
                        {targetedPromo && !hasDiscount && (
                          <span className="inline-flex items-center gap-1 rounded-full text-[9px] sm:text-[10px] font-bold px-2 py-0.5 bg-accent text-accent-foreground shadow-subtle">
                            <Tag className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
                            <span>
                              {locale === "en"
                                ? targetedPromo.badgeText?.en || `Offer: ${targetedPromo.code}`
                                : targetedPromo.badgeText?.ar || `عرض: ${targetedPromo.code}`}
                            </span>
                          </span>
                        )}
                      </div>

                      {!product.isAvailable && (
                        <div className="absolute inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-2 text-center z-10">
                          <span className="px-2.5 py-1 rounded-lg bg-danger text-white text-xs font-bold shadow-md">
                            {t.soldOutBadge}
                          </span>
                        </div>
                      )}
                    </Link>

                    <div className="flex min-w-0 flex-1 flex-col gap-2 p-2 sm:p-3">
                      <div className="min-w-0">
                        <Link href={`/product/${product.id}`} className="block hover:text-primary">
                          <h3 className="line-clamp-2 break-words text-sm font-extrabold leading-tight sm:text-base">{productName}</h3>
                        </Link>
                        {description && <p className="mt-1 line-clamp-2 break-words text-[11px] leading-relaxed text-text-secondary sm:text-sm">{description}</p>}
                      </div>

                      <div className="mt-auto flex min-w-0 items-end justify-between gap-1 border-t border-border/70 pt-2">
                        <div className="min-w-0">
                          {hasDiscount && (
                            <div className="flex flex-wrap gap-x-1 text-[10px] text-text-muted">
                              <span className="line-through">{product.originalPrice} {t.currency}</span>
                              <span className="font-bold text-danger">−{discountPercent}%</span>
                            </div>
                          )}
                          <span className="menu-dish-price text-sm font-black text-primary tabular-nums sm:text-lg">{product.price}</span>
                          <span className="ms-1 whitespace-nowrap text-[10px] font-bold text-text-secondary sm:text-xs">{t.currency}</span>
                        </div>
                        <button
                          type="button"
                          disabled={!product.isAvailable}
                          onClick={(event) => handleQuickAdd(event, product)}
                          aria-label={locale === "en" ? `Add ${productName} to cart` : `إضافة ${productName} إلى السلة`}
                          className={`grid size-11 shrink-0 place-items-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-40 ${isRecentlyAdded ? "bg-success text-success-foreground" : "bg-primary text-primary-foreground hover:bg-primary-hover"}`}
                        >
                          {isRecentlyAdded ? <Check aria-hidden="true" className="size-5" /> : <Plus aria-hidden="true" className="size-5" />}
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

    </div>
  );
}
