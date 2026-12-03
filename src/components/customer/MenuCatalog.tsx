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
  Sparkles,
  Flame,
  Tag,
  UtensilsCrossed,
  ArrowLeft,
  ShoppingBag,
  AlertTriangle,
  ArrowRight,
  Check,
  Copy,
  Zap,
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
}

export function MenuCatalog({
  categories,
  products,
  initialCategory = "all",
}: MenuCatalogProps) {
  const router = useRouter();
  const { addItem, totalItems, subtotal } = useCart();
  const { showToast } = useToast();
  const { t, locale } = useTranslation();

  // Search & Filter State
  const [activeProducts, setActiveProducts] = React.useState<MenuItem[]>(products);
  const [activeCategories, setActiveCategories] = React.useState<MenuCategory[]>(categories);
  const label = useMenuLabels(locale, [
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
    "all" | "bestseller" | "offers" | "new"
  >("all");
  const [activePromos, setActivePromos] = React.useState<Promotion[]>([]);
  const restaurantSettings = usePublicSettings();
  const [recentlyAddedId, setRecentlyAddedId] = React.useState<string | null>(null);
  const [copiedCouponCode, setCopiedCouponCode] = React.useState<string | null>(null);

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

  const [catalogStatus, setCatalogStatus] = React.useState<"loading" | "ready" | "error">("loading");

  React.useEffect(() => {
    let isMounted = true;
    let request = 0;
    let hasLoaded = false;

    async function refreshCatalog() {
      if (document.visibilityState === "hidden") return;
      const version = ++request;
      void getPromotions().then((promos) => {
        if (!isMounted || version !== request) return;
        const now = new Date();
        setActivePromos(promos.filter((promotion) => promotion.isActive && new Date(promotion.endDate) >= now));
      }).catch(() => {});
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

    void refreshCatalog();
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
  }, []);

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
    } else if (activeFilterTab === "new") {
      result = result.filter((p) => p.isNew);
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

  const handleDirectOrder = (e: React.MouseEvent, product: MenuItem) => {
    e.stopPropagation();
    if (!product.isAvailable) return;

    // If product has variants or required modifiers, redirect to details page to customize
    const hasVariants = product.variants && product.variants.length > 0;
    const hasRequiredModifiers = product.modifiers?.some((m) => m.required);
    if (hasVariants || hasRequiredModifiers) {
      router.push(`/product/${product.id}`);
      return;
    }

    addItem(product, 1);
    router.push("/checkout");
  };

  return (
    <div className="menu-catalog w-full space-y-3 sm:space-y-4 pb-24 text-start">
      {/* 1. Menu Title */}
      <div className="bg-surface/80 border-b border-border/70 py-2 sm:py-3">
        <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-2">
            <span className="shrink-0 text-base sm:text-lg">🇪🇬</span>
            <div className="min-w-0">
              <h1 className="truncate font-serif text-sm font-black tracking-tight text-text-primary sm:text-base">
                {t.menuTitle}
              </h1>
              <p className="hidden truncate text-xs text-text-muted sm:block">{t.menuSubtitle}</p>
            </div>
          </div>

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

      <div className="border-y border-border bg-surface">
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
                <LayoutGrid aria-hidden="true" className="size-4" />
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

          <div role="group" aria-label={locale === "en" ? "Quick filters" : "فلاتر سريعة"} className="grid grid-cols-3 divide-x rtl:divide-x-reverse divide-border rounded-xl border border-border bg-surface-secondary p-0.5 text-xs font-bold sm:divide-x-0">
            {[
              { id: "bestseller" as const, name: t.bestSellers, Icon: Flame },
              { id: "offers" as const, name: t.offers, Icon: Tag },
              { id: "new" as const, name: t.newItems, Icon: Sparkles },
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
                  className={`flex min-h-10 min-w-0 items-center justify-center gap-1 rounded-[9px] px-1.5 py-1 text-center leading-tight sm:px-3 ${selected ? "bg-surface text-primary shadow-xs" : "text-text-secondary hover:text-text-primary"}`}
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
      <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 space-y-2 sm:space-y-3">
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
          <div role="status">
            <span className="sr-only">{locale === "en" ? "Preparing the menu" : "تجهيز قائمة الطعام"}</span>
            <div aria-hidden="true" className="grid grid-cols-2 gap-2.5 sm:gap-4 md:grid-cols-3 lg:grid-cols-4 lg:gap-5">
              {Array.from({ length: 8 }, (_, index) => (
                <div key={index} className="overflow-hidden rounded-2xl border border-border/80 bg-surface">
                  <div className="menu-dish-photo aspect-[4/3] bg-surface-secondary motion-safe:animate-pulse" />
                  <div className="space-y-2 p-3 sm:p-4">
                    <div className="h-3 w-3/4 rounded bg-surface-secondary" />
                    <div className="h-3 w-1/3 rounded bg-surface-secondary" />
                    <div className="h-8 rounded-xl bg-surface-secondary" />
                  </div>
                </div>
              ))}
            </div>
          </div>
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

              return (
                <div
                  key={product.id}
                  style={{ animationDelay: `${Math.min(index, 5) * 28}ms` }}
                  className="menu-card-enter menu-dish-card bg-surface rounded-2xl border border-border/80 shadow-[0_2px_8px_rgba(0,0,0,0.04)] hover:shadow-card-hover hover:border-primary/40 transition-all flex flex-col justify-between overflow-hidden group"
                >
                  <div className="flex flex-col flex-1">
                    {/* 1. Product Image Banner */}
                    <Link
                      href={`/product/${product.id}`}
                      className="menu-dish-photo relative block overflow-hidden bg-surface-secondary shrink-0 w-full aspect-[4/3]"
                    >
                      {product.imageUrl ? (
                        <Image
                          unoptimized
                          src={product.imageUrl}
                          alt={label(product.name)}
                          fill
                          className="object-cover group-hover:scale-105 transition-transform duration-300"
                          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-text-muted">
                          <UtensilsCrossed className="w-8 h-8" />
                        </div>
                      )}

                      <h3 className="menu-dish-photo-title hidden">
                        {label(product.name)}
                      </h3>

                      {/* Badges Container */}
                      <div className="absolute top-2 right-2 flex flex-col gap-1 items-end z-10 pointer-events-none">
                        {product.isBestSeller && (
                          <span className="inline-flex items-center gap-1 rounded-full text-[9px] sm:text-[10px] font-bold px-2 py-0.5 bg-accent text-accent-foreground shadow-subtle">
                            <Flame className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
                            <span>{t.bestSellerBadge}</span>
                          </span>
                        )}
                        {product.isNew && (
                          <span className="inline-flex items-center gap-1 rounded-full text-[9px] sm:text-[10px] font-bold px-2 py-0.5 bg-primary text-primary-foreground shadow-subtle">
                            <Sparkles className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
                            <span>{t.newBadge}</span>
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

                    {/* 2. Card Content */}
                    <div className="p-3 sm:p-4 flex-1 flex flex-col justify-between space-y-2">
                      <div>
                        {/* Title: 2 lines allowed, never truncated to 1 line */}
                        <Link
                          href={`/product/${product.id}`}
                          className="menu-dish-title block group-hover:text-primary transition-colors"
                        >
                          <h3 className="font-extrabold text-xs sm:text-sm text-text-primary group-hover:text-primary transition-colors leading-snug line-clamp-2 min-h-[2.3rem]">
                            {label(product.name)}
                          </h3>
                        </Link>

                        {Boolean(product.calories) && (
                          <div className="text-text-muted text-[10px] sm:text-xs flex items-center gap-1 mt-1">
                            <span>
                              {t.calories}: {product.calories} {t.caloriesUnit}
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Dedicated Price Container - completely separated from title and button */}
                      <div className="menu-dish-price-row pt-2 border-t border-border/50 flex items-baseline justify-between gap-1.5">
                        <div className="flex items-baseline gap-1 flex-wrap">
                          <span className="menu-dish-price text-sm sm:text-base font-black text-primary font-mono tabular-nums">
                            {product.price}
                          </span>
                          <span className="text-[10px] sm:text-xs font-bold text-text-secondary">
                            {t.currency}
                          </span>
                          {hasDiscount && (
                            <span className="text-[10px] sm:text-xs text-text-muted line-through font-mono tabular-nums">
                              {product.originalPrice} {t.currency}
                            </span>
                          )}
                        </div>

                        {hasDiscount && (
                          <span className="text-[10px] font-black text-rose-600 dark:text-rose-400 bg-rose-500/10 px-1.5 py-0.5 rounded font-mono">
                            -{discountPercent}%
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* 3. Action Buttons: Direct Order + Add to Cart */}
                  <div className="p-2 sm:p-3 pt-0 sm:pt-0">
                    <div className="grid grid-cols-2 gap-1.5 w-full">
                      {/* Direct Order Button (اطلب الآن) */}
                      <button
                        type="button"
                        disabled={!product.isAvailable}
                        onClick={(e) => handleDirectOrder(e, product)}
                        className="h-8 sm:h-9 px-1 sm:px-2 rounded-xl text-[11px] sm:text-xs font-black flex items-center justify-center gap-1 transition-all bg-primary hover:bg-primary-hover text-primary-foreground shadow-2xs active:scale-[0.98] disabled:opacity-40 cursor-pointer"
                        title={locale === "en" ? "Order Now" : "اطلب الآن وتأكيد فوري"}
                      >
                        <Zap className="w-3.5 h-3.5 text-amber-300 fill-amber-300 shrink-0" />
                        <span className="whitespace-nowrap leading-none">
                          {locale === "en" ? "Order Now" : "اطلب الآن"}
                        </span>
                      </button>

                      {/* Add to Cart Button (للسلة) */}
                      <button
                        type="button"
                        disabled={!product.isAvailable}
                        onClick={(e) => handleQuickAdd(e, product)}
                        className={`h-8 sm:h-9 px-1 sm:px-2 rounded-xl text-[11px] sm:text-xs font-bold flex items-center justify-center gap-1 transition-all border active:scale-[0.98] disabled:opacity-40 cursor-pointer ${
                          isRecentlyAdded
                            ? "border-emerald-500 text-emerald-600 bg-emerald-500/10"
                            : "border-border/80 bg-surface hover:bg-surface-secondary text-text-primary shadow-2xs"
                        }`}
                        title={locale === "en" ? "Add to Cart" : "إضافة إلى السلة"}
                      >
                        {isRecentlyAdded ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                            <span className="whitespace-nowrap leading-none text-emerald-600 font-bold">
                              {locale === "en" ? "Added!" : "تمت!"}
                            </span>
                          </>
                        ) : (
                          <>
                            <Plus className="w-3.5 h-3.5 shrink-0 text-text-muted" />
                            <span className="whitespace-nowrap leading-none">
                              {locale === "en" ? "Add" : "للسلة"}
                            </span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 4. Floating Cart Bar (Appears when cart has items, sits cleanly above mobile bottom nav) */}
      {totalItems > 0 && (
        <div className="fixed bottom-[calc(4.5rem+env(safe-area-inset-bottom))] md:bottom-6 inset-x-0 z-30 px-3 sm:px-4 pointer-events-none animate-in slide-in-from-bottom-3 duration-200">
          <div className="max-w-md mx-auto pointer-events-auto p-3 bg-surface/95 backdrop-blur-md border border-primary/30 rounded-2xl shadow-[0_8px_30px_rgba(0,0,0,0.12)] flex items-center justify-between gap-3">
            <div className="space-y-0.5 text-start min-w-0">
              <div className="flex items-center gap-1.5 text-xs font-bold text-text-primary">
                <ShoppingBag className="w-4 h-4 text-primary shrink-0" />
                <span className="truncate">
                  {t.cartTitle}: {totalItems} {totalItems === 1 ? t.cartItemSingle : t.cartItems}
                </span>
              </div>
              <span className="text-xs text-text-muted block truncate">
                {t.total}:{" "}
                <strong className="text-primary font-bold font-mono">
                  {subtotal} {t.currency}
                </strong>
              </span>
            </div>

            <Link href="/cart" className="shrink-0">
              <Button size="sm" variant="primary" className="gap-1.5 px-4 h-9 font-bold shadow-card rounded-xl">
                <span>{t.checkoutBtn}</span>
                {locale === "ar" ? (
                  <ArrowLeft className="w-3.5 h-3.5" />
                ) : (
                  <ArrowRight className="w-3.5 h-3.5" />
                )}
              </Button>
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
