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
  const bannerTitle = label(banner?.title) || (locale === "en" ? "Discover the flavors of Sofra" : "اكتشف نكهات سفرة");
  const bannerDescription = label(banner?.description);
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
      <div className="mx-auto w-full max-w-7xl px-3.5 pt-3 sm:px-6 sm:pt-5 lg:px-8">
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

        <div className={`text-center ${showBanner ? "pt-5 sm:pt-7" : "pt-2"}`}>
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
        <div
          className="snap-x snap-proximity overflow-x-auto overscroll-x-contain rounded-2xl border border-border bg-surface [scrollbar-width:thin]"
        >
          <ul className="mx-auto flex w-max min-w-full items-start justify-center gap-1 px-2 py-2 sm:gap-2 sm:py-3">
            {categoryOptions.map((category) => {
              const selected = category.id === selectedCategory;
              return (
                <li key={category.id} className="w-[5rem] shrink-0 snap-start sm:w-24">
                  <button
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setSelectedCategory(category.id)}
                    className={`flex w-full flex-col items-center gap-1 rounded-xl border px-1 py-1.5 text-center focus-visible:outline-2 focus-visible:outline-primary ${selected ? "border-primary/35 bg-primary/10 text-text-primary" : "border-transparent text-text-secondary hover:bg-surface-secondary hover:text-text-primary"}`}
                  >
                    <span className={`grid size-11 shrink-0 place-items-center overflow-hidden rounded-full sm:size-14 ${selected ? "bg-primary text-primary-foreground" : "bg-surface-secondary text-primary"}`}>
                      {category.imageUrl ? (
                        <Image src={category.imageUrl} alt="" width={56} height={56} unoptimized className="size-full object-cover" />
                      ) : category.id === "all" ? (
                        <LayoutGrid aria-hidden="true" className="size-5" />
                      ) : (
                        <UtensilsCrossed aria-hidden="true" className="size-5" />
                      )}
                    </span>
                    <span className="line-clamp-2 break-words text-[11px] font-bold leading-snug sm:text-xs">{category.name}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </nav>

      {/* 3. Product Cards Grid */}
      <div id="menu-dishes" className="mx-auto w-full max-w-7xl scroll-mt-24 space-y-2 px-3.5 sm:space-y-3 sm:px-6 lg:px-8">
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
          <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4 lg:gap-5">
            {filteredProducts.map((product, index) => {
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
