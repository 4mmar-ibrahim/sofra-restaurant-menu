"use client";

import React, { useState, useEffect, useMemo, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Download,
  ArrowRight,
  UtensilsCrossed,
  MapPin,
  Phone,
  Receipt,
  Heart,
  Clock,
  User,
  ShoppingBag,
} from "lucide-react";
import { OrderLookup } from "./OrderLookup";
import type { Order } from "@/types";
import { getOrderByNumber, getLastPlacedOrder } from "@/lib/services/order-service";
import { usePublicFinancial, usePublicRestaurant } from "@/lib/context/public-settings";
import { getEffectiveFinancialSnapshot } from "@/lib/services/pricing-engine";
import { useToast } from "@/components/ui/toast";
import { Button } from "@/components/ui/button";
import { formatCurrency, formatDate } from "@/lib/utils";

interface DigitalReceiptViewProps {
  initialOrder: Order;
  orderNumber: string;
}

export function DigitalReceiptView({ initialOrder, orderNumber }: { initialOrder: Order | null; orderNumber: string }) {
  return (
    <OrderLookup key={orderNumber} initialOrder={initialOrder} orderNumber={orderNumber}>
      {(order) => <DigitalReceiptViewContent initialOrder={order} orderNumber={orderNumber} />}
    </OrderLookup>
  );
}

function DigitalReceiptViewContent({
  initialOrder,
  orderNumber,
}: DigitalReceiptViewProps) {
  const restaurant = usePublicRestaurant();
  const { showToast } = useToast();
  const [order, setOrder] = useState<Order>(initialOrder);
  const receiptCard = useRef<HTMLDivElement>(null);
  const [isSaving, setIsSaving] = useState(false);
  const { receipt: receiptSettings, taxes, localization } = usePublicFinancial();
  const receiptLogo = receiptSettings.logoUrl?.startsWith("data:image/") ? receiptSettings.logoUrl : restaurant.branding.logoUrl;

  // Immutable financial snapshot (preserves historical numbers accurately)
  const financialSnapshot = useMemo(() => {
    return getEffectiveFinancialSnapshot(order, {
      taxRate: taxes.rate,
      currency: localization.currencyCode,
    });
  }, [order, taxes.rate, localization.currencyCode]);

  // Client-side hydration lookup & live sync for dynamically placed orders
  useEffect(() => {
    async function resolveClientOrder() {
      if (orderNumber) {
        const found = await getOrderByNumber(orderNumber);
        if (found) {
          setOrder(found);
          return;
        }
      }
      const last = getLastPlacedOrder();
      if (last && last.orderNumber.toLowerCase() === orderNumber.toLowerCase()) {
        setOrder(last);
      }
    }

    resolveClientOrder();

    const interval = setInterval(resolveClientOrder, 3000);
    const handleStorage = (e: StorageEvent) => {
      if (e.key?.includes("order")) {
        resolveClientOrder();
      }
    };
    window.addEventListener("storage", handleStorage);

    return () => {
      clearInterval(interval);
      window.removeEventListener("storage", handleStorage);
    };
  }, [orderNumber]);

  async function saveReceipt() {
    if (!receiptCard.current || isSaving) return;
    const card = receiptCard.current;
    setIsSaving(true);
    try {
      const [{ toCanvas }, { jsPDF }] = await Promise.all([
        import("html-to-image"),
        import("jspdf"),
      ]);
      await document.fonts.ready;
      const canvas = await toCanvas(card, {
        pixelRatio: 2,
        style: { boxShadow: "none", margin: "0" },
      });
      const width = 320;
      const height = width * canvas.height / canvas.width;
      if (!Number.isFinite(height) || height <= 0) throw new Error("Empty receipt");
      const pdf = new jsPDF({
        unit: "pt",
        format: [width, height],
        orientation: width > height ? "landscape" : "portrait",
        compress: true,
      });
      pdf.addImage(canvas, "PNG", 0, 0, width, height, undefined, "FAST");
      pdf.save(`sofra-receipt-${order.orderNumber}.pdf`);
    } catch {
      showToast({
        title: "تعذّر حفظ الفاتورة",
        description: "جرّب تحميلها مرة تانية.",
        type: "error",
      });
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="customer-receipt-save-only mx-auto max-w-4xl space-y-5 px-4 py-5 sm:px-6 sm:py-8">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
        <div className="flex items-center gap-3">
          <Link
            href={`/order/${order.orderNumber}`}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-text-secondary hover:text-primary transition-colors"
          >
            <ArrowRight className="w-3.5 h-3.5" />
            <span>العودة لحالة الطلب</span>
          </Link>
          <span className="text-border">|</span>
          <Link
            href="/menu"
            className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:underline"
          >
            <span>قائمة الطعام</span>
          </Link>
        </div>

        <Button
          type="button"
          onClick={saveReceipt}
          isLoading={isSaving}
          className="min-h-11 gap-2 rounded-xl px-4 font-bold"
        >
          <Download aria-hidden="true" className="size-4" />
          <span>حفظ الفاتورة PDF</span>
        </Button>
      </div>

      <div className="flex justify-center">
        <div
          ref={receiptCard}
          className="relative w-full max-w-md space-y-5 rounded-3xl border border-stone-200/90 bg-[#FCFBF8] p-6 font-sans text-xs text-stone-900 shadow-md sm:p-7 dark:border-stone-800 dark:bg-stone-900 dark:text-stone-100"
        >
          {/* Top Decorative Warm Accent */}
          <div className="-mx-6 sm:-mx-7 -mt-6 sm:-mt-7 mb-4 h-1 bg-amber-500/80 rounded-t-3xl" />

          {/* Header Section */}
          <div className="text-center space-y-2.5 border-b-2 border-dashed border-stone-300 dark:border-stone-700 pb-5">
            <div className="relative w-14 h-14 rounded-2xl overflow-hidden bg-amber-50 dark:bg-stone-800 border-2 border-amber-500/20 mx-auto flex items-center justify-center shadow-2xs">
              {receiptLogo ? (
                <Image
                  unoptimized
                  src={receiptLogo}
                  alt={restaurant.name.ar}
                  fill
                  sizes="56px"
                  className="object-cover"
                />
              ) : (
                <UtensilsCrossed className="w-7 h-7 text-amber-700 dark:text-amber-400" />
              )}
            </div>

            <div className="space-y-0.5">
              <h1 className="text-lg sm:text-xl font-black text-stone-900 dark:text-stone-50 leading-tight">
                {restaurant.name.ar}
              </h1>
              <p className="text-2xs font-semibold tracking-wider text-amber-800/80 dark:text-amber-400 uppercase font-mono">
                {restaurant.name.en}
              </p>
            </div>

            {restaurant.contact.branches && restaurant.contact.branches.length > 0 ? (
              <div className="space-y-1.5 pt-1 text-2xs text-stone-700 dark:text-stone-300 font-medium">
                {restaurant.contact.branches.map((branch, idx) => (
                  <div
                    key={branch.id || idx}
                    className="rounded-xl border border-stone-200/80 dark:border-stone-700/70 bg-stone-50/70 dark:bg-stone-800/40 px-2.5 py-1.5 text-center space-y-0.5"
                  >
                    <p className="font-bold text-stone-900 dark:text-stone-100 inline-flex items-center justify-center gap-1">
                      <MapPin className="w-3 h-3 text-amber-600/80 shrink-0" />
                      <span>{branch.name}</span>
                      {branch.phone && (
                        <span dir="ltr" className="font-mono text-amber-800 dark:text-amber-400">
                          — {branch.phone}
                        </span>
                      )}
                    </p>
                    <p className="text-[11px] text-stone-600 dark:text-stone-400 leading-snug">
                      {branch.address}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-2xs text-stone-600 dark:text-stone-400 pt-0.5 font-medium">
                {restaurant.contact.address && (
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-amber-600/80 shrink-0" />
                    {restaurant.contact.address}
                  </span>
                )}
                {restaurant.contact.phone && (
                  <span className="inline-flex items-center gap-1 font-mono" dir="ltr">
                    <Phone className="w-3 h-3 text-amber-600/80 shrink-0" />
                    {restaurant.contact.phone}
                  </span>
                )}
              </div>
            )}

            {receiptSettings.headerText && <p className="text-[11px] font-bold text-stone-700 dark:text-stone-300">{receiptSettings.headerText}</p>}
            <div className="pt-1.5">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 dark:bg-amber-500/20 text-amber-900 dark:text-amber-200 text-2xs font-bold tracking-wide border border-amber-500/25">
                <Receipt className="w-3 h-3 text-amber-600 dark:text-amber-400" />
                فاتورة طلب إلكترونية • Guest Check
              </span>
            </div>
          </div>

          {/* Meta Information Card */}
          <div className="bg-stone-50 dark:bg-stone-800/50 rounded-2xl p-3.5 border border-stone-200/70 dark:border-stone-700/80 space-y-2 text-2xs text-stone-700 dark:text-stone-300">
            <div className="flex justify-between items-center">
              <span className="text-stone-500 font-medium">رقم الطلب (Order No):</span>
              <span className="font-mono font-black text-amber-900 dark:text-amber-300 text-xs px-2 py-0.5 rounded-lg bg-amber-500/10 dark:bg-amber-500/20 border border-amber-500/20">
                #{order.orderNumber}
              </span>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-stone-500 font-medium inline-flex items-center gap-1">
                <Clock className="w-3 h-3 text-stone-400" />
                تاريخ ووقت الإصدار:
              </span>
              <span className="font-mono font-bold text-stone-800 dark:text-stone-200">
                {formatDate(order.createdAt)}
              </span>
            </div>

            {receiptSettings.showCustomerName && <div className="flex justify-between items-center">
              <span className="text-stone-500 font-medium inline-flex items-center gap-1">
                <User className="w-3 h-3 text-stone-400" />
                اسم العميل (Customer):
              </span>
              <span className="font-bold text-stone-900 dark:text-stone-100">
                {order.customerName || "عميل محترم"}
              </span>
            </div>}

            <div className="flex justify-between items-center">
              <span className="text-stone-500 font-medium inline-flex items-center gap-1">
                <ShoppingBag className="w-3 h-3 text-stone-400" />
                نوع الخدمة (Service):
              </span>
              <span className="font-bold text-stone-900 dark:text-stone-100">
                {order.type !== "dine_in" ? (
                  order.type === "delivery" ? "دليفري" : "تيك أواي / دليفري"
                ) : (
                  <>
                    محلي (Dine-in){receiptSettings.showTableNumber && order.tableNumber ? ` - طاولة ${order.tableNumber}` : ""}
                  </>
                )}
              </span>
            </div>
          </div>

          {/* Line Items Table */}
          <div className="space-y-2 border-b-2 border-dashed border-stone-300 dark:border-stone-700 pb-4">
            {/* Table Header */}
            <div className="flex justify-between items-center text-2xs font-black text-stone-800 dark:text-stone-200 border-b border-stone-200 dark:border-stone-800 pb-2 uppercase tracking-wider">
              <span className="flex-1 text-right">الصنف (Description)</span>
              <span className="w-12 text-center font-mono">الكمية</span>
              <span className="w-20 text-left font-mono">الإجمالي</span>
            </div>

            {/* Items Rows */}
            <div className="space-y-2.5 pt-1">
              {order.items.map((cartItem, idx) => (
                <div
                  key={cartItem.id || cartItem.itemId || idx}
                  className="space-y-0.5 text-2xs group"
                >
                  <div className="flex justify-between items-start gap-2">
                    <div className="flex-1 text-right">
                      <span className="font-bold text-stone-900 dark:text-stone-100 block text-xs">
                        {cartItem.item.name.ar}
                      </span>
                      {cartItem.selectedVariant && (
                        <span className="text-stone-500 block text-[11px]">
                          الحجم: {cartItem.selectedVariant.name}
                        </span>
                      )}
                      {cartItem.selectedModifiers && cartItem.selectedModifiers.length > 0 && (
                        <span className="text-amber-800/80 dark:text-amber-400/80 block text-[11px]">
                          + {cartItem.selectedModifiers.map((m) => m.optionName).join("، ")}
                        </span>
                      )}
                      {cartItem.specialInstructions && (
                        <span className="text-stone-600 dark:text-stone-400 italic block text-[11px]">
                          ملاحظة: {cartItem.specialInstructions}
                        </span>
                      )}
                    </div>
                    <span className="w-12 text-center font-mono font-bold text-stone-800 dark:text-stone-200 py-0.5 px-1.5 rounded bg-stone-100 dark:bg-stone-800">
                      ×{cartItem.quantity}
                    </span>
                    <span className="w-20 text-left font-mono font-black text-stone-900 dark:text-stone-100">
                      {formatCurrency(cartItem.itemTotal)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Financial Totals Breakdown (Tax completely removed) */}
          <div className="space-y-2 text-2xs text-stone-700 dark:text-stone-300">
            <div className="flex justify-between items-center">
              <span className="font-medium">المجموع الفرعي (Subtotal):</span>
              <span className="font-mono font-bold text-stone-900 dark:text-stone-100">
                {formatCurrency(financialSnapshot.subtotal)}
              </span>
            </div>

            {financialSnapshot.discountTotal > 0 && (
              <div className="flex justify-between items-center text-red-600 font-medium">
                <span>خصم العرض الترويجي:</span>
                <span className="font-mono font-bold">
                  -{formatCurrency(financialSnapshot.discountTotal)}
                </span>
              </div>
            )}

            {financialSnapshot.serviceFeeAmount > 0 && (
              <div className="flex justify-between items-center">
                <span>{financialSnapshot.serviceFeeName || "رسوم الخدمة والضيافة"}:</span>
                <span className="font-mono font-bold text-stone-900 dark:text-stone-100">
                  {formatCurrency(financialSnapshot.serviceFeeAmount)}
                </span>
              </div>
            )}

            {financialSnapshot.taxAmount > 0 && (
              <div className="flex justify-between items-center">
                <span>{financialSnapshot.taxName || "الضريبة"} ({financialSnapshot.taxRate}%):</span>
                <span className="font-mono font-bold text-stone-900 dark:text-stone-100">
                  {formatCurrency(financialSnapshot.taxAmount)}
                </span>
              </div>
            )}

            {financialSnapshot.roundingAdjustment ? (
              <div className="flex justify-between items-center text-stone-500 text-[10px]">
                <span>فروق التقريب:</span>
                <span className="font-mono font-bold">
                  {formatCurrency(financialSnapshot.roundingAdjustment)}
                </span>
              </div>
            ) : null}

            {/* Grand Total Highlight Box - Warm Premium & High Contrast */}
            <div className="mt-2 p-4 rounded-2xl bg-amber-50/90 dark:bg-stone-800/80 border-2 border-amber-300/80 dark:border-amber-600/30 flex justify-between items-center shadow-2xs">
              <div className="space-y-0.5">
                <span className="text-xs sm:text-sm font-black text-stone-900 dark:text-stone-100 block">
                  المجموع الكلي المطلوب
                </span>
                <span className="text-[10px] text-stone-500 dark:text-stone-400 font-mono font-bold tracking-widest uppercase">
                  TOTAL DUE
                </span>
              </div>
              <div className="text-left font-mono">
                <span className="text-xl sm:text-2xl font-black text-amber-700 dark:text-amber-400 tracking-tight">
                  {formatCurrency(financialSnapshot.total)}
                </span>
              </div>
            </div>
          </div>

          {/* Verified QR Code & Hospitality Footnote */}
          <div className="text-center space-y-3 pt-3 border-t-2 border-dashed border-stone-300 dark:border-stone-700">
            {receiptSettings.showQrCode && <Link href="/menu" className="mx-auto inline-flex flex-col items-center gap-1 rounded-xl bg-white p-1 text-xs font-bold text-stone-900">
              <Image src="/api/menu-qr" alt="رمز QR لفتح المنيو" width={112} height={112} unoptimized />
              <span className="pb-1">امسح الرمز لفتح المنيو</span>
            </Link>}

            <div className="text-2xs text-stone-600 dark:text-stone-400 space-y-1.5 leading-normal max-w-xs mx-auto">
              <p className="text-xs font-bold text-stone-800 dark:text-stone-200 flex items-center justify-center gap-1">
                <span>نسعد دائماً بخدمتكم • نتمنى لكم وجبة شهية</span>
                <Heart className="w-3.5 h-3.5 text-red-500 fill-red-500 inline shrink-0" />
              </p>
              <p className="text-2xs text-stone-500">
                {receiptSettings.footerText || restaurant.name.ar}
              </p>
              <p className="text-[10px] font-mono text-stone-400 pt-0.5">
                Thank you for dining with {restaurant.name.en}!
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
