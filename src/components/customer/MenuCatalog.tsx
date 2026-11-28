"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  Search,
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
import type { SystemGeneralSettings } from "@/types/restaurant";
import { getPromotions } from "@/lib/services/discount-engine";
import { getGeneralSettings } from "@/lib/services/settings-service";
import { getCustomerMenuProducts } from "@/lib/services/product-service";
import { getActiveCategories } from "@/lib/services/category-service";
import { initialSettings } from "@/data/defaults/settings";
import { useCart } from "@/lib/context/cart-context";
import { useTranslation } from "@/lib/i18n";
import {
  Button,
  SearchInput,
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
  const [searchQuery, setSearchQuery] = React.useState("");
  const [isSearchOpen, setIsSearchOpen] = React.useState(false);
  const [selectedCategory, setSelectedCategory] = React.useState<string>(initialCategory);
  const [activeFilterTab, setActiveFilterTab] = React.useState<
    "all" | "bestseller" | "offers" | "new"
  >("all");
  const [activePromos, setActivePromos] = React.useState<Promotion[]>([]);
  const [restaurantSettings, setRestaurantSettings] = React.useState<SystemGeneralSettings>(initialSettings.general);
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

  // Load active promotions, settings and client-side updated products/categories
  React.useEffect(() => {
    let isMounted = true;
    getPromotions().then((list) => {
      if (isMounted) {
        const now = new Date();
        const active = list.filter((p) => p.isActive && new Date(p.endDate) >= now);
        setActivePromos(active);
      }
    });
    const fetchSettings = () => {
      getGeneralSettings().then((res) => {
        if (isMounted) {
          setRestaurantSettings(res);
        }
      });
    };
    fetchSettings();

    const handleBranding = (e: Event) => {
      const custom = e as CustomEvent<SystemGeneralSettings>;
      if (custom.detail && isMounted) {
        setRestaurantSettings(custom.detail);
      } else {
        fetchSettings();
      }
    };
    window.addEventListener("sofra-branding-updated", handleBranding);

    Promise.all([getActiveCategories(), getCustomerMenuProducts()]).then(([cats, prods]) => {
      if (isMounted) {
        const activeIds = new Set(cats.map((category) => category.id));
        setActiveProducts(prods.filter((product) => activeIds.has(product.categoryId)));
        setActiveCategories(cats);
      }
    });
    return () => {
      isMounted = false;
      window.removeEventListener("sofra-branding-updated", handleBranding);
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
          p.description?.ar?.toLowerCase().includes(q) ||
          p.description?.en?.toLowerCase().includes(q)
      );
    }

    return result;
  }, [activeProducts, selectedCategory, activeFilterTab, searchQuery, activePromos]);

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
          ? `Added "${product.name.en || product.name.ar}" successfully.`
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
    <div className="w-full space-y-3 sm:space-y-4 pb-24 text-start">
      {/* 1. Ultra-Compact Header & Search Toggle */}
      <div className="bg-surface/80 border-b border-border/70 py-2 sm:py-3">
        <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-3">
            {/* Title & Egyptian Identity */}
            <div className="flex items-center gap-2 min-w-0">
              <span className="text-base sm:text-lg shrink-0">🇪🇬</span>
              <div className="min-w-0">
                <h1 className="text-sm sm:text-base font-black text-text-primary tracking-tight font-serif truncate">
                  {t.menuTitle}
                </h1>
                <p className="text-[11px] sm:text-xs text-text-muted truncate hidden sm:block">
                  {t.menuSubtitle}
                </p>
              </div>
            </div>

            {/* Quick Search Icon Button */}
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setIsSearchOpen((prev) => !prev)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer border shadow-2xs ${
                  isSearchOpen || searchQuery.trim()
                    ? "bg-primary text-white border-primary shadow-xs"
                    : "bg-surface border-border/80 text-text-secondary hover:text-text-primary hover:border-primary/50"
                }`}
                title={locale === "en" ? "Search dishes" : "البحث في الوجبات"}
                aria-label={locale === "en" ? "Search dishes" : "البحث في الوجبات"}
                aria-expanded={isSearchOpen}
              >
                <Search className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                <span className="text-2xs sm:text-xs font-bold">
                  {locale === "en" ? "Search" : "بحث"}
                </span>
              </button>
            </div>
          </div>

          {/* Expandable Search Input Bar (Toggled when user clicks search icon) */}
          {isSearchOpen && (
            <div className="pt-2.5 animate-in fade-in slide-in-from-top-2 duration-200">
              <div className="relative flex items-center gap-2 max-w-xl mx-auto">
                <div className="flex-1">
                  <SearchInput
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onClear={() => {
                      setSearchQuery("");
                    }}
                    autoFocus
                    aria-label={t.searchPlaceholder}
                    placeholder={t.searchPlaceholder}
                    className="py-2 bg-surface border-primary/50 focus:border-primary shadow-xs text-xs rounded-xl w-full"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery("");
                    setIsSearchOpen(false);
                  }}
                  className="px-2.5 py-1.5 rounded-xl text-text-muted hover:text-text-primary hover:bg-surface-secondary text-xs font-bold shrink-0 transition-colors cursor-pointer"
                >
                  {locale === "en" ? "Cancel" : "إلغاء"}
                </button>
              </div>
            </div>
          )}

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

      {/* 2. Unified Sticky Categories & Filters Navigation */}
      <div className="sticky top-16 z-30 bg-surface/95 backdrop-blur-md border-b border-border shadow-xs">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
          {/* Horizontal Categories Ribbon - Full width, smooth touch scroll on mobile */}
          <div className="flex items-center gap-2 overflow-x-auto scrollbar-none py-2.5 px-1 touch-pan-x">
            <button
              type="button"
              onClick={() => {
                setSelectedCategory("all");
                setActiveFilterTab("all");
              }}
              aria-pressed={selectedCategory === "all" && activeFilterTab === "all"}
              className={`px-4 py-2 rounded-2xl text-xs sm:text-sm font-bold shrink-0 transition-all cursor-pointer shadow-2xs ${
                selectedCategory === "all" && activeFilterTab === "all"
                  ? "bg-primary text-white shadow-xs scale-[1.02]"
                  : "bg-surface border border-border/80 text-text-secondary hover:text-text-primary hover:border-primary/40"
              }`}
            >
              {t.allCategories} ({activeProducts.length})
            </button>

            {activeCategories.map((cat) => {
              const count = activeProducts.filter((p) => p.categoryId === cat.id).length;
              const isSelected = selectedCategory === cat.id && activeFilterTab === "all";

              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    setSelectedCategory(cat.id);
                    setActiveFilterTab("all");
                  }}
                  aria-pressed={isSelected}
                  className={`px-4 py-2 rounded-2xl text-xs sm:text-sm font-bold shrink-0 transition-all flex items-center gap-1.5 cursor-pointer shadow-2xs ${
                    isSelected
                      ? "bg-primary text-white shadow-xs scale-[1.02]"
                      : "bg-surface border border-border/80 text-text-secondary hover:text-text-primary hover:border-primary/40"
                  }`}
                >
                  <span>{cat.name[locale] || cat.name.ar}</span>
                  <span
                    className={`text-[10px] sm:text-xs px-2 py-0.5 rounded-full font-mono ${
                      isSelected
                        ? "bg-white/25 text-white"
                        : "bg-surface-secondary border border-border/50 text-text-muted"
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}

            <div className="h-6 w-px bg-border shrink-0 mx-1" />

            {/* Special Filter Pills */}
            <button
              type="button"
              onClick={() => {
                setActiveFilterTab(activeFilterTab === "bestseller" ? "all" : "bestseller");
                setSelectedCategory("all");
              }}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl text-xs sm:text-sm font-bold shrink-0 transition-all cursor-pointer shadow-2xs ${
                activeFilterTab === "bestseller"
                  ? "bg-amber-600 text-white shadow-xs scale-[1.02]"
                  : "bg-amber-500/10 border border-amber-500/25 text-amber-700 dark:text-amber-400 hover:bg-amber-500/20"
              }`}
            >
              <Flame className="w-3.5 h-3.5 text-amber-500" />
              <span>{t.bestSellers}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveFilterTab(activeFilterTab === "offers" ? "all" : "offers");
                setSelectedCategory("all");
              }}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl text-xs sm:text-sm font-bold shrink-0 transition-all cursor-pointer shadow-2xs ${
                activeFilterTab === "offers"
                  ? "bg-emerald-600 text-white shadow-xs scale-[1.02]"
                  : "bg-emerald-500/10 border border-emerald-500/25 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-500/20"
              }`}
            >
              <Tag className="w-3.5 h-3.5 text-emerald-500" />
              <span>{t.offers}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveFilterTab(activeFilterTab === "new" ? "all" : "new");
                setSelectedCategory("all");
              }}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl text-xs sm:text-sm font-bold shrink-0 transition-all cursor-pointer shadow-2xs ${
                activeFilterTab === "new"
                  ? "bg-primary text-white shadow-xs scale-[1.02]"
                  : "bg-surface border border-border/80 text-text-secondary hover:text-text-primary hover:border-primary/40"
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-primary" />
              <span>{t.newItems}</span>
            </button>
          </div>
        </div>
      </div>

      {/* 3. Product Cards Grid */}
      <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 space-y-4">
        <div className="flex items-center justify-between text-xs text-text-muted">
          <span>
            {searchQuery
              ? `${t.searchResultsFor} "${searchQuery}": ${filteredProducts.length} ${t.dishesCount}`
              : `${t.showing} ${filteredProducts.length} ${t.of} ${activeProducts.length} ${t.dishesCount}`}
          </span>
          {(searchQuery || selectedCategory !== "all" || activeFilterTab !== "all") && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setSelectedCategory("all");
                setActiveFilterTab("all");
              }}
              className="text-primary hover:underline font-bold text-2xs cursor-pointer"
            >
              {t.resetFilters}
            </button>
          )}
        </div>

        {filteredProducts.length === 0 ? (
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
                    setSearchQuery("");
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
            {filteredProducts.map((product) => {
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
                  className="bg-surface rounded-2xl border border-border/80 shadow-[0_2px_8px_rgba(0,0,0,0.04)] hover:shadow-card-hover hover:border-primary/40 transition-all flex flex-col justify-between overflow-hidden group"
                >
                  <div className="flex flex-col flex-1">
                    {/* 1. Product Image Banner */}
                    <Link
                      href={`/product/${product.id}`}
                      className="relative block overflow-hidden bg-surface-secondary shrink-0 w-full aspect-[4/3]"
                    >
                      {product.imageUrl ? (
                        <Image
                          unoptimized
                          src={product.imageUrl}
                          alt={locale === "en" ? product.name.en : product.name.ar}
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
                          <span className="inline-flex items-center gap-1 rounded-full text-[9px] sm:text-[10px] font-bold px-2 py-0.5 bg-amber-600 text-white shadow-subtle">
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
                          <span className="inline-flex items-center gap-1 rounded-full text-[9px] sm:text-[10px] font-bold px-2 py-0.5 bg-amber-600 text-white shadow-subtle">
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
                          className="block group-hover:text-primary transition-colors"
                        >
                          <h3 className="font-extrabold text-xs sm:text-sm text-text-primary group-hover:text-primary transition-colors leading-snug line-clamp-2 min-h-[2.3rem]">
                            {locale === "en" ? product.name.en || product.name.ar : product.name.ar}
                          </h3>
                        </Link>

                        {/* Subtitle / Secondary Name */}
                        <span className="text-[10px] sm:text-xs text-text-muted font-mono block truncate mt-0.5">
                          {locale === "en" ? product.name.ar : product.name.en}
                        </span>

                        {product.calories && (
                          <div className="text-text-muted text-[10px] sm:text-xs flex items-center gap-1 mt-1">
                            <span>
                              {t.calories}: {product.calories} {t.caloriesUnit}
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Dedicated Price Container - completely separated from title and button */}
                      <div className="pt-2 border-t border-border/50 flex items-baseline justify-between gap-1.5">
                        <div className="flex items-baseline gap-1 flex-wrap">
                          <span className="text-sm sm:text-base font-black text-primary font-mono tabular-nums">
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
                        className="h-8 sm:h-9 px-1 sm:px-2 rounded-xl text-[11px] sm:text-xs font-black flex items-center justify-center gap-1 transition-all bg-primary hover:bg-primary-hover text-white shadow-2xs active:scale-[0.98] disabled:opacity-40 cursor-pointer"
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
