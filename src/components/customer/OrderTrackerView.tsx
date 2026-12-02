"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  CheckCircle2,
  Clock,
  ChefHat,
  Bell,
  ShoppingBag,
  Utensils,
  Check,
  AlertTriangle,
  Copy,
  Receipt,
  Calendar,
  ArrowLeft,
  ChevronRight,
  Phone,
  FileCheck,
} from "lucide-react";
import { OrderLookup } from "./OrderLookup";
import type { Order, OrderStatus } from "@/types";
import { getOrderByNumber, getLastPlacedOrder } from "@/lib/services/order-service";
import { usePublicRestaurant, usePublicSettings } from "@/lib/context/public-settings";
import { useToast } from "@/components/ui/toast";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatCurrency, formatDate, getTelephoneHref } from "@/lib/utils";

interface OrderTrackerViewProps {
  initialOrder: Order;
  orderNumber: string;
}

interface TimelineStep {
  id: OrderStatus;
  title: { ar: string; en: string };
  description: { ar: string; en: string };
  icon: React.ComponentType<{ className?: string }>;
}

const TIMELINE_STEPS: TimelineStep[] = [
  {
    id: "pending",
    title: { ar: "استلام الطلب", en: "Order Placed" },
    description: {
      ar: "تم تسجيل طلبك وإرسال تفاصيله إلى طاقم المطعم",
      en: "Your order has been recorded and received",
    },
    icon: ShoppingBag,
  },
  {
    id: "confirmed",
    title: { ar: "تأكيد وقبول الطلب", en: "Order Confirmed" },
    description: {
      ar: "تمت مراجعة الطلب وتأكيده من الكاشير وإحالته للمطبخ",
      en: "The order is approved and queued for preparation",
    },
    icon: FileCheck,
  },
  {
    id: "preparing",
    title: { ar: "جاري التحضير بالمطبخ", en: "In the Kitchen" },
    description: {
      ar: "يقوم فريق الطهاة الآن بإعداد أطباقك الطازجة باحترافية",
      en: "Chefs are actively preparing your fresh dishes",
    },
    icon: ChefHat,
  },
  {
    id: "ready",
    title: { ar: "جاهز للتقديم أو الاستلام", en: "Ready to Serve / Pickup" },
    description: {
      ar: "الأطباق جاهزة وساخنة، في طريقها لطاولتك أو بكاونتر الاستلام",
      en: "Your food is ready and waiting for pickup or delivery to table",
    },
    icon: Bell,
  },
  {
    id: "delivered",
    title: { ar: "اكتمل الطلب وتم التسليم", en: "Order Completed" },
    description: {
      ar: "تم تسليم وجبتك بنجاح. نتمنى لك تجربة طعام شهية ومميزة!",
      en: "Order delivered. We hope you enjoy your meal!",
    },
    icon: CheckCircle2,
  },
];

const STAGE_ORDER: OrderStatus[] = [
  "pending",
  "confirmed",
  "preparing",
  "ready",
  "delivered",
];

export function OrderTrackerView({ initialOrder, orderNumber }: { initialOrder: Order | null; orderNumber: string }) {
  return (
    <OrderLookup key={orderNumber} initialOrder={initialOrder} orderNumber={orderNumber}>
      {(order) => <OrderTrackerViewContent initialOrder={order} orderNumber={orderNumber} />}
    </OrderLookup>
  );
}

function OrderTrackerViewContent({
  initialOrder,
  orderNumber,
}: OrderTrackerViewProps) {
  const restaurant = usePublicRestaurant();
  const { tagline } = usePublicSettings();
  const hotline = getTelephoneHref(restaurant.contact.phone);
  const { showToast } = useToast();

  const [order, setOrder] = useState<Order>(initialOrder);
  const [currentStatus, setCurrentStatus] = useState<OrderStatus>(
    initialOrder.status || "pending"
  );
  const [copied, setCopied] = useState(false);
  const lastUpdated = formatDate(order.updatedAt);

  // Client-side hydration lookup & live sync for newly placed or updated orders
  useEffect(() => {
    async function resolveClientOrder() {
      if (orderNumber) {
        const found = await getOrderByNumber(orderNumber);
        if (found) {
          setOrder(found);
          setCurrentStatus(found.status);
          return;
        }
      }
      const last = getLastPlacedOrder();
      if (last && last.orderNumber.toLowerCase() === orderNumber.toLowerCase()) {
        setOrder(last);
        setCurrentStatus(last.status);
      }
    }

    resolveClientOrder();

    // Live sync polling and storage listener to reflect admin status transitions in real time
    const interval = setInterval(resolveClientOrder, 2000);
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

  // Determine stage progression
  const currentStageIndex = useMemo(() => {
    if (currentStatus === "cancelled") return -1;
    return STAGE_ORDER.indexOf(currentStatus);
  }, [currentStatus]);

  // Copy Order Number
  const handleCopyOrderNumber = async () => {
    try {
      await navigator.clipboard.writeText(order.orderNumber);
      setCopied(true);
      showToast({
        title: "تم النسخ بنجاح",
        description: `تم نسخ رقم الطلب (${order.orderNumber}) إلى الحافظة.`,
        type: "success",
      });
      setTimeout(() => setCopied(false), 2500);
    } catch {
      showToast({
        title: "تعذر النسخ",
        description: "يرجى نسخ رقم الطلب يدوياً.",
        type: "warning",
      });
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-6 pb-20">
      {/* Breadcrumb Navigation */}
      <nav
        aria-label="مسار التنقل"
        className="flex items-center gap-1.5 text-xs text-text-secondary"
      >
        <Link href="/" className="hover:text-primary transition-colors">
          الرئيسية
        </Link>
        <ChevronRight className="w-3.5 h-3.5 rotate-180 text-text-muted shrink-0" />
        <Link href="/menu" className="hover:text-primary transition-colors">
          قائمة الطعام
        </Link>
        <ChevronRight className="w-3.5 h-3.5 rotate-180 text-text-muted shrink-0" />
        <span className="text-text-primary font-bold">
          متابعة الطلب {order.orderNumber}
        </span>
      </nav>

      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs text-text-muted font-medium">
              حالة الطلب المباشرة
            </span>
            <span className="text-2xs text-text-muted">• آخر تحديث: {lastUpdated}</span>
          </div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl sm:text-3xl font-black text-text-primary font-mono tracking-wide">
              {order.orderNumber}
            </h1>
            <button
              type="button"
              onClick={handleCopyOrderNumber}
              className="inline-flex items-center gap-1 text-2xs font-bold px-2.5 py-1 rounded-lg border border-border bg-surface hover:bg-surface-secondary text-text-secondary transition-colors cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-3 h-3 text-success stroke-[2.5]" />
                  <span className="text-success">منسوخ</span>
                </>
              ) : (
                <>
                  <Copy className="w-3 h-3 text-text-muted" />
                  <span>نسخ</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Restaurant Badge */}
        <div className="flex items-center gap-3 p-2.5 rounded-2xl bg-surface-secondary border border-border self-start sm:self-auto">
          <div className="relative w-9 h-9 rounded-xl overflow-hidden bg-surface border border-border shrink-0">
            <Image
              unoptimized
              src={restaurant.branding.logoUrl || "/images/logo.png"}
              alt={restaurant.name.ar}
              fill
              sizes="36px"
              className="object-cover"
            />
          </div>
          <div className="text-right">
            <span className="font-bold text-xs text-text-primary block">
              {restaurant.name.ar}
            </span>
            <span className="text-2xs text-text-muted">
              {tagline.ar}
            </span>
          </div>
        </div>
      </div>

      {/* Main Grid: Timeline (Right/Top) vs Order Summary (Left/Sticky) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Right Column: Timeline & Live State */}
        <div className="lg:col-span-7 space-y-6">
          {/* Cancelled State Alert Banner */}
          {currentStatus === "cancelled" ? (
            <Card className="border-danger/40 bg-danger-subtle/30 overflow-hidden">
              <CardContent className="p-6 space-y-4 text-right">
                <div className="flex items-start gap-3.5">
                  <div className="w-12 h-12 rounded-2xl bg-danger text-white flex items-center justify-center shrink-0 shadow-xs">
                    <AlertTriangle className="w-6 h-6 stroke-[2]" />
                  </div>
                  <div className="space-y-1">
                    <h2 className="text-lg font-black text-danger">
                      تم إلغاء هذا الطلب
                    </h2>
                    <p className="text-xs text-text-secondary font-mono">
                      This order has been cancelled
                    </p>
                    <p className="text-xs sm:text-sm text-text-primary pt-1 leading-relaxed">
                      نأسف، تم إلغاء الطلب من قبل إدارة المطعم أو بناءً على رغبتك. إذا كان لديك أي استفسار حول استرداد المبلغ أو تفاصيل الإلغاء، يرجى التواصل مع فريق الخدمة مباشرة.
                    </p>
                  </div>
                </div>

                <div className="pt-3 border-t border-danger/20 flex flex-wrap items-center gap-3">
                  {hotline && (<a
                    href={hotline}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-danger text-white text-xs font-bold hover:bg-danger/90 transition-colors shadow-2xs"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    <span>الاتصال بالمطعم ({restaurant.contact.phone})</span>
                  </a>)}

                  <Link
                    href="/menu"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-surface border border-border text-text-primary text-xs font-bold hover:bg-surface-secondary transition-colors"
                  >
                    <span>طلب جديد من المنيو</span>
                  </Link>
                </div>
              </CardContent>
            </Card>
          ) : (
            /* Active Status Banner */
            <Card className="border-border/80 bg-surface shadow-xs overflow-hidden">
              <CardContent className="p-5 sm:p-6 space-y-3">
                <div className="flex items-center justify-between pb-3 border-b border-border/80">
                  <span className="text-xs font-bold text-text-secondary">
                    المرحلة الحالية:
                  </span>
                  <Badge variant="default" className="text-xs py-1 px-3">
                    {TIMELINE_STEPS.find((s) => s.id === currentStatus)?.title.ar}
                  </Badge>
                </div>

                <div className="flex items-center gap-3 pt-1">
                  <div className="w-12 h-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                    {React.createElement(
                      TIMELINE_STEPS.find((s) => s.id === currentStatus)?.icon ||
                        Clock,
                      { className: "w-6 h-6 stroke-[2]" }
                    )}
                  </div>
                  <div>
                    <h3 className="font-black text-base sm:text-lg text-text-primary">
                      {TIMELINE_STEPS.find((s) => s.id === currentStatus)?.title.ar}
                    </h3>
                    <p className="text-xs sm:text-sm text-text-secondary leading-relaxed">
                      {
                        TIMELINE_STEPS.find((s) => s.id === currentStatus)
                          ?.description.ar
                      }
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Vertical Order Status Timeline */}
          <Card className="border-border/80 bg-surface shadow-xs">
            <CardContent className="p-6 sm:p-7 space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-border">
                <h2 className="text-base font-black text-text-primary flex items-center gap-2">
                  <Clock className="w-4 h-4 text-primary" />
                  <span>خطوات تحضير وتسليم الطلب</span>
                </h2>
                <span className="text-xs text-text-muted font-mono">
                  Order Progression
                </span>
              </div>

              {/* Steps List */}
              <div className="relative space-y-8 pr-2">
                {/* Connecting Vertical Track Line */}
                <div
                  className="absolute right-[22px] top-4 bottom-4 w-0.5 bg-border -z-0"
                  aria-hidden="true"
                />

                {TIMELINE_STEPS.map((step, index) => {
                  const isCompleted =
                    currentStatus !== "cancelled" && index < currentStageIndex;
                  const isCurrent =
                    currentStatus !== "cancelled" && index === currentStageIndex;
                  const isUpcoming =
                    currentStatus === "cancelled" || index > currentStageIndex;

                  const StepIcon = step.icon;

                  return (
                    <div
                      key={step.id}
                      className={`relative flex items-start gap-4 transition-all ${
                        isUpcoming ? "opacity-45" : "opacity-100"
                      }`}
                    >
                      {/* Step Indicator Node */}
                      <div
                        className={`relative z-10 w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 transition-all ${
                          isCompleted
                            ? "bg-emerald-600 text-white shadow-xs"
                            : isCurrent
                            ? "bg-primary text-white shadow-sm ring-4 ring-primary/20 scale-105"
                            : "bg-surface-secondary border border-border text-text-muted"
                        }`}
                      >
                        {isCompleted ? (
                          <Check className="w-5 h-5 stroke-[2.5]" />
                        ) : (
                          <StepIcon className="w-5 h-5" />
                        )}
                      </div>

                      {/* Step Details */}
                      <div className="pt-1 space-y-1 text-right flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <h4
                            className={`text-sm sm:text-base font-black ${
                              isCurrent
                                ? "text-primary"
                                : isCompleted
                                ? "text-text-primary"
                                : "text-text-secondary"
                            }`}
                          >
                            {step.title.ar}
                          </h4>
                          {isCurrent && (
                            <span className="px-2 py-0.5 rounded-full text-2xs font-black bg-primary/10 text-primary animate-pulse">
                              المرحلة الحالية
                            </span>
                          )}
                          {isCompleted && (
                            <span className="text-2xs font-bold text-emerald-600 dark:text-emerald-400">
                              اكتملت ✓
                            </span>
                          )}
                        </div>

                        <p className="text-2xs text-text-muted font-mono">
                          {step.title.en}
                        </p>

                        <p className="text-xs text-text-secondary leading-relaxed pt-0.5">
                          {step.description.ar}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Left Column: Order Summary & Receipt Link (Sticky on Desktop) */}
        <div className="lg:col-span-5 space-y-4 lg:sticky lg:top-24">
          <Card className="border-border/80 bg-surface shadow-xs overflow-hidden">
            <CardContent className="p-5 sm:p-6 space-y-5">
              <div className="flex items-center justify-between pb-3 border-b border-border">
                <h3 className="text-sm sm:text-base font-black text-text-primary flex items-center gap-2">
                  <Receipt className="w-4 h-4 text-primary" />
                  <span>تفاصيل الطلب والفاتورة</span>
                </h3>
                <span className="text-xs text-text-muted">
                  {order.items.length} أصناف
                </span>
              </div>

              {/* Order Meta Attributes */}
              <div className="space-y-2.5 text-xs text-right">
                <div className="flex justify-between py-1 border-b border-border/60">
                  <span className="text-text-secondary">اسم العميل:</span>
                  <span className="font-bold text-text-primary">
                    {order.customerName || "عميل سفرة"}
                  </span>
                </div>

                <div className="flex justify-between py-1 border-b border-border/60">
                  <span className="text-text-secondary">نوع الخدمة:</span>
                  <span className="font-bold text-text-primary">
                    {order.type === "takeaway" ? (
                      "استلام سفري (Takeaway)"
                    ) : (
                      <>
                        داخل المطعم (Dine-in)
                        {order.tableNumber && ` - طاولة ${order.tableNumber}`}
                      </>
                    )}
                  </span>
                </div>

                <div className="flex justify-between py-1 border-b border-border/60">
                  <span className="text-text-secondary">تاريخ ووقت الطلب:</span>
                  <span className="font-medium text-text-primary flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-text-muted" />
                    <span>{formatDate(order.createdAt)}</span>
                  </span>
                </div>
              </div>

              {/* Brief Ordered Items List */}
              <div className="space-y-2 pt-1 border-t border-border/80">
                <span className="text-2xs font-bold text-text-muted block">
                  الأطباق المشمولة في الطلب:
                </span>
                <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
                  {order.items.map((cartItem, idx) => (
                    <div
                      key={cartItem.id || cartItem.itemId || idx}
                      className="flex items-start justify-between text-xs py-1.5 border-b border-border/40 last:border-b-0"
                    >
                      <div>
                        <span className="font-bold text-text-primary">
                          {cartItem.quantity} × {cartItem.item.name.ar}
                        </span>
                        {cartItem.selectedVariant && (
                          <span className="text-2xs text-text-muted block">
                            الحجم: {cartItem.selectedVariant.name}
                          </span>
                        )}
                        {cartItem.selectedModifiers &&
                          cartItem.selectedModifiers.length > 0 && (
                            <span className="text-2xs text-text-muted block">
                              الإضافات:{" "}
                              {cartItem.selectedModifiers
                                .map((m) => m.optionName)
                                .join("، ")}
                            </span>
                          )}
                        {cartItem.specialInstructions && (
                          <span className="text-2xs text-amber-600 block">
                            ملاحظة: {cartItem.specialInstructions}
                          </span>
                        )}
                      </div>
                      <span className="font-bold text-text-primary font-mono shrink-0">
                        {formatCurrency(cartItem.itemTotal)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Price Breakdown */}
              <div className="space-y-2 pt-3 border-t border-border/80 text-xs">
                <div className="flex justify-between text-text-secondary">
                  <span>المجموع الفرعي:</span>
                  <span className="font-mono font-bold text-text-primary">
                    {formatCurrency(order.subtotal)}
                  </span>
                </div>
                {order.tax > 0 && (
                  <div className="flex justify-between text-text-secondary">
                    <span>
                      {order.financialSnapshot?.taxName || "الضريبة"}
                      {order.financialSnapshot?.taxRate ? ` (${order.financialSnapshot.taxRate}%)` : ""}:
                    </span>
                    <span className="font-mono font-bold text-text-primary">
                      {formatCurrency(order.tax)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between border-t border-border pt-2 text-sm font-black">
                  <span className="text-text-primary">الإجمالي الكلي:</span>
                  <span className="text-primary font-mono text-base">
                    {formatCurrency(order.total)}
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-2 pt-2">
                <Link
                  href={`/receipt/${order.orderNumber}`}
                  className="w-full py-3 rounded-xl font-bold text-xs gap-2 bg-surface-secondary border border-border hover:bg-surface text-text-primary transition-colors inline-flex items-center justify-center shadow-2xs"
                >
                  <Receipt className="w-4 h-4 text-primary" />
                  <span>عرض الفاتورة الإلكترونية المبسطة</span>
                </Link>

                <Link
                  href="/menu"
                  className="w-full py-3 rounded-xl font-bold text-xs gap-2 bg-primary text-white hover:bg-primary-hover transition-colors inline-flex items-center justify-center shadow-sm"
                >
                  <Utensils className="w-4 h-4" />
                  <span>طلب طبق إضافي من المنيو</span>
                  <ArrowLeft className="w-3.5 h-3.5 rotate-180" />
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
