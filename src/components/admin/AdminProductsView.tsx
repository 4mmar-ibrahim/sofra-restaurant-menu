"use client";

import React, { useState, useEffect, useMemo, useTransition } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Plus,
  Edit2,
  Trash2,
  Copy,
  Eye,
  EyeOff,
  Search,
  X,
  LayoutGrid,
  List,
  UtensilsCrossed,
  CheckCircle2,
  AlertCircle,
  Star,
  Flame,
  Sparkles,
  RotateCcw,
  Tag,
} from "lucide-react";
import type { MenuItem, Category } from "@/types";
import {
  getAllProducts,
  deleteProduct,
  duplicateProduct,
  toggleProductAvailability,
  toggleProductVisibility,
} from "@/lib/services/product-service";
import { getAllCategories } from "@/lib/services/category-service";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ConfirmationDialog } from "@/components/ui/confirmation-dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { Pagination } from "@/components/ui/pagination";
import { useToast } from "@/components/ui/toast";
import { formatCurrency, formatDate } from "@/lib/utils";

export function AdminProductsView() {
  const { showToast } = useToast();
  const [, startTransition] = useTransition();

  // Data State
  const [products, setProducts] = useState<MenuItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [failedImages, setFailedImages] = useState<Set<string>>(() => new Set());
  const [viewMode, setViewMode] = useState<"table" | "grid">("table");

  // Filter State
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [availabilityFilter, setAvailabilityFilter] = useState<"all" | "available" | "outofstock">("all");
  const [visibilityFilter, setVisibilityFilter] = useState<"all" | "visible" | "hidden">("all");
  const [highlightFilter, setHighlightFilter] = useState<"all" | "featured" | "bestseller">("all");

  // Pagination
  const [currentPage, setCurrentPage] = useState<number>(1);
  const pageSize = 8;

  // Delete Action State
  const [productToDelete, setProductToDelete] = useState<MenuItem | null>(null);
  const [isDeleting, setIsDeleting] = useState<boolean>(false);

  const [catalogStatus, setCatalogStatus] = useState<"loading" | "ready" | "error">("loading");

  // Load initial data
  useEffect(() => {
    let isMounted = true;
    Promise.all([getAllProducts(), getAllCategories()]).then(([prods, cats]) => {
      if (isMounted) {
        setProducts(prods);
        setCategories(cats);
        setCatalogStatus("ready");
      }
    }).catch(() => {
      if (isMounted) setCatalogStatus("error");
    });
    return () => {
      isMounted = false;
    };
  }, []);

  // Category map for quick lookup
  const categoryMap = useMemo(() => {
    return new Map(categories.map((c) => [c.id, c]));
  }, [categories]);

  // Filtered Products
  const filteredProducts = useMemo(() => {
    return products.filter((prod) => {
      // 1. Search Query (Arabic, English, Description)
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchAr = prod.name.ar.toLowerCase().includes(q);
        const matchEn = prod.name.en.toLowerCase().includes(q);
        const matchDesc =
          (prod.description?.ar || "").toLowerCase().includes(q) ||
          (prod.description?.en || "").toLowerCase().includes(q);
        if (!matchAr && !matchEn && !matchDesc) return false;
      }

      // 2. Category Filter
      if (selectedCategory !== "all" && prod.categoryId !== selectedCategory) {
        return false;
      }

      // 3. Availability Filter
      if (availabilityFilter === "available" && !prod.isAvailable) return false;
      if (availabilityFilter === "outofstock" && prod.isAvailable) return false;

      // 4. Visibility Filter
      const isVis = prod.isVisible !== false;
      if (visibilityFilter === "visible" && !isVis) return false;
      if (visibilityFilter === "hidden" && isVis) return false;

      // 5. Highlight Filter (Featured or Best Seller)
      if (highlightFilter === "featured" && !prod.isFeatured) return false;
      if (highlightFilter === "bestseller" && !prod.isBestSeller) return false;

      return true;
    });
  }, [products, searchQuery, selectedCategory, availabilityFilter, visibilityFilter, highlightFilter]);

  // Pagination calculation
  const totalPages = Math.ceil(filteredProducts.length / pageSize) || 1;
  const paginatedProducts = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredProducts.slice(start, start + pageSize);
  }, [filteredProducts, currentPage, pageSize]);

  // Reset Filters Handler
  const handleClearFilters = () => {
    setSearchQuery("");
    setSelectedCategory("all");
    setAvailabilityFilter("all");
    setVisibilityFilter("all");
    setHighlightFilter("all");
    setCurrentPage(1);
  };

  // Toggle Availability
  const handleToggleAvailability = async (prod: MenuItem) => {
    try {
      const updated = await toggleProductAvailability(prod.id);
      startTransition(() => {
        setProducts((prev) => prev.map((p) => (p.id === prod.id ? updated : p)));
      });

      showToast({
        title: updated.isAvailable ? "تم تعيين الصنف كمتوفر" : "تم تعيين الصنف كنفد من المخزون",
        description: updated.isAvailable
          ? `صنف "${prod.name.ar}" متاح الآن للطلب المباشر في السلة.`
          : `صنف "${prod.name.ar}" معطل عن الإضافة للسلة مؤقتاً.`,
        type: updated.isAvailable ? "success" : "warning",
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "تعذر تعديل توفر الصنف.";
      showToast({
        title: "خطأ",
        description: msg,
        type: "error",
      });
    }
  };

  // Toggle Visibility in Customer Menu
  const handleToggleVisibility = async (prod: MenuItem) => {
    try {
      const updated = await toggleProductVisibility(prod.id);
      startTransition(() => {
        setProducts((prev) => prev.map((p) => (p.id === prod.id ? updated : p)));
      });

      const isNowVisible = updated.isVisible !== false;
      showToast({
        title: isNowVisible ? "تم إظهار الصنف في المنيو" : "تم إخفاء الصنف من المنيو",
        description: isNowVisible
          ? `صنف "${prod.name.ar}" يظهر الآن لجميع الزبائن في القائمة.`
          : `تم حجب صنف "${prod.name.ar}" عن قائمة الزبائن كلياً.`,
        type: "info",
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "تعذر تعديل ظهور الصنف.";
      showToast({
        title: "خطأ",
        description: msg,
        type: "error",
      });
    }
  };

  // Duplicate Product
  const handleDuplicate = async (prod: MenuItem) => {
    try {
      const cloned = await duplicateProduct(prod.id);
      startTransition(() => {
        setProducts((prev) => [cloned, ...prev]);
      });

      showToast({
        title: "تم استنساخ الصنف بنجاح",
        description: `تم إنشاء نسخة مطابقة باسم "${cloned.name.ar}".`,
        type: "success",
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "فشل استنساخ الصنف.";
      showToast({
        title: "خطأ",
        description: msg,
        type: "error",
      });
    }
  };

  // Confirm Delete Product
  const handleConfirmDelete = async () => {
    if (!productToDelete) return;

    setIsDeleting(true);
    try {
      await deleteProduct(productToDelete.id);
      startTransition(() => {
        setProducts((prev) => prev.filter((p) => p.id !== productToDelete.id));
      });

      showToast({
        title: "تم حذف الصنف",
        description: `تم إزالة "${productToDelete.name.ar}" نهائياً من قائمة الطعام.`,
        type: "info",
      });
      setProductToDelete(null);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "تعذر حذف الصنف.";
      showToast({
        title: "فشل الحذف",
        description: msg,
        type: "error",
      });
    } finally {
      setIsDeleting(false);
    }
  };

  // Helper for Distinct 3-State Status Badge
  const getProductStatusBadge = (prod: MenuItem) => {
    const isVis = prod.isVisible !== false;

    if (!isVis) {
      return (
        <Badge variant="outline" className="text-2xs border-stone-400 text-text-muted">
          مخفي من القائمة
        </Badge>
      );
    }

    if (!prod.isAvailable) {
      return (
        <Badge variant="warning" className="text-2xs bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-300">
          نفد من المخزون
        </Badge>
      );
    }

    return (
      <Badge variant="success" className="text-2xs">
        متوفر للطلب
      </Badge>
    );
  };

  return (
    <div className="space-y-6 pb-16">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-text-primary tracking-tight">
            إدارة منتجات وأطباق المطعم
          </h1>
          <p className="text-xs sm:text-sm text-text-secondary mt-1">
            إدارة قائمة الأصناف، وتعديل الأسعار والمكونات، والتحكم الفوري في التوافر والظهور
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Add Product Button */}
          <Button asChild variant="primary" className="rounded-xl font-bold gap-1.5 px-4 shadow-2xs">
            <Link href="/admin/products/new">
              <Plus className="w-4 h-4" />
              <span>إضافة صنف جديد</span>
            </Link>
          </Button>
        </div>
      </div>

      {/* Advanced Filters & View Switcher Bar */}
      <Card className="border-border/80 bg-surface shadow-xs">
        <CardContent className="p-4 sm:p-5 space-y-4">
          <div className="grid grid-cols-2 items-center gap-2.5 lg:grid-cols-12">
            {/* Search Input */}
            <div className="relative col-span-2 lg:col-span-4">
              <Search className="w-4 h-4 text-text-muted absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                aria-label="بحث في المنتجات"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="ابحث بالاسم أو المكونات"
                className="min-h-11 w-full pl-11 pr-10 text-base lg:text-xs rounded-xl bg-surface-secondary/60 border border-border focus:border-primary focus:bg-surface text-text-primary outline-hidden transition-all placeholder:text-text-muted"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => { setSearchQuery(""); setCurrentPage(1); }}
                  aria-label="مسح البحث"
                  className="absolute inset-y-0 end-0 grid w-11 place-items-center text-text-muted hover:text-text-primary"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Category Filter */}
            <div className="min-w-0 lg:col-span-2">
              <select
                aria-label="تصفية حسب القسم"
                value={selectedCategory}
                onChange={(e) => {
                  setSelectedCategory(e.target.value);
                  setCurrentPage(1);
                }}
                className="min-h-11 w-full min-w-0 px-2 text-sm lg:text-xs rounded-xl bg-surface-secondary/60 border border-border focus:border-primary text-text-primary outline-hidden cursor-pointer"
              >
                <option value="all">كافة الأقسام ({products.length})</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name.ar}
                  </option>
                ))}
              </select>
            </div>

            {/* Availability Filter */}
            <div className="min-w-0 lg:col-span-2">
              <select
                aria-label="تصفية حسب التوفر"
                value={availabilityFilter}
                onChange={(e) => {
                  setAvailabilityFilter(
                    e.target.value as "all" | "available" | "outofstock"
                  );
                  setCurrentPage(1);
                }}
                className="min-h-11 w-full min-w-0 px-2 text-sm lg:text-xs rounded-xl bg-surface-secondary/60 border border-border focus:border-primary text-text-primary outline-hidden cursor-pointer"
              >
                <option value="all">كل حالات التوفر</option>
                <option value="available">متوفر للطلب فقط</option>
                <option value="outofstock">نفد من المخزون</option>
              </select>
            </div>

            {/* Visibility Filter */}
            <div className="min-w-0 lg:col-span-2">
              <select
                aria-label="تصفية حسب الظهور"
                value={visibilityFilter}
                onChange={(e) => {
                  setVisibilityFilter(
                    e.target.value as "all" | "visible" | "hidden"
                  );
                  setCurrentPage(1);
                }}
                className="min-h-11 w-full min-w-0 px-2 text-sm lg:text-xs rounded-xl bg-surface-secondary/60 border border-border focus:border-primary text-text-primary outline-hidden cursor-pointer"
              >
                <option value="all">كل حالات الظهور</option>
                <option value="visible">ظاهر في المنيو</option>
                <option value="hidden">مخفي من المنيو</option>
              </select>
            </div>

            {/* View Mode Switcher & Reset */}
            <div className="min-w-0 lg:col-span-2 flex items-center justify-end gap-1.5">
              <button
                type="button"
                onClick={() => setViewMode("table")}
                aria-pressed={viewMode === "table"}
                className={`hidden lg:grid size-10 place-items-center rounded-xl border transition-colors cursor-pointer ${
                  viewMode === "table"
                    ? "bg-primary text-white border-primary shadow-2xs"
                    : "bg-surface border-border text-text-muted hover:text-text-primary hover:bg-surface-secondary"
                }`}
                title="عرض كجدول"
              >
                <List className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => setViewMode("grid")}
                aria-pressed={viewMode === "grid"}
                className={`hidden lg:grid size-10 place-items-center rounded-xl border transition-colors cursor-pointer ${
                  viewMode === "grid"
                    ? "bg-primary text-white border-primary shadow-2xs"
                    : "bg-surface border-border text-text-muted hover:text-text-primary hover:bg-surface-secondary"
                }`}
                title="عرض كشبكة بطاقات"
              >
                <LayoutGrid className="w-4 h-4" />
              </button>

              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleClearFilters}
                className="min-h-11 w-full gap-1 rounded-xl border border-border px-2 text-xs text-text-muted hover:text-primary hover:bg-surface-secondary lg:w-auto"
                aria-label="مسح الفلاتر"
                title="مسح الفلاتر"
              >
                <RotateCcw className="w-4 h-4" />
                <span className="lg:hidden">مسح الفلاتر</span>
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Products Content */}
      {catalogStatus !== "ready" ? (
          <p role="status" className="rounded-xl border border-border bg-surface p-5 text-center text-sm font-medium text-text-secondary">
            {catalogStatus === "loading" ? "جاري تحميل الأصناف…" : "تعذّر تحميل الأصناف. حدّث الصفحة للمحاولة مرة تانية."}
          </p>
        ) : filteredProducts.length === 0 ? (
        <EmptyState
          icon={<UtensilsCrossed className="w-8 h-8 text-text-muted" />}
          title="لم يتم العثور على أي أطباق"
          description={
            searchQuery || selectedCategory !== "all" || availabilityFilter !== "all" || visibilityFilter !== "all"
              ? "لا توجد أطباق تطابق الفلاتر المحددة حالياً. يرجى تعديل معايير البحث أو مسح الفلاتر."
              : "لم تتم إضافة أي أصناف إلى قائمة الطعام بعد."
          }
          action={
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleClearFilters}
              className="rounded-xl font-bold"
            >
              مسح خيارات البحث
            </Button>
          }
        />
      ) : (
        <>
        {viewMode === "table" && (
        <Card className="hidden lg:block border-border/80 bg-surface shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-right min-w-[720px]">
              <thead className="bg-surface-secondary/70 text-text-muted border-b border-border uppercase text-2xs font-bold">
                <tr>
                  <th className="py-3.5 px-4">الصورة</th>
                  <th className="py-3.5 px-4">اسم الصنف</th>
                  <th className="py-3.5 px-4">القسم</th>
                  <th className="py-3.5 px-4 font-mono">السعر</th>
                  <th className="py-3.5 px-4">حالة التوفر والظهور</th>
                  <th className="py-3.5 px-4">الميزات</th>
                  <th className="py-3.5 px-4">تاريخ الإضافة</th>
                  <th className="py-3.5 px-4 text-center">الإجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {paginatedProducts.map((prod) => {
                  const cat = categoryMap.get(prod.categoryId);
                  const isVis = prod.isVisible !== false;

                  return (
                    <tr
                      key={prod.id}
                      className="hover:bg-surface-secondary/40 transition-colors group"
                    >
                      {/* Thumbnail */}
                      <td className="py-3 px-4">
                        <div className="relative w-12 h-12 rounded-xl overflow-hidden bg-surface-secondary border border-border shrink-0">
                          {prod.imageUrl && !failedImages.has(prod.imageUrl) ? (
                            <Image
                              unoptimized
                              src={prod.imageUrl}
                        onError={() => setFailedImages((current) => new Set(current).add(prod.imageUrl!))}
                              alt={prod.name.ar}
                              fill
                              sizes="48px"
                              className="object-cover"
                            />
                          ) : (
                            <UtensilsCrossed className="w-5 h-5 text-text-muted m-auto" />
                          )}
                        </div>
                      </td>

                      {/* Name */}
                      <td className="py-3 px-4 max-w-xs">
                        <div className="space-y-0.5">
                          <Link
                            href={`/admin/products/${prod.id}/edit`}
                            className="font-bold text-xs text-text-primary hover:text-primary transition-colors block truncate"
                          >
                            {prod.name.ar}
                          </Link>

                        </div>
                      </td>

                      {/* Category */}
                      <td className="py-3 px-4">
                        <span className="inline-flex items-center gap-1 text-2xs font-bold px-2 py-0.5 rounded-md bg-surface-secondary text-text-secondary border border-border">
                          <Tag className="w-3 h-3 text-primary" />
                          <span>{cat ? cat.name.ar : prod.categoryId}</span>
                        </span>
                      </td>

                      {/* Price */}
                      <td className="py-3 px-4 font-mono">
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold text-text-primary text-xs">
                            {formatCurrency(prod.price)}
                          </span>
                          {prod.originalPrice && prod.originalPrice > prod.price && (
                            <span className="text-2xs text-text-muted line-through">
                              {formatCurrency(prod.originalPrice)}
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Status Badges */}
                      <td className="py-3 px-4">
                        <div className="flex flex-col gap-1 items-start">
                          {getProductStatusBadge(prod)}
                        </div>
                      </td>

                      {/* Feature Badges */}
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-1">
                          {prod.isBestSeller && (
                            <span className="p-1 rounded-md bg-amber-500/10 text-amber-600" title="الأكثر مبيعاً">
                              <Flame className="w-3.5 h-3.5" />
                            </span>
                          )}
                          {prod.isFeatured && (
                            <span className="p-1 rounded-md bg-primary/10 text-primary" title="مميز">
                              <Star className="w-3.5 h-3.5" />
                            </span>
                          )}
                          {prod.isNew && (
                            <span className="p-1 rounded-md bg-emerald-500/10 text-emerald-600" title="طبق جديد">
                              <Sparkles className="w-3.5 h-3.5" />
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Date */}
                      <td className="py-3 px-4 text-2xs text-text-muted font-mono whitespace-nowrap">
                        {formatDate(prod.createdAt || "2026-03-20T10:00:00Z")}
                      </td>

                      {/* Actions */}
                      <td className="py-3 px-4 text-center">
                        <div className="flex items-center justify-center gap-1">
                          {/* Toggle Availability */}
                          <button
                            type="button"
                            onClick={() => handleToggleAvailability(prod)}
                            className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
                              prod.isAvailable
                                ? "border-emerald-200 dark:border-emerald-800 text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/40"
                                : "border-amber-200 dark:border-amber-800 text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-950/40"
                            }`}
                            title={prod.isAvailable ? "تعيين كنفد من المخزون" : "تعيين كمتوفر للطلب"}
                          >
                            {prod.isAvailable ? (
                              <CheckCircle2 className="w-3.5 h-3.5" />
                            ) : (
                              <AlertCircle className="w-3.5 h-3.5" />
                            )}
                          </button>

                          {/* Toggle Visibility in Menu */}
                          <button
                            type="button"
                            onClick={() => handleToggleVisibility(prod)}
                            className="p-1.5 rounded-lg border border-border text-text-secondary hover:text-text-primary hover:bg-surface-secondary transition-colors cursor-pointer"
                            title={isVis ? "إخفاء من منيو الزبائن" : "إظهار في منيو الزبائن"}
                          >
                            {isVis ? (
                              <Eye className="w-3.5 h-3.5" />
                            ) : (
                              <EyeOff className="w-3.5 h-3.5 text-text-muted" />
                            )}
                          </button>

                          {/* Duplicate */}
                          <button
                            type="button"
                            onClick={() => handleDuplicate(prod)}
                            className="p-1.5 rounded-lg border border-border text-text-secondary hover:text-primary hover:bg-surface-secondary transition-colors cursor-pointer"
                            title="استنساخ صنف مطابق"
                          >
                            <Copy className="w-3.5 h-3.5" />
                          </button>

                          {/* Edit */}
                          <Link
                            href={`/admin/products/${prod.id}/edit`}
                            className="p-1.5 rounded-lg border border-border text-text-secondary hover:text-primary hover:bg-surface-secondary transition-colors"
                            title="تعديل الصنف"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </Link>

                          {/* Delete */}
                          <button
                            type="button"
                            onClick={() => setProductToDelete(prod)}
                            className="p-1.5 rounded-lg border border-border text-text-muted hover:text-danger hover:bg-danger-subtle/40 transition-colors cursor-pointer"
                            title="حذف الصنف"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
        )}
        <div className={`grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 ${viewMode === "table" ? "lg:hidden" : ""}`}>
          {paginatedProducts.map((prod) => {
            const cat = categoryMap.get(prod.categoryId);
            const isVis = prod.isVisible !== false;

            return (
              <Card
                key={prod.id}
                className="border-border/80 bg-surface shadow-xs overflow-hidden flex flex-col justify-between hover:border-primary/40 transition-all group"
              >
                <div className="grid min-w-0 grid-cols-[5rem_minmax(0,1fr)] gap-3 p-3 lg:block lg:p-0">
                  {/* Image with badges overlay */}
                  <div className="relative size-20 self-start rounded-xl bg-surface-secondary overflow-hidden lg:aspect-4/3 lg:h-auto lg:w-full lg:rounded-none">
                    {prod.imageUrl && !failedImages.has(prod.imageUrl) ? (
                      <Image
                        unoptimized
                        src={prod.imageUrl}
                        onError={() => setFailedImages((current) => new Set(current).add(prod.imageUrl!))}
                        alt={prod.name.ar}
                        fill
                        sizes="(max-width: 1023px) 80px, 300px"
                        className="object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <UtensilsCrossed className="absolute inset-0 m-auto size-7 text-text-muted" />
                    )}

                    {/* Status pill overlay */}
                    <div className="hidden lg:block absolute top-2.5 right-2.5">
                      {getProductStatusBadge(prod)}
                    </div>

                    {/* Highlight pill overlay */}
                    <div className="absolute top-2.5 left-2.5 hidden items-center gap-1 lg:flex">
                      {prod.isBestSeller && (
                        <span className="p-1 rounded-md bg-stone-900/80 backdrop-blur-xs text-amber-400" title="الأكثر مبيعاً">
                          <Flame className="w-3.5 h-3.5" />
                        </span>
                      )}
                      {prod.isFeatured && (
                        <span className="p-1 rounded-md bg-stone-900/80 backdrop-blur-xs text-primary" title="مميز">
                          <Star className="w-3.5 h-3.5" />
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Body Content */}
                  <div className="min-w-0 space-y-1.5 lg:p-4">
                    <div className="flex items-center justify-between text-2xs">
                      <span className="font-bold text-text-secondary">
                        {cat ? cat.name.ar : prod.categoryId}
                      </span>
                      <span className="hidden shrink-0 font-mono text-text-muted xl:inline">
                        {prod.calories ? `${prod.calories} سعرة` : ""}
                      </span>
                    </div>

                    <Link
                      href={`/admin/products/${prod.id}/edit`}
                      className="font-bold text-sm text-text-primary hover:text-primary transition-colors block line-clamp-2"
                    >
                      {prod.name.ar}
                    </Link>

                    <div className="lg:hidden">{getProductStatusBadge(prod)}</div>
                    <p className="hidden text-2xs text-text-secondary line-clamp-2 leading-relaxed lg:block">
                      {prod.description?.ar}
                    </p>

                    <div className="pt-2 flex items-center justify-between border-t border-border/60">
                      <div className="flex items-baseline gap-1 font-mono">
                        <span className="font-black text-sm text-primary">
                          {formatCurrency(prod.price)}
                        </span>
                        {prod.originalPrice && prod.originalPrice > prod.price && (
                          <span className="text-2xs text-text-muted line-through">
                            {formatCurrency(prod.originalPrice)}
                          </span>
                        )}
                      </div>

                      <span className="text-2xs text-text-muted font-mono">
                        #{prod.orderIndex}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Card Footer Actions Toolbar */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/60 bg-surface-secondary/40 px-3 py-2">
                  <div className="flex items-center gap-1">
                    {/* Toggle Availability */}
                    <button
                      type="button"
                      onClick={() => handleToggleAvailability(prod)}
                      className={`grid size-11 place-items-center rounded-lg border lg:size-8 transition-colors cursor-pointer ${
                        prod.isAvailable
                          ? "border-emerald-200 text-emerald-600 hover:bg-emerald-50"
                          : "border-amber-200 text-amber-600 hover:bg-amber-50"
                      }`}
                      aria-pressed={prod.isAvailable}
                      aria-label="توفر المنتج"
                      title={prod.isAvailable ? "متوفر" : "نفد"}
                    >
                      {prod.isAvailable ? (
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      ) : (
                        <AlertCircle className="w-3.5 h-3.5" />
                      )}
                    </button>

                    {/* Toggle Visibility */}
                    <button
                      type="button"
                      onClick={() => handleToggleVisibility(prod)}
                      className="grid size-11 place-items-center rounded-lg border lg:size-8 border-border text-text-secondary hover:text-text-primary hover:bg-surface transition-colors cursor-pointer"
                      aria-pressed={isVis}
                      aria-label="ظهور المنتج في المنيو"
                      title={isVis ? "ظاهر" : "مخفي"}
                    >
                      {isVis ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5 text-text-muted" />}
                    </button>

                    {/* Duplicate */}
                    <button
                      type="button"
                      onClick={() => handleDuplicate(prod)}
                      className="grid size-11 place-items-center rounded-lg border lg:size-8 border-border text-text-secondary hover:text-primary hover:bg-surface transition-colors cursor-pointer"
                      aria-label="استنساخ المنتج"
                      title="استنساخ"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="flex items-center gap-1">
                    {/* Edit */}
                    <Link
                      href={`/admin/products/${prod.id}/edit`}
                      className="grid size-11 place-items-center rounded-lg border lg:size-8 border-border text-text-secondary hover:text-primary hover:bg-surface transition-colors"
                      aria-label={`تعديل ${prod.name.ar}`}
                      title="تعديل"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </Link>

                    {/* Delete */}
                    <button
                      type="button"
                      onClick={() => setProductToDelete(prod)}
                      className="grid size-11 place-items-center rounded-lg border lg:size-8 border-border text-text-muted hover:text-danger hover:bg-danger-subtle/40 transition-colors cursor-pointer"
                      aria-label={`حذف ${prod.name.ar}`}
                      title="حذف"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
        </>
      )}

      {/* Pagination Controls */}
      {filteredProducts.length > 0 && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-border">
          <div className="text-xs text-text-muted">
            عرض{" "}
            <span className="font-bold text-text-primary">
              {Math.min(filteredProducts.length, (currentPage - 1) * pageSize + 1)}
            </span>{" "}
            إلى{" "}
            <span className="font-bold text-text-primary">
              {Math.min(filteredProducts.length, currentPage * pageSize)}
            </span>{" "}
            من إجمالي{" "}
            <span className="font-bold text-text-primary font-mono">
              {filteredProducts.length}
            </span>{" "}
            صنف
          </div>

          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
          />
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <ConfirmationDialog
        isOpen={!!productToDelete}
        onClose={() => setProductToDelete(null)}
        onConfirm={handleConfirmDelete}
        title={`حذف الصنف: ${productToDelete?.name.ar}`}
        description={`هل أنت متأكد من حذف صنف "${productToDelete?.name.ar}"؟ لن يعود ظاهراً في قائمة الطعام أو محطة الطلبات.`}
        confirmLabel="تأكيد الحذف"
        cancelLabel="تراجع"
        variant="danger"
        isLoading={isDeleting}
      />
    </div>
  );
}
