"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Printer,
  Download,
  Share2,
  ArrowRight,
  UtensilsCrossed,
  Check,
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
import { usePublicRestaurant } from "@/lib/context/public-settings";
import { initialSettings } from "@/data/defaults/settings";
import { getFinancialAndReceiptSettings, loadFinancialAndReceiptSettings } from "@/lib/services/financial-settings-service";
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
  const [copiedLink, setCopiedLink] = useState(false);
  const [receiptSettings, setReceiptSettings] = useState(() => getFinancialAndReceiptSettings().receipt);
  const [paperWidth, setPaperWidth] = useState<"80mm" | "58mm">("80mm");

  useEffect(() => {
    let active = true;
    void loadFinancialAndReceiptSettings().then(({ receipt }) => {
      if (active) { setReceiptSettings(receipt); setPaperWidth(receipt.paperWidth); }
    });
    return () => { active = false; };
  }, []);

  // Immutable financial snapshot (preserves historical numbers accurately)
  const financialSnapshot = useMemo(() => {
    return getEffectiveFinancialSnapshot(order, {
      taxRate: initialSettings.general.taxRate || 14,
      currency: initialSettings.general.currency || "EGP",
    });
  }, [order]);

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

  // Handle Print Action
  const handlePrint = () => {
    if (typeof window !== "undefined") {
      window.print();
    }
  };

  // Handle Share / Copy Link Action
  const handleShare = async () => {
    const shareUrl = typeof window !== "undefined" ? window.location.href : "";
    const shareData = {
      title: `فاتورة طلب ${order.orderNumber} - ${restaurant.name.ar}`,
      text: `فاتورة إلكترونية مبسطة لطلب رقم ${order.orderNumber} بمبلغ ${formatCurrency(order.total)}`,
      url: shareUrl,
    };

    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share(shareData);
        return;
      } catch {
        // Fallback to copy link
      }
    }

    if (typeof navigator !== "undefined" && navigator.clipboard) {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      showToast({
        title: "تم نسخ رابط الفاتورة",
        description: "تم نسخ الرابط المباشر للفاتورة الإلكترونية بنجاح.",
        type: "success",
      });
      setTimeout(() => setCopiedLink(false), 2500);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-10 space-y-6">
      {/* Print Specific CSS Overrides */}
      <style dangerouslySetInnerHTML={{ __html: `
        @media print {
          body {
            background: #ffffff !important;
            color: #000000 !important;
            font-size: 12px !important;
            margin: 0 !important;
            padding: 0 !important;
          }
          header, footer, nav, .no-print {
            display: none !important;
          }
          .receipt-paper {
            width: ${paperWidth === "58mm" ? "56mm" : "78mm"} !important;
            max-width: 100% !important;
            margin: 0 auto !important;
            padding: 4mm !important;
            border: none !important;
            box-shadow: none !important;
            background: #ffffff !important;
            color: #000000 !important;
          }
          .receipt-paper * {
            color: #000000 !important;
            border-color: #333333 !important;
            box-shadow: none !important;
          }
          @page {
            margin: 0;
            size: ${paperWidth === "58mm" ? "58mm auto" : "80mm auto"};
          }
        }
      `}} />

      {/* Top Action Toolbar (Hidden during Print) */}
      <div className="no-print flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border">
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

        {/* Actions Button Group */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Thermal Paper Width Switcher */}
          <div className="inline-flex items-center p-0.5 rounded-xl bg-surface-secondary border border-border text-xs">
            <button
              type="button"
              onClick={() => setPaperWidth("80mm")}
              className={`px-2.5 py-1 rounded-lg font-bold transition-all ${
                paperWidth === "80mm"
                  ? "bg-surface text-primary shadow-2xs"
                  : "text-text-muted hover:text-text-primary"
              }`}
            >
              80mm (قياسي)
            </button>
            <button
              type="button"
              onClick={() => setPaperWidth("58mm")}
              className={`px-2.5 py-1 rounded-lg font-bold transition-all ${
                paperWidth === "58mm"
                  ? "bg-surface text-primary shadow-2xs"
                  : "text-text-muted hover:text-text-primary"
              }`}
            >
              58mm (حراري)
            </button>
          </div>

          <Button
            type="button"
            onClick={handlePrint}
            size="sm"
            className="rounded-xl font-bold gap-1.5 px-4 shadow-2xs"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>طباعة الفاتورة</span>
          </Button>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handlePrint}
            className="rounded-xl font-bold gap-1.5 px-3"
            title="حفظ الفاتورة كملف PDF عبر أمر الطباعة"
          >
            <Download className="w-3.5 h-3.5" />
            <span>تحميل PDF</span>
          </Button>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleShare}
            className="rounded-xl font-bold gap-1.5 px-3"
          >
            {copiedLink ? (
              <>
                <Check className="w-3.5 h-3.5 text-success stroke-[2.5]" />
                <span className="text-success">منسوخ</span>
              </>
            ) : (
              <>
                <Share2 className="w-3.5 h-3.5" />
                <span>مشاركة</span>
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Main Printable Digital Receipt Card */}
      <div className="flex justify-center">
        <div
          className={`receipt-paper relative w-full transition-all duration-200 ${
            paperWidth === "58mm" ? "max-w-[340px]" : "max-w-md"
          } bg-[#FCFBF8] dark:bg-stone-900 border border-stone-200/90 dark:border-stone-800 rounded-3xl shadow-md sm:shadow-lg p-6 sm:p-7 text-stone-900 dark:text-stone-100 font-sans text-xs space-y-5 print:shadow-none print:border-none print:rounded-none print:bg-white`}
        >
          {/* Top Decorative Warm Accent */}
          <div className="no-print -mx-6 sm:-mx-7 -mt-6 sm:-mt-7 mb-4 h-1 bg-amber-500/80 rounded-t-3xl" />

          {/* Header Section */}
          <div className="text-center space-y-2.5 border-b-2 border-dashed border-stone-300 dark:border-stone-700 pb-5">
            <div className="relative w-14 h-14 rounded-2xl overflow-hidden bg-amber-50 dark:bg-stone-800 border-2 border-amber-500/20 mx-auto flex items-center justify-center shadow-2xs">
              {restaurant.branding.logoUrl ? (
                <Image
                  unoptimized
                  src={restaurant.branding.logoUrl}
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

            <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-2xs text-stone-600 dark:text-stone-400 pt-0.5 font-medium">
              <span className="inline-flex items-center gap-1">
                <MapPin className="w-3 h-3 text-amber-600/80 shrink-0" />
                {restaurant.contact.address}
              </span>
              <span className="inline-flex items-center gap-1 font-mono">
                <Phone className="w-3 h-3 text-amber-600/80 shrink-0" />
                {restaurant.contact.phone}
              </span>
            </div>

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

            <div className="flex justify-between items-center">
              <span className="text-stone-500 font-medium inline-flex items-center gap-1">
                <User className="w-3 h-3 text-stone-400" />
                اسم العميل (Customer):
              </span>
              <span className="font-bold text-stone-900 dark:text-stone-100">
                {order.customerName || "عميل محترم"}
              </span>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-stone-500 font-medium inline-flex items-center gap-1">
                <ShoppingBag className="w-3 h-3 text-stone-400" />
                نوع الخدمة (Service):
              </span>
              <span className="font-bold text-stone-900 dark:text-stone-100">
                {order.type === "takeaway" ? (
                  "استلام سفري (Takeaway)"
                ) : (
                  <>
                    محلي (Dine-in){order.tableNumber ? ` - طاولة ${order.tableNumber}` : ""}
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
                {restaurant.name.ar} • أصل الطعم المصري والضيافة الكريمة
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
