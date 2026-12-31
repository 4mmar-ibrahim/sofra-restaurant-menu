"use client";

import { useMenuLabels } from "@/lib/use-menu-labels";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  Search,
  LayoutGrid,
  Plus,
  ArrowDown,
  ChevronLeft,
  ChevronRight,
  UtensilsCrossed,
  AlertTriangle,
  Check,
} from "lucide-react";
import type { MenuItem, MenuCategory } from "@/types";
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
  const categoryRail = React.useRef<HTMLDivElement>(null);
  const [railEdges, setRailEdges] = React.useState({ left: false, right: false });
  React.useEffect(() => {
    const rail = categoryRail.current;
    const list = rail?.firstElementChild;
    if (!rail || !list) return;
    function updateEdges() {
      if (!rail || !list) return;
      const viewport = rail.getBoundingClientRect();
      const content = list.getBoundingClientRect();
      const left = content.left < viewport.left - 2;
      const right = content.right > viewport.right + 2;
      setRailEdges((previous) => previous.left === left && previous.right === right ? previous : { left, right });
    }
    const observer = new ResizeObserver(updateEdges);
    observer.observe(rail);
    observer.observe(list);
    rail.addEventListener("scroll", updateEdges, { passive: true });
    return () => {
      observer.disconnect();
      rail.removeEventListener("scroll", updateEdges);
    };
  }, []);

  function scrollCategories(direction: -1 | 1) {
    const rail = categoryRail.current;
    if (!rail) return;
    rail.scrollBy({
      left: direction * rail.clientWidth * 0.75,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  }

  const categoryOptions = [
    { id: "all", name: t.allCategories, imageUrl: undefined },
    ...activeCategories.map((category) => ({
      id: category.id,
      name: label(category.name),
      imageUrl: category.imageUrl,
    })),
  ];

  const [recentlyAddedId, setRecentlyAddedId] = React.useState<string | null>(null);
  const bannerImage = banner?.imageUrl || restaurantSettings.branding.coverUrl
    || activeProducts.find((product) => product.isAvailable && product.imageUrl)?.imageUrl;
  const bannerTitle = label(banner?.title)
    || (locale === "en" ? restaurantSettings.restaurantName.en : restaurantSettings.restaurantName.ar);
  const bannerDescription = label(banner?.description)
    || (locale === "en" ? restaurantSettings.tagline?.en : restaurantSettings.tagline?.ar);
  const showBanner = initialCategory === "all" && !searchQuery.trim() && banner?.enabled !== false;

  const [catalogStatus, setCatalogStatus] = React.useState<"loading" | "ready" | "error">(initialCatalogReady ? "ready" : "loading");

  React.useEffect(() => {
    let isMounted = true;
    let request = 0;
    let hasLoaded = initialCatalogReady;

    async function refreshCatalog() {
      if (document.visibilityState === "hidden") return;
      const version = ++request;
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

    if (!initialCatalogReady) void refreshCatalog();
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
  }, [activeProducts, selectedCategory, searchQuery, label]);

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
    <div className="menu-catalog w-full space-y-4 pb-8 text-start sm:space-y-5 sm:pb-10">
      <div className="mx-auto w-full max-w-7xl px-3 pt-2.5 sm:px-6 sm:pt-4 lg:px-8">
        {showBanner && (
          <section
            aria-labelledby="menu-banner-title"
            className="sofra-menu-banner relative isolate min-h-[210px] overflow-hidden rounded-[1.5rem] border border-primary/25 sm:min-h-[250px] lg:min-h-[300px] flex items-center"
          >
            {bannerImage && (
              <div className="sofra-banner-photo pointer-events-none absolute inset-0 -z-20">
                <Image
                  src={bannerImage}
                  alt=""
                  fill
                  unoptimized
                  loading="eager"
                  sizes="(max-width: 1280px) 100vw, 1280px"
                  className="object-cover object-left scale-[1.02]"
                />
              </div>
            )}
            <div aria-hidden="true" className="sofra-banner-overlay pointer-events-none absolute inset-0 -z-10" />
            <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent" />

            <div className="z-10 flex w-full max-w-xl flex-col items-start justify-center gap-2.5 p-5 sm:gap-3.5 sm:p-8 lg:p-11">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/40 bg-primary/20 px-2.5 py-0.5 text-[10px] font-extrabold text-[#ffd45c] backdrop-blur-md sm:text-xs">
                  <span className="size-1.5 rounded-full bg-secondary animate-pulse" />
                  {locale === "en" ? "Order Fresh Now" : "اطلب الآن • تجهيز طازج"}
                </span>
                {restaurantSettings.branches && restaurantSettings.branches.length > 1 && (
                  <span className="inline-flex items-center rounded-full border border-white/15 bg-white/10 px-2.5 py-0.5 text-[10px] font-bold text-white/90 backdrop-blur-md sm:text-xs">
                    {locale === "en"
                      ? `${restaurantSettings.branches.length} Branches`
                      : `${restaurantSettings.branches.length} فروع لخدمتكم`}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-3">
                {restaurantSettings.branding?.logoUrl && (
                  <div className="relative hidden size-12 shrink-0 overflow-hidden rounded-2xl border-2 border-primary/50 bg-black/50 shadow-lg sm:block lg:size-14">
                    <Image
                      src={restaurantSettings.branding.logoUrl}
                      alt={bannerTitle}
                      fill
                      unoptimized
                      sizes="56px"
                      className="object-cover"
                    />
                  </div>
                )}
                <div className="min-w-0">
                  <h2
                    id="menu-banner-title"
                    className="break-words text-2xl font-black leading-tight tracking-tight text-white drop-shadow-sm sm:text-4xl lg:text-5xl"
                  >
                    {bannerTitle}
                  </h2>
                  {bannerDescription && (
                    <p className="mt-1 max-w-md break-words text-xs font-semibold leading-relaxed text-[#ffd97a] sm:text-sm lg:text-base">
                      {bannerDescription}
                    </p>
                  )}
                </div>
              </div>

              <div className="mt-1 flex flex-wrap items-center gap-2 pt-0.5">
                <a
                  href="#menu-dishes"
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-black text-primary-foreground shadow-lg shadow-primary/25 transition-all hover:bg-primary-hover active:scale-95 sm:min-h-11 sm:px-5 sm:text-sm"
                >
                  <span>{locale === "en" ? "Browse Menu" : "تصفح الأصناف"}</span>
                  <ArrowDown aria-hidden="true" className="size-3.5 shrink-0" />
                </a>
                <Link
                  href="/contact"
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-white/25 bg-white/10 px-3.5 py-2 text-xs font-bold text-white backdrop-blur-md transition-all hover:bg-white/20 active:scale-95 sm:min-h-11 sm:px-4 sm:text-sm"
                >
                  <span>{locale === "en" ? "Branches & Contact" : "الفروع والتواصل"}</span>
                </Link>
              </div>
            </div>
          </section>
        )}

        <div className={`text-center ${showBanner ? "pt-4 sm:pt-5" : "pt-2"}`}>
          <h1 className="text-xl font-black leading-tight text-text-primary sm:text-3xl">{t.menuTitle}</h1>
          <p className="mx-auto mt-1.5 hidden max-w-2xl text-sm text-text-secondary sm:block">{t.menuSubtitle}</p>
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

      <nav aria-label={locale === "en" ? "Menu categories" : "أقسام المنيو"} className="mx-auto w-full max-w-7xl px-3.5 sm:px-6 lg:px-8">
        <div className="relative isolate overflow-hidden rounded-[1.25rem] border border-border bg-surface shadow-xs">
          <div
            ref={categoryRail}
            className="snap-x snap-proximity scroll-px-2 overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            <ul className="mx-auto flex w-max min-w-full items-stretch justify-center gap-1.5 px-2 py-1.5 sm:gap-2 sm:p-2">
              {categoryOptions.map((category) => {
                const selected = category.id === selectedCategory;
                return (
                  <li key={category.id} className="w-[4.5rem] shrink-0 snap-start sm:w-[5.25rem]">
                    <button
                      type="button"
                      aria-pressed={selected}
                      onClick={() => setSelectedCategory(category.id)}
                      className={`group flex h-full w-full flex-col items-center gap-1 rounded-[0.9rem] border px-1 pb-1.5 pt-2 text-center transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary ${selected ? "border-primary/30 bg-primary/10 text-text-primary" : "border-transparent text-text-secondary hover:bg-surface-secondary hover:text-text-primary"}`}
                    >
                      <span className={`grid size-10 shrink-0 place-items-center overflow-hidden rounded-full ring-2 transition-[transform,box-shadow] duration-200 motion-safe:group-active:scale-95 motion-reduce:transition-none sm:size-12 ${selected ? "bg-primary text-primary-foreground ring-primary/35" : "bg-surface-secondary text-primary ring-transparent"}`}>
                        {category.imageUrl ? (
                          <Image src={category.imageUrl} alt="" width={48} height={48} unoptimized className="size-full object-cover" />
                        ) : category.id === "all" ? (
                          <LayoutGrid aria-hidden="true" className="size-4" />
                        ) : (
                          <UtensilsCrossed aria-hidden="true" className="size-4" />
                        )}
                      </span>
                      <span className="line-clamp-2 min-h-[2lh] w-full break-words text-[11px] font-bold leading-snug sm:text-xs">{category.name}</span>
                      <span aria-hidden="true" className={`h-0.5 w-4 rounded-full bg-primary transition-[opacity,transform] duration-200 motion-reduce:transition-none ${selected ? "scale-x-100 opacity-100" : "scale-x-50 opacity-0"}`} />
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
          {([-1, 1] as const).map((direction) => {
            const left = direction === -1;
            const visible = left ? railEdges.left : railEdges.right;
            if (!visible) return null;
            const Chevron = left ? ChevronLeft : ChevronRight;
            return (
              <div key={direction} className={`pointer-events-none absolute inset-y-0 flex w-5 items-center sm:w-12 sm:px-1 ${left ? "left-0 bg-linear-to-r" : "right-0 justify-end bg-linear-to-l"} from-surface to-transparent`}>
                <button
                  type="button"
                  onClick={() => scrollCategories(direction)}
                  aria-label={locale === "en" ? (left ? "Scroll categories left" : "Scroll categories right") : (left ? "حرّك الأقسام لليسار" : "حرّك الأقسام لليمين")}
                  className="pointer-events-auto hidden size-9 place-items-center rounded-full border border-border bg-surface text-text-primary shadow-sm hover:border-primary hover:text-primary focus-visible:outline-2 focus-visible:outline-primary sm:grid"
                >
                  <Chevron aria-hidden="true" className="size-4" />
                </button>
              </div>
            );
          })}
        </div>
      </nav>

      {/* 3. Product Cards Grid */}
      <div id="menu-dishes" className="mx-auto w-full max-w-7xl scroll-mt-24 space-y-2.5 px-3 sm:space-y-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between text-xs text-text-muted">
          <span>
            {catalogStatus !== "ready" ? null : searchQuery
              ? `${t.searchResultsFor} "${searchQuery}": ${filteredProducts.length} ${t.dishesCount}`
              : `${t.showing} ${filteredProducts.length} ${t.of} ${activeProducts.length} ${t.dishesCount}`}
          </span>
          {(searchQuery || selectedCategory !== "all") && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery?.("");
                setSelectedCategory("all");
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
              (searchQuery || selectedCategory !== "all") && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setSearchQuery?.("");
                    setSelectedCategory("all");
                  }}
                >
                  {t.resetFilters}
                </Button>
              )
            }
          />
        ) : (
          <div className="grid grid-cols-2 gap-2.5 sm:gap-3.5 md:grid-cols-3 lg:grid-cols-4 lg:gap-4">
            {filteredProducts.map((product, index) => {
              const isRecentlyAdded = recentlyAddedId === product.id;
              const productName = label(product.name);
              const description = locale === "en" ? product.description?.en || product.description?.ar : product.description?.ar;
              const variantsCount = product.variants?.length ?? 0;
              const discountPct =
                product.originalPrice && product.originalPrice > product.price
                  ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
                  : 0;

              return (
                <article
                  key={product.id}
                  style={{ animationDelay: `${Math.round(index * Math.min(45, 700 / Math.max(1, filteredProducts.length - 1)))}ms` }}
                  className="menu-card-enter group flex min-w-0 flex-col overflow-hidden rounded-2xl border border-border bg-surface p-1.5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/45 hover:shadow-md sm:p-2"
                >
                  <div className="flex flex-1 flex-col">
                    {/* 1. Product Image Banner */}
                    <Link
                      href={`/product/${product.id}`}
                      className="relative block aspect-[4/3] w-full shrink-0 overflow-hidden rounded-xl bg-surface-secondary"
                    >
                      {product.imageUrl ? (
                        <Image
                          unoptimized
                          loading={index < 6 ? "eager" : "lazy"}
                          decoding={index < 6 ? "sync" : "async"}
                          src={product.imageUrl}
                          alt={productName}
                          fill
                          className="object-cover transition-transform duration-300 group-hover:scale-105"
                          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-surface-secondary to-surface text-text-muted/70">
                          <UtensilsCrossed className="h-8 w-8" />
                        </div>
                      )}

                      {discountPct > 0 && product.isAvailable ? (
                        <span className="absolute start-1.5 top-1.5 rounded-full bg-secondary px-2 py-0.5 text-[10px] font-black text-white shadow-sm">
                          {locale === "en" ? `-${discountPct}%` : `خصم ${discountPct}%`}
                        </span>
                      ) : variantsCount > 1 && product.isAvailable ? (
                        <span className="absolute start-1.5 top-1.5 rounded-full border border-white/20 bg-black/65 px-2 py-0.5 text-[10px] font-bold text-[#ffd45c] backdrop-blur-md">
                          {locale === "en" ? `${variantsCount} sizes` : `${variantsCount} أحجام`}
                        </span>
                      ) : null}

                      {!product.isAvailable && (
                        <div className="absolute inset-0 z-10 flex items-center justify-center bg-black/65 p-2 text-center backdrop-blur-xs">
                          <span className="rounded-lg bg-danger px-2.5 py-1 text-xs font-bold text-white shadow-md">
                            {t.soldOutBadge}
                          </span>
                        </div>
                      )}
                    </Link>

                    <div className="flex min-w-0 flex-1 flex-col px-1.5 pt-2 pb-1 sm:px-2 sm:pt-2.5 sm:pb-1.5">
                      <div className="min-w-0 space-y-0.5">
                        <Link href={`/product/${product.id}`} className="block transition-colors hover:text-primary">
                          <h3 className="line-clamp-1 break-words text-[13px] font-extrabold leading-snug text-text-primary sm:text-[15px]">
                            {productName}
                          </h3>
                        </Link>
                        {description && (
                          <p className="line-clamp-1 break-words text-[11px] leading-snug text-text-muted sm:text-xs">
                            {description}
                          </p>
                        )}
                      </div>

                      <div className="mt-2.5 flex min-w-0 items-center justify-between gap-1.5 border-t border-border/60 pt-2">
                        <div className="min-w-0 leading-none">
                          {variantsCount > 1 && (
                            <span className="block text-[9px] font-bold text-text-muted mb-0.5">
                              {locale === "en" ? "From" : "يبدأ من"}
                            </span>
                          )}
                          <div className="flex flex-wrap items-baseline gap-1">
                            <span className="menu-dish-price text-sm font-black text-primary tabular-nums sm:text-base">
                              {product.price}
                            </span>
                            <span className="whitespace-nowrap text-[10px] font-bold text-text-secondary">
                              {t.currency}
                            </span>
                            {product.originalPrice && product.originalPrice > product.price && (
                              <span className="text-[10px] font-semibold text-text-muted line-through tabular-nums">
                                {product.originalPrice}
                              </span>
                            )}
                          </div>
                        </div>
                        <button
                          type="button"
                          disabled={!product.isAvailable}
                          onClick={(event) => handleQuickAdd(event, product)}
                          aria-label={locale === "en" ? `Add ${productName} to cart` : `إضافة ${productName} إلى السلة`}
                          className={`inline-flex h-9 shrink-0 items-center justify-center gap-1 rounded-xl px-2.5 text-xs font-extrabold shadow-xs transition-all duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-40 sm:h-10 sm:px-3.5 ${
                            isRecentlyAdded
                              ? "bg-success text-success-foreground"
                              : "bg-primary text-primary-foreground hover:bg-primary-hover"
                          }`}
                        >
                          {isRecentlyAdded ? (
                            <Check aria-hidden="true" className="size-4" />
                          ) : (
                            <>
                              <Plus aria-hidden="true" className="size-4 stroke-[2.5]" />
                              <span className="hidden min-[380px]:inline">
                                {locale === "en" ? "Add" : "أضف"}
                              </span>
                            </>
                          )}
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
