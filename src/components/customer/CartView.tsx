"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ShoppingBag,
  Trash2,
  Plus,
  Minus,
  Edit3,
  ArrowLeft,
  Tag,
  Check,
  Percent,
  Sparkles,
  Receipt,
  ShieldCheck,
  Clock,
  ChevronRight,
  FileText,
} from "lucide-react";
import type { CartItem, SelectedModifier } from "@/types";
import { useCart } from "@/lib/context/cart-context";
import { useToast } from "@/components/ui/toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Modal } from "@/components/ui/modal";
import { ConfirmationDialog } from "@/components/ui/confirmation-dialog";
import { formatCurrency } from "@/lib/utils";
import { calculateItemUnitPrice } from "@/lib/utils/pricing";
import { useTranslation } from "@/lib/i18n";

export function CartView() {
  const { t, locale } = useTranslation();
  const {
    items,
    totalItems,
    subtotal,
    discount,
    serviceFee,
    tax,
    total,
    taxRate,
    appliedCoupon,
    updateQuantity,
    updateInstructions,
    updateItem,
    removeItem,
    clearCart,
    applyCoupon,
    removeCoupon,
  } = useCart();

  const { showToast } = useToast();

  // Coupon Input State
  const [couponCodeInput, setCouponCodeInput] = useState("");
  const [couponLoading, setCouponLoading] = useState(false);

  // Clear Cart Confirmation Dialog State
  const [isClearDialogOpen, setIsClearDialogOpen] = useState(false);

  // Delete Single Item Confirmation Dialog State
  const [itemToDelete, setItemToDelete] = useState<CartItem | null>(null);

  // Edit Item Modal State
  const [editingItem, setEditingItem] = useState<CartItem | null>(null);
  const [editQuantity, setEditQuantity] = useState(1);
  const [editVariantId, setEditVariantId] = useState<string | undefined>();
  const [editModifiers, setEditModifiers] = useState<Record<string, string[]>>({});
  const [editInstructions, setEditInstructions] = useState("");

  // Quick Inline Notes Editing State
  const [notesEditingItemId, setNotesEditingItemId] = useState<string | null>(null);
  const [notesInput, setNotesInput] = useState("");

  // Handle Coupon Submit
  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponCodeInput.trim()) {
      showToast({
        title: "تنبيه",
        description: "يرجى إدخال رمز الكوبون أولاً.",
        type: "warning",
      });
      return;
    }

    setCouponLoading(true);
    setTimeout(() => {
      const result = applyCoupon(couponCodeInput);
      setCouponLoading(false);
      if (result.success) {
        showToast({
          title: "تم تفعيل الخصم!",
          description: result.message,
          type: "success",
        });
        setCouponCodeInput("");
      } else {
        showToast({
          title: "تعذر تفعيل الكوبون",
          description: result.message,
          type: "error",
        });
      }
    }, 200);
  };

  // Handle Remove Coupon
  const handleRemoveCoupon = () => {
    removeCoupon();
    showToast({
      title: "تم إلغاء الكوبون",
      description: "تمت إزالة كود الخصم من السلة.",
      type: "info",
    });
  };

  // Open Edit Modal for a line item
  const openEditModal = (item: CartItem) => {
    setEditingItem(item);
    setEditQuantity(item.quantity);
    setEditVariantId(item.selectedVariant?.id);
    setEditInstructions(item.specialInstructions || "");

    // Populate modifiers mapping
    const currentModMapping: Record<string, string[]> = {};
    if (item.item.modifiers) {
      for (const group of item.item.modifiers) {
        currentModMapping[group.id] = item.selectedModifiers
          .filter((sm) => sm.modifierId === group.id)
          .map((sm) => sm.optionId);
      }
    }
    setEditModifiers(currentModMapping);
  };

  // Save changes from Edit Modal
  const handleSaveItemEdit = () => {
    if (!editingItem) return;

    const itemId = editingItem.id || editingItem.itemId;

    // Resolve variant object
    const updatedVariant = editingItem.item.variants?.find(
      (v) => v.id === editVariantId
    );

    // Resolve modifiers list
    const updatedModifiersList: SelectedModifier[] = [];
    if (editingItem.item.modifiers) {
      for (const group of editingItem.item.modifiers) {
        const selectedIds = editModifiers[group.id] || [];
        for (const optId of selectedIds) {
          const opt = group.options.find((o) => o.id === optId);
          if (opt) {
            updatedModifiersList.push({
              modifierId: group.id,
              modifierName: group.name.ar,
              optionId: opt.id,
              optionName: opt.name.ar,
              price: opt.price,
            });
          }
        }
      }
    }

    updateItem(itemId, {
      quantity: editQuantity,
      selectedVariant: updatedVariant
        ? {
            id: updatedVariant.id,
            name: updatedVariant.name.ar,
            price: updatedVariant.price,
          }
        : undefined,
      selectedModifiers: updatedModifiersList,
      specialInstructions: editInstructions.trim() ? editInstructions.trim() : undefined,
    });

    setEditingItem(null);
    showToast({
      title: "تم تحديث الصنف",
      description: "تم حفظ التعديلات على الصنف بنجاح.",
      type: "success",
    });
  };

  // Quick Instructions Save
  const handleSaveNotes = (cartItemId: string) => {
    updateInstructions(cartItemId, notesInput);
    setNotesEditingItemId(null);
    showToast({
      title: "تم تحديث الملاحظات",
      description: "تم حفظ ملاحظاتك للشيف بنجاح.",
      type: "success",
    });
  };

  // Clear Cart Confirmation Action
  const handleConfirmClearCart = () => {
    clearCart();
    setIsClearDialogOpen(false);
    showToast({
      title: "تم مسح السلة",
      description: "تم إفراغ جميع الأصناف من السلة بنجاح.",
      type: "info",
    });
  };

  // Delete Single Item Confirmation Action
  const handleConfirmDeleteItem = () => {
    if (itemToDelete) {
      const id = itemToDelete.id || itemToDelete.itemId;
      removeItem(id);
      showToast({
        title: "تم حذف الصنف",
        description: `تم إزالة "${itemToDelete.item.name.ar}" من السلة.`,
        type: "info",
      });
      setItemToDelete(null);
    }
  };

  // ----------------------------------------------------
  // EMPTY CART VIEW
  // ----------------------------------------------------
  if (items.length === 0) {
    return (
      <div className="max-w-2xl mx-auto py-16 px-4 text-center space-y-6">
        <div className="relative w-28 h-28 mx-auto rounded-3xl bg-surface-secondary border border-border flex items-center justify-center shadow-xs">
          <ShoppingBag className="w-14 h-14 text-text-muted stroke-[1.2]" />
          <div className="absolute -bottom-1 -right-1 w-9 h-9 rounded-2xl bg-primary text-white flex items-center justify-center shadow-xs">
            <Sparkles className="w-4 h-4" />
          </div>
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl sm:text-3xl font-black text-text-primary">
            {t.emptyCartTitle}
          </h1>
          <p className="text-sm sm:text-base text-text-secondary max-w-md mx-auto leading-relaxed">
            {t.emptyCartDesc}
          </p>
        </div>

        <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            href="/menu"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-xl bg-primary text-white font-bold text-sm hover:bg-primary-hover shadow-sm transition-colors"
          >
            <span>{t.browseMenu}</span>
            {locale === "ar" ? (
              <ArrowLeft className="w-4 h-4 rotate-180" />
            ) : (
              <ChevronRight className="w-4 h-4" />
            )}
          </Link>

          <Link
            href="/"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl border border-border bg-surface text-text-secondary font-bold text-sm hover:bg-surface-secondary transition-colors"
          >
            {locale === "en" ? "Return to Home" : "العودة للرئيسية"}
          </Link>
        </div>
      </div>
    );
  }

  // ----------------------------------------------------
  // ACTIVE CART VIEW (2 Columns Desktop / Mobile-First)
  // ----------------------------------------------------
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-6 pb-28 md:pb-12 text-start">
      {/* Header and Actions Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border">
        <div>
          <nav
            aria-label="مسار التنقل"
            className="flex items-center gap-1.5 text-xs text-text-secondary mb-2"
          >
            <Link href="/" className="hover:text-primary transition-colors">
              {locale === "en" ? "Home" : "الرئيسية"}
            </Link>
            <ChevronRight className={`w-3.5 h-3.5 ${locale === "ar" ? "rotate-180" : ""} text-text-muted shrink-0`} />
            <Link href="/menu" className="hover:text-primary transition-colors">
              {t.navMenu}
            </Link>
            <ChevronRight className={`w-3.5 h-3.5 ${locale === "ar" ? "rotate-180" : ""} text-text-muted shrink-0`} />
            <span className="text-text-primary font-bold">{t.cartTitle}</span>
          </nav>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl sm:text-3xl font-black text-text-primary">
              {t.cartTitle}
            </h1>
            <Badge variant="default" className="text-xs font-bold">
              {totalItems} {totalItems === 1 ? t.cartItemSingle : t.cartItems}
            </Badge>
          </div>
        </div>

        {/* Clear Cart Button */}
        <div className="flex items-center gap-3">
          <Link
            href="/menu"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:text-primary-hover transition-colors"
          >
            <span>{locale === "en" ? "+ Add more items" : "+ إضافة المزيد من الأطباق"}</span>
          </Link>
          <button
            type="button"
            onClick={() => setIsClearDialogOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-border text-danger hover:bg-danger-subtle hover:border-danger/30 text-xs font-bold transition-colors cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>{t.clearCart}</span>
          </button>
        </div>
      </div>

      {/* Main Grid: Items (Left/Top) vs Order Summary (Right/Sticky) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Cart Items List */}
        <div className="lg:col-span-7 space-y-4">
          {items.map((cartItem) => {
            const lineId = cartItem.id || cartItem.itemId;
            const singleUnitPrice = calculateItemUnitPrice(
              cartItem.item.price,
              cartItem.selectedVariant?.price,
              cartItem.selectedModifiers.map((m) => m.price)
            );

            return (
              <Card
                key={lineId}
                className="overflow-hidden border-border/80 hover:border-border-hover transition-all bg-surface"
              >
                <CardContent className="p-4 sm:p-5">
                  <div className="flex flex-col sm:flex-row items-start justify-between gap-4">
                    {/* Item Image & Details */}
                    <div className="flex items-start gap-3.5 w-full sm:w-auto">
                      <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-2xl overflow-hidden bg-surface-secondary border border-border shrink-0">
                        {cartItem.item.imageUrl ? (
                          <Image
                            src={cartItem.item.imageUrl}
                            alt={cartItem.item.name.ar}
                            fill
                            sizes="96px"
                            className="object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-text-muted">
                            <ShoppingBag className="w-6 h-6 stroke-[1.5]" />
                          </div>
                        )}
                      </div>

                      <div className="space-y-1.5 flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <h2 className="font-black text-text-primary text-base sm:text-lg leading-snug truncate">
                            {locale === "en"
                              ? cartItem.item.name.en || cartItem.item.name.ar
                              : cartItem.item.name.ar}
                          </h2>
                        </div>
                        <p className="text-2xs sm:text-xs text-text-muted font-mono">
                          {locale === "en"
                            ? cartItem.item.name.ar
                            : cartItem.item.name.en}
                        </p>

                        {/* Selected Variant Badge */}
                        {cartItem.selectedVariant && (
                          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg bg-surface-secondary border border-border text-xs font-bold text-text-secondary">
                            <span>{locale === "en" ? "Size:" : "الحجم:"}</span>
                            <span className="text-text-primary">
                              {cartItem.selectedVariant.name}
                            </span>
                          </div>
                        )}

                        {/* Modifiers Pill Tags */}
                        {cartItem.selectedModifiers &&
                          cartItem.selectedModifiers.length > 0 && (
                            <div className="flex flex-wrap gap-1.5 pt-1">
                              {cartItem.selectedModifiers.map((mod, i) => (
                                <span
                                  key={i}
                                  className="text-2xs font-semibold px-2 py-0.5 rounded-md bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 border border-border/60"
                                >
                                  {mod.optionName}
                                  {mod.price > 0 && ` (+${mod.price} ${t.currency})`}
                                </span>
                              ))}
                            </div>
                          )}

                        {/* Unit Price Info */}
                        <div className="text-xs text-text-muted pt-1">
                          {locale === "en" ? "Unit price:" : "سعر القطعة:"}{" "}
                          {formatCurrency(singleUnitPrice, t.currency)}
                        </div>

                        {/* Special Instructions Preview / Edit */}
                        {cartItem.specialInstructions ? (
                          <div className="pt-1.5 flex items-start gap-1.5 text-xs text-amber-700 dark:text-amber-400 bg-amber-500/10 p-2 rounded-xl border border-amber-500/20">
                            <FileText className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                            <span className="font-medium flex-1">
                              {locale === "en" ? "Note:" : "ملاحظة:"}{" "}
                              {cartItem.specialInstructions}
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                setNotesEditingItemId(lineId);
                                setNotesInput(cartItem.specialInstructions || "");
                              }}
                              className="text-2xs underline hover:text-amber-800 shrink-0 cursor-pointer"
                            >
                              {locale === "en" ? "Edit" : "تعديل"}
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              setNotesEditingItemId(lineId);
                              setNotesInput("");
                            }}
                            className="text-2xs text-text-muted hover:text-primary pt-1 inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                            <span>{locale === "en" ? "Add note for chef" : "إضافة ملاحظة للشيف"}</span>
                          </button>
                        )}

                        {/* Inline Note Editor if opened */}
                        {notesEditingItemId === lineId && (
                          <div className="mt-2 p-2.5 rounded-xl bg-surface-secondary border border-border space-y-2 animate-in fade-in">
                            <input
                              type="text"
                              value={notesInput}
                              onChange={(e) => setNotesInput(e.target.value)}
                              placeholder="اكتب ملاحظتك للشيف (مثال: بدون بصل، صوص خارجي)..."
                              maxLength={120}
                              className="w-full text-xs p-2 rounded-lg bg-surface border border-border text-text-primary focus:outline-hidden focus:ring-1 focus:ring-primary"
                            />
                            <div className="flex items-center justify-end gap-2">
                              <button
                                type="button"
                                onClick={() => setNotesEditingItemId(null)}
                                className="text-2xs text-text-muted hover:text-text-primary px-2 py-1"
                              >
                                إلغاء
                              </button>
                              <Button
                                size="sm"
                                onClick={() => handleSaveNotes(lineId)}
                                className="text-2xs py-1 px-3 h-7 rounded-lg"
                              >
                                حفظ
                              </Button>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Actions: Stepper, Price & Buttons */}
                    <div className="flex sm:flex-col items-center sm:items-end justify-between w-full sm:w-auto gap-3 pt-2 sm:pt-0 border-t sm:border-t-0 border-border/60">
                      {/* Item Total Price */}
                      <div className="text-right sm:text-left">
                        <span className="text-lg sm:text-xl font-black text-primary">
                          {formatCurrency(cartItem.itemTotal)}
                        </span>
                      </div>

                      {/* Stepper */}
                      <div className="flex items-center rounded-xl bg-surface-secondary border border-border p-1 shadow-2xs">
                        <button
                          type="button"
                          onClick={() => {
                            if (cartItem.quantity === 1) {
                              setItemToDelete(cartItem);
                            } else {
                              updateQuantity(lineId, cartItem.quantity - 1);
                            }
                          }}
                          className="w-8 h-8 sm:w-8 sm:h-8 min-w-[32px] min-h-[32px] rounded-lg flex items-center justify-center text-text-secondary hover:bg-surface hover:text-text-primary transition-colors cursor-pointer"
                          aria-label="تقليل الكمية"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-8 sm:w-10 text-center font-bold text-sm text-text-primary font-mono select-none">
                          {cartItem.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(lineId, cartItem.quantity + 1)}
                          disabled={cartItem.quantity >= 50}
                          className="w-8 h-8 sm:w-8 sm:h-8 min-w-[32px] min-h-[32px] rounded-lg flex items-center justify-center text-text-secondary hover:bg-surface hover:text-text-primary transition-colors disabled:opacity-30 cursor-pointer"
                          aria-label="زيادة الكمية"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {/* Item Row Buttons: Edit & Remove */}
                      <div className="flex items-center gap-2">
                        {cartItem.item.modifiers && cartItem.item.modifiers.length > 0 && (
                          <button
                            type="button"
                            onClick={() => openEditModal(cartItem)}
                            className="inline-flex items-center gap-1 text-2xs font-bold text-text-secondary hover:text-primary p-1.5 rounded-lg hover:bg-surface-secondary transition-colors cursor-pointer"
                            title="تعديل الخيارات"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            <span>تعديل</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setItemToDelete(cartItem)}
                          className="text-text-muted hover:text-danger p-1.5 rounded-lg hover:bg-danger-subtle/50 transition-colors cursor-pointer"
                          title="حذف من السلة"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Right Column: Order Summary (Sticky on Desktop) */}
        <div className="lg:col-span-5 space-y-4 lg:sticky lg:top-24">
          <Card className="border-border/80 shadow-xs bg-surface overflow-hidden">
            <CardContent className="p-5 sm:p-6 space-y-5">
              <div className="flex items-center justify-between pb-3 border-b border-border">
                <h3 className="text-base sm:text-lg font-black text-text-primary flex items-center gap-2">
                  <Receipt className="w-4 h-4 text-primary" />
                  <span>{locale === "en" ? "Order Summary" : "ملخص الحساب"}</span>
                </h3>
                <span className="text-xs text-text-muted">
                  {totalItems} {totalItems === 1 ? t.cartItemSingle : t.cartItems}
                </span>
              </div>

              {/* Promo Code Form */}
              <div className="space-y-2">
                <label
                  htmlFor="cart-coupon"
                  className="text-xs font-bold text-text-secondary flex items-center gap-1.5"
                >
                  <Tag className="w-3.5 h-3.5 text-primary" />
                  <span>{locale === "en" ? "Have a discount coupon?" : "هل لديك كوبون خصم؟"}</span>
                </label>

                {appliedCoupon ? (
                  <div className="p-3 rounded-xl bg-success-subtle border border-success/30 flex items-center justify-between">
                    <div className="flex items-center gap-2 text-success">
                      <Percent className="w-4 h-4" />
                      <div>
                        <span className="text-xs font-black uppercase tracking-wider block">
                          {appliedCoupon.code}
                        </span>
                        <span className="text-2xs font-medium">
                          {locale === "en" ? appliedCoupon.title.en || appliedCoupon.title.ar : appliedCoupon.title.ar}
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleRemoveCoupon}
                      className="text-2xs font-bold text-danger hover:underline px-2 py-1 cursor-pointer"
                    >
                      {locale === "en" ? "Remove" : "إلغاء"}
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleApplyCoupon} className="flex gap-2">
                    <Input
                      id="cart-coupon"
                      placeholder={locale === "en" ? "Enter coupon (e.g. WELCOME20)" : "أدخل رمز الكوبون (مثال: WELCOME20)"}
                      value={couponCodeInput}
                      onChange={(e) => setCouponCodeInput(e.target.value)}
                      className="text-xs uppercase"
                    />
                    <Button
                      type="submit"
                      variant="outline"
                      size="sm"
                      isLoading={couponLoading}
                      className="shrink-0 font-bold text-xs px-4"
                    >
                      {locale === "en" ? "Apply" : "تطبيق"}
                    </Button>
                  </form>
                )}
              </div>

              {/* Pricing Breakdown Lines */}
              <div className="space-y-3 pt-3 border-t border-border/80 text-xs sm:text-sm">
                {/* Subtotal */}
                <div className="flex items-center justify-between text-text-secondary">
                  <span>{t.subtotal}</span>
                  <span className="font-bold text-text-primary font-mono">
                    {formatCurrency(subtotal, t.currency)}
                  </span>
                </div>

                {/* Discount */}
                {discount > 0 && (
                  <div className="flex items-center justify-between text-success font-medium">
                    <span className="flex items-center gap-1">
                      <Percent className="w-3.5 h-3.5" />
                      {t.discount} ({appliedCoupon?.code})
                    </span>
                    <span className="font-bold font-mono">
                      -{formatCurrency(discount, t.currency)}
                    </span>
                  </div>
                )}

                {/* Service Fee */}
                {serviceFee > 0 && (
                  <div className="flex items-center justify-between text-text-secondary">
                    <span className="flex items-center gap-1.5">
                      <span>{t.serviceFee}</span>
                      <span className="text-2xs text-text-muted">({locale === "en" ? "fixed" : "ثابتة"})</span>
                    </span>
                    <span className="font-bold text-text-primary font-mono">
                      {formatCurrency(serviceFee, t.currency)}
                    </span>
                  </div>
                )}

                {/* VAT Tax (Only rendered if tax is enabled and rate > 0) */}
                {taxRate > 0 && tax > 0 && (
                  <div className="flex items-center justify-between text-text-secondary">
                    <span className="flex items-center gap-1.5">
                      <span>{t.tax} ({taxRate}%)</span>
                      <span className="text-2xs text-text-muted">({locale === "en" ? "included" : "مشمولة"})</span>
                    </span>
                    <span className="font-bold text-text-primary font-mono">
                      {formatCurrency(tax, t.currency)}
                    </span>
                  </div>
                )}
              </div>

              {/* Total Final Line */}
              <div className="border-t-2 border-border pt-4 flex items-baseline justify-between">
                <div>
                  <span className="text-sm sm:text-base font-black text-text-primary block">
                    {t.total}
                  </span>
                  <span className="text-2xs text-text-muted">
                    {taxRate > 0
                      ? (locale === "en" ? "Includes VAT and service fees" : "شامل ضريبة القيمة المضافة والرسوم")
                      : (locale === "en" ? "Includes service fees" : "شامل رسوم الخدمة")}
                  </span>
                </div>
                <div className="text-left">
                  <span className="text-2xl sm:text-3xl font-black text-primary font-mono">
                    {formatCurrency(total, t.currency)}
                  </span>
                </div>
              </div>

              {/* Checkout Button */}
              <Link
                href="/checkout"
                className="w-full py-4 rounded-xl font-bold text-sm sm:text-base gap-2 shadow-sm bg-primary text-white hover:bg-primary-hover transition-colors inline-flex items-center justify-center"
              >
                <span>{t.checkoutBtn}</span>
                {locale === "ar" ? (
                  <ArrowLeft className="w-4 h-4 rotate-180" />
                ) : (
                  <ChevronRight className="w-4 h-4" />
                )}
              </Link>

              {/* Trust Badges */}
              <div className="pt-2 border-t border-border/60 grid grid-cols-2 gap-2 text-2xs text-text-muted text-center">
                <div className="flex items-center justify-center gap-1.5 p-2 rounded-lg bg-surface-secondary">
                  <ShieldCheck className="w-3.5 h-3.5 text-primary" />
                  <span>طلب فوري ومباشر</span>
                </div>
                <div className="flex items-center justify-center gap-1.5 p-2 rounded-lg bg-surface-secondary">
                  <Clock className="w-3.5 h-3.5 text-primary" />
                  <span>تحضير فوري طازج</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Mobile Sticky Bottom CTA Bar */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-surface/95 backdrop-blur-md border-t border-border p-3.5 px-4 shadow-lg safe-bottom">
        <div className="max-w-md mx-auto flex items-center justify-between gap-4">
          <div className="text-right">
            <span className="text-2xs text-text-muted block">الإجمالي الكلي</span>
            <span className="text-lg font-black text-primary font-mono">
              {formatCurrency(total)}
            </span>
          </div>

          <Link
            href="/checkout"
            className="flex-1 py-3.5 rounded-xl font-bold gap-2 bg-primary text-white hover:bg-primary-hover transition-colors inline-flex items-center justify-center text-sm shadow-sm"
          >
            <span>إتمام الطلب</span>
            <ArrowLeft className="w-4 h-4 rotate-180" />
          </Link>
        </div>
      </div>

      {/* ---------------------------------------------------- */}
      {/* CONFIRMATION DIALOG: CLEAR CART                      */}
      {/* ---------------------------------------------------- */}
      <ConfirmationDialog
        isOpen={isClearDialogOpen}
        onClose={() => setIsClearDialogOpen(false)}
        onConfirm={handleConfirmClearCart}
        title="تأكيد مسح السلة"
        description="هل أنت متأكد من رغبتك في حذف جميع الأصناف من سلة التسوق؟ لن تتمكن من التراجع عن هذه الخطوة."
        confirmLabel="نعم، افرغ السلة"
        cancelLabel="تراجع"
        variant="danger"
      />

      {/* ---------------------------------------------------- */}
      {/* CONFIRMATION DIALOG: DELETE ITEM                     */}
      {/* ---------------------------------------------------- */}
      <ConfirmationDialog
        isOpen={!!itemToDelete}
        onClose={() => setItemToDelete(null)}
        onConfirm={handleConfirmDeleteItem}
        title="حذف الصنف من السلة"
        description={
          itemToDelete
            ? `هل تريد إزالة "${itemToDelete.item.name.ar}" من سلة طلباتك؟`
            : "هل تريد حذف هذا الصنف؟"
        }
        confirmLabel="حذف الصنف"
        cancelLabel="إلغاء"
        variant="danger"
      />

      {/* ---------------------------------------------------- */}
      {/* MODAL: EDIT ITEM OPTIONS IN CART                     */}
      {/* ---------------------------------------------------- */}
      {editingItem && (
        <Modal
          isOpen={!!editingItem}
          onClose={() => setEditingItem(null)}
          title={`تعديل: ${editingItem.item.name.ar}`}
          size="md"
          footer={
            <>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setEditingItem(null)}
              >
                إلغاء
              </Button>
              <Button
                type="button"
                size="sm"
                onClick={handleSaveItemEdit}
                className="font-bold"
              >
                حفظ التعديلات
              </Button>
            </>
          }
        >
          <div className="space-y-4 max-h-[60vh] overflow-y-auto px-1">
            {/* Variants if any */}
            {editingItem.item.variants && editingItem.item.variants.length > 0 && (
              <div className="space-y-2">
                <label className="text-xs font-bold text-text-primary block">
                  الحجم / الحصة:
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {editingItem.item.variants.map((v) => {
                    const isSelected = editVariantId === v.id;
                    return (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => setEditVariantId(v.id)}
                        className={`flex items-center justify-between p-3 rounded-xl border text-xs text-right transition-all cursor-pointer ${
                          isSelected
                            ? "border-primary bg-primary/10 text-primary font-bold"
                            : "border-border bg-surface hover:bg-surface-secondary"
                        }`}
                      >
                        <span>{v.name.ar}</span>
                        <span>{formatCurrency(v.price)}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Modifiers if any */}
            {editingItem.item.modifiers && editingItem.item.modifiers.length > 0 && (
              <div className="space-y-4 pt-2">
                {editingItem.item.modifiers.map((group) => {
                  const selectedIds = editModifiers[group.id] || [];
                  const isSingle = (group.maxSelections || 1) === 1;

                  return (
                    <div
                      key={group.id}
                      className="p-3.5 rounded-xl border border-border bg-surface-secondary/50 space-y-2"
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-text-primary">
                          {group.name.ar}
                        </span>
                        <span className="text-2xs text-text-muted">
                          {isSingle ? "اختر 1" : `حتى ${group.maxSelections || "متعدد"}`}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 gap-1.5">
                        {group.options.map((opt) => {
                          const isOptSelected = selectedIds.includes(opt.id);
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => {
                                if (isSingle) {
                                  setEditModifiers((prev) => ({
                                    ...prev,
                                    [group.id]: [opt.id],
                                  }));
                                } else {
                                  setEditModifiers((prev) => {
                                    const curr = prev[group.id] || [];
                                    if (curr.includes(opt.id)) {
                                      return {
                                        ...prev,
                                        [group.id]: curr.filter((id) => id !== opt.id),
                                      };
                                    }
                                    if (
                                      group.maxSelections &&
                                      curr.length >= group.maxSelections
                                    ) {
                                      return prev;
                                    }
                                    return {
                                      ...prev,
                                      [group.id]: [...curr, opt.id],
                                    };
                                  });
                                }
                              }}
                              className={`flex items-center justify-between p-2.5 rounded-lg border text-xs text-right transition-colors cursor-pointer ${
                                isOptSelected
                                  ? "border-primary bg-primary/10 text-primary font-bold"
                                  : "border-border bg-surface text-text-secondary hover:bg-surface-secondary"
                              }`}
                            >
                              <div className="flex items-center gap-2">
                                <div
                                  className={`w-3.5 h-3.5 rounded-${
                                    isSingle ? "full" : "xs"
                                  } border flex items-center justify-center ${
                                    isOptSelected
                                      ? "border-primary bg-primary text-white"
                                      : "border-stone-400"
                                  }`}
                                >
                                  {isOptSelected && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                                </div>
                                <span>{opt.name.ar}</span>
                              </div>
                              <span className="text-2xs">
                                {opt.price > 0 ? `+${opt.price} ج.م` : "مشمول"}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Special Instructions */}
            <div className="space-y-1.5 pt-2">
              <label
                htmlFor="edit-instructions"
                className="text-xs font-bold text-text-primary block"
              >
                ملاحظات خاصة:
              </label>
              <Textarea
                id="edit-instructions"
                rows={2}
                value={editInstructions}
                onChange={(e) => setEditInstructions(e.target.value)}
                placeholder="مثال: بدون بصل، صوص خارجي..."
                className="text-xs resize-none"
              />
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
