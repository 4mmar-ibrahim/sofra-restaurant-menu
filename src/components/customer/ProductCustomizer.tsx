"use client";

import React, { useState, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Flame,
  AlertCircle,
  Plus,
  Minus,
  ShoppingBag,
  Check,
  ChevronRight,
  ArrowRight,
  Sparkles,
  FileText,
  Clock,
  Zap,
} from "lucide-react";
import type { MenuItem, MenuItemVariant, SelectedModifier } from "@/types";
import { useCart } from "@/lib/context/cart-context";
import { useToast } from "@/components/ui/toast";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import {
  calculateItemUnitPrice,
  calculateItemTotalPrice,
  validateModifierSelections,
} from "@/lib/utils/pricing";
import { formatCurrency } from "@/lib/utils";
import { getProductById } from "@/lib/services/product-service";
import { useTranslation } from "@/lib/i18n";

interface ProductCustomizerProps {
  product: MenuItem;
  categoryName?: string;
  categorySlug?: string;
}

export function ProductCustomizer({
  product: initialProduct,
  categoryName,
  categorySlug,
}: ProductCustomizerProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [product, setProduct] = useState<MenuItem>(initialProduct);
  const { addItem } = useCart();
  const { showToast } = useToast();
  const { t, locale } = useTranslation();

  // Keep product in sync with client-side updates (e.g. price change in Admin)
  React.useEffect(() => {
    let isMounted = true;
    getProductById(initialProduct.id).then((p) => {
      if (isMounted && p) {
        setProduct(p);
      }
    });
    return () => {
      isMounted = false;
    };
  }, [initialProduct.id]);

  // Images list (fallback to primary imageUrl)
  const images = useMemo(() => {
    if (product.galleryImages && product.galleryImages.length > 0) {
      return product.galleryImages;
    }
    return product.imageUrl ? [product.imageUrl] : [];
  }, [product]);

  const [activeImageIndex, setActiveImageIndex] = useState(0);

  // Default variant selection
  const defaultVariant = useMemo(() => {
    if (!product.variants || product.variants.length === 0) return undefined;
    return product.variants.find((v) => v.isDefault) || product.variants[0];
  }, [product.variants]);

  const [selectedVariantId, setSelectedVariantId] = useState<string | undefined>(
    defaultVariant?.id
  );

  // Default modifier selections
  const initialModifiers = useMemo(() => {
    const initial: Record<string, string[]> = {};
    if (product.modifiers) {
      for (const mod of product.modifiers) {
        const defaults = mod.options.filter((o) => o.isDefault).map((o) => o.id);
        if (defaults.length > 0) {
          initial[mod.id] = defaults;
        } else if (mod.required && mod.options.length > 0) {
          // Auto-select first option for required single-choice group if no default is specified
          initial[mod.id] = [mod.options[0].id];
        } else {
          initial[mod.id] = [];
        }
      }
    }
    return initial;
  }, [product.modifiers]);

  const [selectedModifiers, setSelectedModifiers] =
    useState<Record<string, string[]>>(initialModifiers);

  const [quantity, setQuantity] = useState(1);
  const [specialInstructions, setSpecialInstructions] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSuccessAdded, setIsSuccessAdded] = useState(false);

  // Active Variant
  const selectedVariant: MenuItemVariant | undefined = useMemo(() => {
    if (!product.variants || !selectedVariantId) return undefined;
    return product.variants.find((v) => v.id === selectedVariantId);
  }, [product.variants, selectedVariantId]);

  // Flattened selected modifier objects and prices
  const activeSelectedModifiersList: SelectedModifier[] = useMemo(() => {
    if (!product.modifiers) return [];
    const list: SelectedModifier[] = [];

    for (const group of product.modifiers) {
      const selectedOptionIds = selectedModifiers[group.id] || [];
      for (const optId of selectedOptionIds) {
        const opt = group.options.find((o) => o.id === optId);
        if (opt) {
          list.push({
            modifierId: group.id,
            modifierName: locale === "en" ? group.name.en || group.name.ar : group.name.ar,
            optionId: opt.id,
            optionName: locale === "en" ? opt.name.en || opt.name.ar : opt.name.ar,
            price: opt.price,
          });
        }
      }
    }
    return list;
  }, [product.modifiers, selectedModifiers, locale]);

  const modifierPrices = useMemo(
    () => activeSelectedModifiersList.map((m) => m.price),
    [activeSelectedModifiersList]
  );

  // Dynamic Prices
  const unitPrice = useMemo(
    () =>
      calculateItemUnitPrice(
        product.price,
        selectedVariant?.price,
        modifierPrices
      ),
    [product.price, selectedVariant?.price, modifierPrices]
  );

  const totalPrice = useMemo(
    () => calculateItemTotalPrice(unitPrice, quantity),
    [unitPrice, quantity]
  );

  // Variant change handler
  const handleSelectVariant = (variantId: string) => {
    setSelectedVariantId(variantId);
  };

  // Modifier toggle handlers
  const handleToggleSingleModifier = (groupId: string, optionId: string) => {
    setSelectedModifiers((prev) => ({
      ...prev,
      [groupId]: [optionId],
    }));
    if (errors[groupId]) {
      setErrors((prev) => {
        const copy = { ...prev };
        delete copy[groupId];
        return copy;
      });
    }
  };

  const handleToggleMultiModifier = (
    groupId: string,
    optionId: string,
    maxSelections?: number
  ) => {
    setSelectedModifiers((prev) => {
      const current = prev[groupId] || [];
      const isSelected = current.includes(optionId);

      if (isSelected) {
        return {
          ...prev,
          [groupId]: current.filter((id) => id !== optionId),
        };
      }

      if (maxSelections && current.length >= maxSelections) {
        showToast({
          title: "الحد الأقصى للخيارات",
          description: `يمكنك اختيار حتى ${maxSelections} فقط من هذه المجموعة`,
          type: "warning",
        });
        return prev;
      }

      return {
        ...prev,
        [groupId]: [...current, optionId],
      };
    });

    if (errors[groupId]) {
      setErrors((prev) => {
        const copy = { ...prev };
        delete copy[groupId];
        return copy;
      });
    }
  };

  // Quantity handlers
  const handleIncrement = () => {
    setQuantity((q) => Math.min(50, q + 1));
  };

  const handleDecrement = () => {
    setQuantity((q) => Math.max(1, q - 1));
  };

  // Add to cart submission
  const handleAddToCart = (): boolean => {
    if (!product.isAvailable) {
      showToast({
        title: "المنتج غير متوفر",
        description: "عذراً، هذا الصنف غير متاح للطلب حالياً.",
        type: "error",
      });
      return false;
    }

    // Validate modifier selections
    const validation = validateModifierSelections(
      product.modifiers,
      selectedModifiers
    );

    if (!validation.isValid) {
      setErrors(validation.errors);
      const firstError = Object.values(validation.errors)[0];
      showToast({
        title: "يرجى استكمال الاختيارات المطلوبة",
        description: firstError,
        type: "warning",
      });
      return false;
    }

    setErrors({});

    const variantPayload = selectedVariant
      ? {
          id: selectedVariant.id,
          name: locale === "en" ? selectedVariant.name.en || selectedVariant.name.ar : selectedVariant.name.ar,
          price: selectedVariant.price,
        }
      : undefined;

    addItem(
      product,
      quantity,
      activeSelectedModifiersList,
      specialInstructions.trim() ? specialInstructions.trim() : undefined,
      variantPayload
    );

    setIsSuccessAdded(true);
    showToast({
      title: locale === "en" ? "Added to Cart" : "تمت الإضافة إلى السلة",
      description:
        locale === "en"
          ? `Added (${quantity}) × ${product.name.en || product.name.ar} to your order`
          : `تم إضافة (${quantity}) × ${product.name.ar} إلى طلبك`,
      type: "success",
    });
    return true;
  };

  const handleDirectOrder = () => {
    const success = handleAddToCart();
    if (success) {
      router.push("/checkout");
    }
  };

  return (
    <div className="w-full space-y-6 pb-32 lg:pb-12 overflow-x-hidden">
      {/* Breadcrumb Navigation */}
      <nav
        aria-label="مسار التنقل"
        className="flex items-center gap-1.5 text-xs text-text-secondary overflow-x-auto whitespace-nowrap py-1"
      >
        <Link
          href="/"
          className="hover:text-primary transition-colors inline-flex items-center gap-1"
        >
          {locale === "en" ? "Home" : "الرئيسية"}
        </Link>
        <ChevronRight className={`w-3.5 h-3.5 ${locale === "ar" ? "rotate-180" : ""} text-text-muted shrink-0`} />
        <Link
          href="/menu"
          className="hover:text-primary transition-colors inline-flex items-center gap-1"
        >
          {t.navMenu}
        </Link>
        {categoryName && (
          <>
            <ChevronRight className={`w-3.5 h-3.5 ${locale === "ar" ? "rotate-180" : ""} text-text-muted shrink-0`} />
            <Link
              href={categorySlug ? `/menu/${categorySlug}` : "/menu"}
              className="hover:text-primary transition-colors"
            >
              {categoryName}
            </Link>
          </>
        )}
        <ChevronRight className={`w-3.5 h-3.5 ${locale === "ar" ? "rotate-180" : ""} text-text-muted shrink-0`} />
        <span className="text-text-primary font-bold truncate max-w-[200px]">
          {locale === "en" ? product.name.en || product.name.ar : product.name.ar}
        </span>
      </nav>

      {/* Main Grid: Responsive 2 Columns on Desktop */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column (Desktop) / Top (Mobile): Gallery & Badges */}
        <div className="lg:col-span-5 space-y-4 lg:sticky lg:top-24">
          {/* Main Visual Display */}
          <div className="relative aspect-square sm:aspect-4/3 lg:aspect-square w-full rounded-3xl overflow-hidden bg-surface-secondary border border-border shadow-sm group">
            {images.length > 0 ? (
              <Image
                unoptimized
                src={images[activeImageIndex]}
                alt={locale === "en" ? product.name.en || product.name.ar : product.name.ar}
                fill
                priority
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 40vw"
                className="object-cover transition-transform duration-500 group-hover:scale-105"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center text-text-muted">
                <ShoppingBag className="w-12 h-12 stroke-[1.5] mb-2" />
                <span className="text-xs">{locale === "en" ? "No image available" : "لا توجد صورة"}</span>
              </div>
            )}

            {/* Badges Overlay */}
            <div className="absolute top-4 right-4 flex flex-col gap-2 z-10">
              {product.originalPrice && product.originalPrice > product.price && (
                <span className="px-3 py-1 rounded-full text-xs font-black bg-danger text-white shadow-sm">
                  {locale === "en" ? "Discount" : "خصم"}{" "}
                  {Math.round(
                    ((product.originalPrice - product.price) /
                      product.originalPrice) *
                      100
                  )}
                  %
                </span>
              )}
              {product.isBestSeller && (
                <Badge variant="warning" className="shadow-sm">
                  {t.bestSellerBadge}
                </Badge>
              )}
              {product.isNew && (
                <Badge variant="info" className="shadow-sm">
                  {t.newBadge}
                </Badge>
              )}
            </div>

            {/* Availability Overlay */}
            {!product.isAvailable && (
              <div className="absolute inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center z-20">
                <span className="px-5 py-2.5 rounded-full bg-stone-900/90 text-white font-bold text-sm tracking-wide border border-white/20">
                  {t.soldOutBadge}
                </span>
              </div>
            )}
          </div>

          {/* Thumbnail Strip */}
          {images.length > 1 && (
            <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
              {images.map((img, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActiveImageIndex(idx)}
                  className={`relative w-16 h-16 sm:w-20 sm:h-20 rounded-2xl overflow-hidden shrink-0 border-2 transition-all ${
                    activeImageIndex === idx
                      ? "border-primary ring-2 ring-primary/20 scale-102"
                      : "border-border hover:border-stone-400 opacity-70 hover:opacity-100"
                  }`}
                >
                  <Image
                    unoptimized
                    src={img}
                    alt={`${product.name.ar} - ${idx + 1}`}
                    fill
                    sizes="80px"
                    className="object-cover"
                  />
                </button>
              ))}
            </div>
          )}

          {/* Dietary & Details Summary */}
          <div className="p-4 rounded-2xl bg-surface-secondary border border-border/80 space-y-3">
            <div className="flex items-center justify-between text-xs text-text-secondary">
              <span className="font-semibold flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-primary" />
                {locale === "en" ? "Est. Preparation Time:" : "وقت التحضير المتوقع:"}
              </span>
              <span className="font-bold text-text-primary">
                {locale === "en" ? "15 - 25 mins" : "15 - 25 دقيقة"}
              </span>
            </div>

            {product.calories && (
              <div className="flex items-center justify-between text-xs text-text-secondary border-t border-border/60 pt-2.5">
                <span className="font-semibold flex items-center gap-1.5">
                  <Flame className="w-3.5 h-3.5 text-amber-500" />
                  {t.calories}:
                </span>
                <span className="font-bold text-text-primary">
                  {product.calories} {t.caloriesUnit}
                </span>
              </div>
            )}

            {product.allergens && product.allergens.length > 0 && (
              <div className="flex items-center justify-between text-xs text-text-secondary border-t border-border/60 pt-2.5">
                <span className="font-semibold flex items-center gap-1.5">
                  <AlertCircle className="w-3.5 h-3.5 text-rose-500" />
                  {locale === "en" ? "Allergens:" : "مسببات الحساسية:"}
                </span>
                <span className="font-medium text-rose-600 dark:text-rose-400">
                  {product.allergens.join(locale === "en" ? ", " : "، ")}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Customization Flow & Pricing */}
        <div className="lg:col-span-7 space-y-6">
          {/* Header Info */}
          <div className="space-y-3 pb-5 border-b border-border">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-1.5">
                  {categoryName && <Badge variant="outline">{categoryName}</Badge>}
                  {product.isFeatured && (
                    <Badge variant="default" className="gap-1">
                      <Sparkles className="w-3 h-3" />
                      {locale === "en" ? "Chef's Choice" : "توصية الشيف"}
                    </Badge>
                  )}
                </div>
                <h1 className="text-2xl sm:text-3xl font-black text-text-primary leading-tight">
                  {locale === "en" ? product.name.en || product.name.ar : product.name.ar}
                </h1>
                <p className="text-xs sm:text-sm text-text-muted mt-1 font-mono">
                  {locale === "en" ? product.name.ar : product.name.en}
                </p>
              </div>

              {/* Price Tag */}
              <div className="text-left shrink-0">
                <div className="flex items-baseline justify-end gap-1.5">
                  <span className="text-2xl sm:text-3xl font-black text-primary">
                    {selectedVariant ? selectedVariant.price : product.price}
                  </span>
                  <span className="text-xs font-bold text-text-secondary">
                    {t.currency}
                  </span>
                </div>
                {(selectedVariant?.originalPrice || product.originalPrice) && (
                  <p className="text-xs text-text-muted line-through text-left mt-0.5">
                    {formatCurrency(
                      selectedVariant?.originalPrice ||
                        product.originalPrice ||
                        0,
                      t.currency
                    )}
                  </p>
                )}
              </div>
            </div>

            {/* Description */}
            <p className="text-sm sm:text-base text-text-secondary leading-relaxed pt-2">
              {locale === "en"
                ? product.description?.en || product.description?.ar
                : product.description?.ar || product.description?.en}
            </p>
          </div>

          {/* Section: Size / Variant Selection */}
          {product.variants && product.variants.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-black text-text-primary flex items-center gap-2">
                  <span>{locale === "en" ? "1. Select Size / Portion" : "1. اختر الحجم / الحصة"}</span>
                </h2>
                <span className="text-xs text-text-secondary">
                  {locale === "en" ? "(Select one option)" : "(حدد خياراً واحداً)"}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {product.variants.map((v) => {
                  const isSelected = selectedVariantId === v.id;
                  return (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => handleSelectVariant(v.id)}
                      className={`relative flex items-center justify-between p-4 rounded-2xl border text-start transition-all cursor-pointer ${
                        isSelected
                          ? "border-primary bg-primary/5 ring-2 ring-primary/20 shadow-xs"
                          : "border-border bg-surface hover:border-border-hover hover:bg-surface-secondary"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-5 h-5 rounded-full border flex items-center justify-center transition-colors ${
                            isSelected
                              ? "border-primary bg-primary text-white"
                              : "border-stone-400 bg-white dark:bg-stone-800"
                          }`}
                        >
                          {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                        </div>
                        <div>
                          <p className="text-sm font-bold text-text-primary">
                            {locale === "en" ? v.name.en || v.name.ar : v.name.ar}
                          </p>
                          <p className="text-xs text-text-muted font-mono">
                            {locale === "en" ? v.name.ar : v.name.en}
                          </p>
                        </div>
                      </div>

                      <div className="text-left">
                        <span className="text-sm font-black text-primary">
                          {formatCurrency(v.price, t.currency)}
                        </span>
                        {v.originalPrice && (
                          <p className="text-xs text-text-muted line-through">
                            {formatCurrency(v.originalPrice, t.currency)}
                          </p>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Section: Modifiers Groups */}
          {product.modifiers && product.modifiers.length > 0 && (
            <div className="space-y-6 pt-2">
              {product.modifiers.map((group, groupIndex) => {
                const groupSelectedIds = selectedModifiers[group.id] || [];
                const isSingle = (group.maxSelections || 1) === 1;
                const hasError = !!errors[group.id];

                return (
                  <div
                    key={group.id}
                    className={`p-5 rounded-2xl border transition-all ${
                      hasError
                        ? "border-danger bg-danger-subtle/20"
                        : "border-border bg-surface"
                    }`}
                  >
                    {/* Group Header */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4 pb-3 border-b border-border/70">
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-sm font-black text-text-primary">
                            {groupIndex + 2}. {locale === "en" ? group.name.en || group.name.ar : group.name.ar}
                          </h3>
                        </div>
                        <p className="text-xs text-text-muted mt-0.5 font-mono">
                          {locale === "en" ? group.name.ar : group.name.en}
                        </p>
                      </div>

                      <div className="text-xs text-text-secondary font-medium">
                        {isSingle ? (
                          <span>{locale === "en" ? "Select 1 only" : "اختر 1 فقط"}</span>
                        ) : group.maxSelections ? (
                          <span>
                            {locale === "en"
                              ? `Select up to ${group.maxSelections} (${groupSelectedIds.length} selected)`
                              : `اختر حتى ${group.maxSelections} (تم اختيار ${groupSelectedIds.length})`}
                          </span>
                        ) : (
                          <span>{locale === "en" ? "Multiple options allowed" : "يمكن اختيار أكثر من صنف"}</span>
                        )}
                      </div>
                    </div>

                    {/* Validation Error Message */}
                    {hasError && (
                      <div className="mb-3 p-2.5 rounded-xl bg-danger-subtle text-danger text-xs font-bold flex items-center gap-2">
                        <AlertCircle className="w-4 h-4 shrink-0" />
                        <span>{errors[group.id]}</span>
                      </div>
                    )}

                    {/* Options List */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {group.options.map((opt) => {
                        const isOptionSelected = groupSelectedIds.includes(opt.id);

                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => {
                              if (isSingle) {
                                handleToggleSingleModifier(group.id, opt.id);
                              } else {
                                handleToggleMultiModifier(
                                  group.id,
                                  opt.id,
                                  group.maxSelections
                                );
                              }
                            }}
                            className={`flex items-center justify-between p-3.5 rounded-xl border text-start transition-all cursor-pointer ${
                              isOptionSelected
                                ? "border-primary bg-primary/5 text-primary shadow-xs"
                                : "border-border/80 bg-surface hover:bg-surface-secondary text-text-primary"
                            }`}
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <div
                                className={`w-4 h-4 rounded-${
                                  isSingle ? "full" : "md"
                                } border flex items-center justify-center shrink-0 transition-colors ${
                                  isOptionSelected
                                    ? "border-primary bg-primary text-white"
                                    : "border-stone-400 bg-white dark:bg-stone-800"
                                }`}
                              >
                                {isOptionSelected && (
                                  <Check className="w-2.5 h-2.5 stroke-[3]" />
                                )}
                              </div>
                              <div className="truncate">
                                <span className="text-xs sm:text-sm font-bold block truncate">
                                  {locale === "en" ? opt.name.en || opt.name.ar : opt.name.ar}
                                </span>
                              </div>
                            </div>

                            <div className="shrink-0 text-left mr-2">
                              {opt.price > 0 ? (
                                <span className="text-xs font-bold text-primary">
                                  +{formatCurrency(opt.price, t.currency)}
                                </span>
                              ) : (
                                <span className="text-xs text-text-muted font-medium">
                                  {locale === "en" ? "Included" : "مشمول"}
                                </span>
                              )}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Section: Special Instructions */}
          <div className="space-y-2 pt-2">
            <div className="flex items-center justify-between">
              <label
                htmlFor="special-instructions"
                className="text-sm font-black text-text-primary flex items-center gap-2"
              >
                <FileText className="w-4 h-4 text-primary" />
                <span>{t.specialInstructions} ({t.optional})</span>
              </label>
              <span className="text-xs text-text-muted">
                {specialInstructions.length}/150
              </span>
            </div>
            <Textarea
              id="special-instructions"
              placeholder={t.specialInstructionsPlaceholder}
              rows={3}
              maxLength={150}
              value={specialInstructions}
              onChange={(e) => setSpecialInstructions(e.target.value)}
              className="resize-none text-sm"
            />
          </div>

          {/* Section: Quantity and Action Buttons Card */}
          <Card className="p-4 sm:p-5 bg-surface-secondary border-border/80 rounded-2xl overflow-hidden shadow-xs">
            <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
              {/* Stepper & Total Price Container */}
              <div className="flex items-center justify-between gap-3 bg-surface/80 p-3 rounded-xl border border-border/60 shadow-2xs md:bg-transparent md:p-0 md:border-0 md:shadow-none">
                {/* Stepper */}
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-text-secondary whitespace-nowrap">
                    {locale === "en" ? "Quantity:" : "الكمية:"}
                  </span>
                  <div className="flex items-center rounded-xl bg-surface border border-border p-0.5 shadow-2xs">
                    <button
                      type="button"
                      onClick={handleDecrement}
                      disabled={quantity <= 1}
                      aria-label="تقليل الكمية"
                      className="w-8 h-8 rounded-lg flex items-center justify-center text-text-secondary hover:bg-surface-secondary hover:text-text-primary disabled:opacity-30 disabled:pointer-events-none transition-colors"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-9 text-center font-black text-sm text-text-primary font-mono select-none">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={handleIncrement}
                      disabled={quantity >= 50}
                      aria-label="زيادة الكمية"
                      className="w-8 h-8 rounded-lg flex items-center justify-center text-text-secondary hover:bg-surface-secondary hover:text-text-primary disabled:opacity-30 disabled:pointer-events-none transition-colors"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Price */}
                <div className="text-end">
                  <p className="text-3xs text-text-muted font-medium">
                    {locale === "en" ? "Total Price" : "السعر الإجمالي"}
                  </p>
                  <p className="text-base sm:text-xl font-black text-primary font-mono tabular-nums leading-tight">
                    {formatCurrency(totalPrice, t.currency)}
                  </p>
                </div>
              </div>

              {/* Action Buttons: Clean responsive layout with zero overflow */}
              <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center sm:gap-2.5 w-full md:w-auto">
                <Button
                  onClick={handleDirectOrder}
                  disabled={!product.isAvailable}
                  size="lg"
                  className="w-full sm:w-auto h-11 sm:h-12 px-3 sm:px-6 rounded-xl font-black text-xs sm:text-sm gap-1.5 shadow-sm bg-primary text-white hover:bg-primary-hover active:scale-[0.98] transition-all cursor-pointer flex items-center justify-center min-w-0"
                >
                  <Zap className="w-4 h-4 text-amber-300 fill-amber-300 shrink-0" />
                  <span className="truncate">{locale === "en" ? "Order Now" : "اطلب الآن"}</span>
                </Button>

                <Button
                  onClick={handleAddToCart}
                  disabled={!product.isAvailable}
                  size="lg"
                  variant="outline"
                  className="w-full sm:w-auto h-11 sm:h-12 px-3 sm:px-5 rounded-xl font-bold text-xs sm:text-sm gap-1.5 border-border bg-surface hover:bg-surface-secondary text-text-primary active:scale-[0.98] transition-all cursor-pointer shadow-2xs flex items-center justify-center min-w-0"
                >
                  <ShoppingBag className="w-4 h-4 text-text-muted shrink-0" />
                  <span className="truncate">{locale === "en" ? "Add to Cart" : "إضافة للسلة"}</span>
                </Button>
              </div>
            </div>
          </Card>

          {/* Success Banner if added */}
          {isSuccessAdded && (
            <div className="p-4 rounded-2xl bg-success-subtle border border-success/30 flex flex-col sm:flex-row items-center justify-between gap-3 animate-in fade-in slide-in-from-top-2">
              <div className="flex items-center gap-2.5 text-success">
                <Check className="w-5 h-5 stroke-[2.5]" />
                <span className="text-sm font-bold">
                  {locale === "en" ? "Item added to cart successfully!" : "تم إضافة الصنف إلى سلة مشترياتك بنجاح!"}
                </span>
              </div>
              <div className="flex items-center gap-2 w-full sm:w-auto">
                <Link
                  href="/cart"
                  className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-success text-white text-xs font-bold hover:bg-success/90 transition-colors shadow-2xs"
                >
                  <ShoppingBag className="w-3.5 h-3.5" />
                  <span>{locale === "en" ? "View Cart" : "عرض السلة"}</span>
                </Link>
                <Link
                  href="/menu"
                  className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-surface border border-border text-text-secondary text-xs font-bold hover:bg-surface-secondary transition-colors"
                >
                  <span>{locale === "en" ? "Continue Ordering" : "متابعة التسوق"}</span>
                  <ArrowRight className={`w-3.5 h-3.5 ${locale === "ar" ? "rotate-180" : ""}`} />
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Sticky Bottom CTA Bar */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-surface/95 backdrop-blur-md border-t border-border p-3 px-3.5 shadow-lg safe-bottom">
        <div className="max-w-md mx-auto flex items-center justify-between gap-2">
          {/* Quantity pill */}
          <div className="flex items-center rounded-xl bg-surface-secondary border border-border p-1 shrink-0">
            <button
              type="button"
              onClick={handleDecrement}
              disabled={quantity <= 1}
              className="w-8 h-8 rounded-lg flex items-center justify-center text-text-secondary hover:text-text-primary disabled:opacity-30 transition-colors"
              aria-label="تقليل الكمية"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <span className="w-8 text-center font-bold text-xs text-text-primary font-mono select-none">
              {quantity}
            </span>
            <button
              type="button"
              onClick={handleIncrement}
              disabled={quantity >= 50}
              className="w-8 h-8 rounded-lg flex items-center justify-center text-text-secondary hover:text-text-primary disabled:opacity-30 transition-colors"
              aria-label="زيادة الكمية"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Action Buttons: Order Now (with price) + Add to Cart */}
          <div className="flex items-center gap-1.5 flex-1 min-w-0">
            <Button
              onClick={handleDirectOrder}
              disabled={!product.isAvailable}
              className="flex-1 h-11 px-2.5 rounded-xl font-black text-xs justify-between shadow-sm bg-primary text-white hover:bg-primary-hover active:scale-[0.98]"
            >
              <div className="flex items-center gap-1 min-w-0">
                <Zap className="w-3.5 h-3.5 text-amber-300 fill-amber-300 shrink-0" />
                <span className="truncate">{locale === "en" ? "Order" : "اطلب الآن"}</span>
              </div>
              <span className="text-xs font-black font-mono tabular-nums shrink-0 mr-1">
                {formatCurrency(totalPrice, t.currency)}
              </span>
            </Button>

            <button
              type="button"
              onClick={handleAddToCart}
              disabled={!product.isAvailable}
              className="h-11 px-3 rounded-xl border border-border bg-surface hover:bg-surface-secondary text-text-primary active:scale-[0.98] transition-all shrink-0 flex items-center justify-center gap-1 text-xs font-bold shadow-2xs cursor-pointer"
              title={locale === "en" ? "Add to Cart" : "إضافة إلى السلة"}
            >
              <ShoppingBag className="w-3.5 h-3.5 text-text-muted" />
              <span className="whitespace-nowrap">{locale === "en" ? "Cart" : "للسلة"}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
