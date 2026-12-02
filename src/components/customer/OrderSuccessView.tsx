"use client";

import React, { useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  CheckCircle2,
  Copy,
  Check,
  Receipt,
  Clock,
  Utensils,
  ShoppingBag,
  ArrowLeft,
  ChevronRight,
  User,
  Calendar,
  CreditCard,
  ChefHat,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { OrderLookup } from "./OrderLookup";
import type { Order } from "@/types";
import { getOrderStatusBadge } from "@/lib/services/order-service";
import { useToast } from "@/components/ui/toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatCurrency, formatDate } from "@/lib/utils";

export function OrderSuccessView() {
  const searchParams = useSearchParams();
  const orderNumber = searchParams.get("orderNumber") ?? "";
  return (
    <OrderLookup key={orderNumber} initialOrder={null} orderNumber={orderNumber}>
      {(order) => <OrderSuccessContent order={order} />}
    </OrderLookup>
  );
}

function OrderSuccessContent({ order }: { order: Order }) {
  const { showToast } = useToast();
  const [copied, setCopied] = useState(false);
  const [isItemsExpanded, setIsItemsExpanded] = useState(false);
  const activeOrderNumber = order.orderNumber;
  const statusInfo = getOrderStatusBadge(order.status);

  // Copy order number to clipboard
  const handleCopyOrderNumber = async () => {
    try {
      await navigator.clipboard.writeText(activeOrderNumber);
      setCopied(true);
      showToast({
        title: "تم النسخ بنجاح",
        description: `تم نسخ رقم الطلب (${activeOrderNumber}) إلى الحافظة.`,
        type: "success",
      });
      setTimeout(() => setCopied(false), 2500);
    } catch {
      showToast({
        title: "تعذر النسخ",
        description: "يرجى تحديد رقم الطلب ونسخه يدوياً.",
        type: "warning",
      });
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8 sm:py-14 space-y-6">
      {/* Breadcrumb Navigation */}
      <nav
        aria-label="مسار التنقل"
        className="flex items-center justify-center gap-1.5 text-xs text-text-secondary"
      >
        <Link href="/" className="hover:text-primary transition-colors">
          الرئيسية
        </Link>
        <ChevronRight className="w-3.5 h-3.5 rotate-180 text-text-muted shrink-0" />
        <Link href="/menu" className="hover:text-primary transition-colors">
          قائمة الطعام
        </Link>
        <ChevronRight className="w-3.5 h-3.5 rotate-180 text-text-muted shrink-0" />
        <span className="text-text-primary font-bold">تأكيد الطلب</span>
      </nav>

      {/* Main Success Card */}
      <Card className="border-border/80 bg-surface shadow-xs overflow-hidden text-center">
        <CardContent className="p-6 sm:p-8 space-y-6">
          {/* Calm, Reassuring Success Icon */}
          <div className="relative w-20 h-20 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 flex items-center justify-center mx-auto shadow-2xs">
            <CheckCircle2 className="w-11 h-11 stroke-[2.2]" />
          </div>

          {/* Bilingual Success Headline */}
          <div className="space-y-1.5">
            <h1 className="text-2xl sm:text-3xl font-black text-text-primary leading-tight">
              تم استلام طلبك بنجاح!
            </h1>
            <p className="text-xs sm:text-sm font-medium text-text-muted font-mono">
              Your order has been received by our kitchen
            </p>
            <p className="text-xs sm:text-sm text-text-secondary max-w-md mx-auto pt-1 leading-relaxed">
              تقدر تتابع حالة طلبك من صفحة التتبع باستخدام الرقم الموجود هنا.
            </p>
          </div>

          {/* Order Number Box with 1-Click Copy */}
          <div className="p-4 rounded-2xl bg-surface-secondary border border-border flex flex-col sm:flex-row items-center justify-between gap-3 text-right">
            <div>
              <span className="text-2xs text-text-muted block font-medium">
                رقم الطلب المرجعي (Order Number)
              </span>
              <span className="text-2xl sm:text-3xl font-black text-primary font-mono tracking-wider">
                {activeOrderNumber}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <Badge variant={statusInfo.variant} className="text-xs py-1 px-3">
                {statusInfo.label}
              </Badge>
              <button
                type="button"
                onClick={handleCopyOrderNumber}
                aria-label="نسخ رقم الطلب"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-border bg-surface hover:bg-surface-secondary text-text-primary text-xs font-bold transition-all cursor-pointer shadow-2xs"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-success stroke-[2.5]" />
                    <span className="text-success">تم النسخ</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-text-muted" />
                    <span>نسخ الرقم</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Detailed Order Attributes Table */}
          <div className="space-y-3 pt-2 text-xs sm:text-sm text-right">
            {/* Customer Name */}
            {order?.customerName && (
              <div className="flex items-center justify-between py-2.5 border-b border-border/70">
                <span className="text-text-secondary flex items-center gap-2">
                  <User className="w-4 h-4 text-primary" />
                  <span>اسم العميل:</span>
                </span>
                <span className="font-bold text-text-primary">
                  {order.customerName}
                </span>
              </div>
            )}

            {/* Order Type & Table */}
            <div className="flex items-center justify-between py-2.5 border-b border-border/70">
              <span className="text-text-secondary flex items-center gap-2">
                {order?.type && order.type !== "dine_in" ? (
                  <ShoppingBag className="w-4 h-4 text-primary" />
                ) : (
                  <Utensils className="w-4 h-4 text-primary" />
                )}
                <span>نوع الخدمة:</span>
              </span>
              <div className="flex items-center gap-2">
                {order?.type && order.type !== "dine_in" ? (
                  <span className="font-bold text-text-primary">
                    {order.type === "delivery" ? "دليفري" : "تيك أواي / دليفري"}
                  </span>
                ) : (
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-text-primary">
                      داخل المطعم (Dine-in)
                    </span>
                    {order?.tableNumber && (
                      <Badge variant="outline" className="font-mono text-xs">
                        طاولة {order.tableNumber}
                      </Badge>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Order Time */}
            <div className="flex items-center justify-between py-2.5 border-b border-border/70">
              <span className="text-text-secondary flex items-center gap-2">
                <Calendar className="w-4 h-4 text-primary" />
                <span>وقت الطلب:</span>
              </span>
              <span className="font-medium text-text-primary">
                {order?.createdAt ? formatDate(order.createdAt) : "اليوم، مباشرة"}
              </span>
            </div>

            {/* Preparation Estimate */}
            <div className="flex items-center justify-between py-2.5 border-b border-border/70">
              <span className="text-text-secondary flex items-center gap-2">
                <ChefHat className="w-4 h-4 text-primary" />
                <span>الوقت المقدر للتحضير:</span>
              </span>
              <span className="font-bold text-success flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                <span>15 - 25 دقيقة</span>
              </span>
            </div>

            {/* Order Total */}
            {order && (
              <div className="flex items-center justify-between py-3 border-b-2 border-border">
                <span className="font-black text-text-primary text-sm sm:text-base">
                  إجمالي قيمة الطلب:
                </span>
                <span className="text-xl sm:text-2xl font-black text-primary font-mono">
                  {formatCurrency(order.total)}
                </span>
              </div>
            )}
          </div>

          {/* Collapsible Ordered Items Mini-Preview */}
          {order?.items && order.items.length > 0 && (
            <div className="rounded-2xl border border-border overflow-hidden text-right">
              <button
                type="button"
                onClick={() => setIsItemsExpanded((prev) => !prev)}
                className="w-full p-3.5 bg-surface-secondary/70 flex items-center justify-between text-xs font-bold text-text-primary hover:bg-surface-secondary transition-colors cursor-pointer"
              >
                <span>تفاصيل الأطباق المطلوبة ({order.items.length} أصناف)</span>
                {isItemsExpanded ? (
                  <ChevronUp className="w-4 h-4 text-text-muted" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-text-muted" />
                )}
              </button>

              {isItemsExpanded && (
                <div className="p-3.5 space-y-2.5 bg-surface text-xs animate-in fade-in">
                  {order.items.map((ci, idx) => (
                    <div
                      key={idx}
                      className="flex items-start justify-between gap-3 pb-2 border-b border-border/50 last:border-b-0"
                    >
                      <div>
                        <span className="font-bold text-text-primary">
                          {ci.quantity} × {ci.item.name.ar}
                        </span>
                        {ci.selectedVariant && (
                          <span className="text-2xs text-text-muted block">
                            الحجم: {ci.selectedVariant.name}
                          </span>
                        )}
                        {ci.selectedModifiers && ci.selectedModifiers.length > 0 && (
                          <span className="text-2xs text-text-muted block">
                            الإضافات: {ci.selectedModifiers.map((m) => m.optionName).join("، ")}
                          </span>
                        )}
                        {ci.specialInstructions && (
                          <span className="text-2xs text-amber-600 block">
                            ملاحظة: {ci.specialInstructions}
                          </span>
                        )}
                      </div>
                      <span className="font-mono font-bold text-text-primary">
                        {formatCurrency(ci.itemTotal)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Primary Action Buttons */}
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
            {/* Live Order Tracking Button */}
            <Button
              asChild
              size="lg"
              className="w-full sm:w-auto flex-1 py-4 rounded-xl font-bold gap-2 shadow-sm"
            >
              <Link href={`/order/${activeOrderNumber}`}>
                <Clock className="w-4 h-4" />
                <span>متابعة حالة الطلب المباشرة</span>
              </Link>
            </Button>

            {/* View Receipt Button */}
            <Button
              asChild
              variant="outline"
              size="lg"
              className="w-full sm:w-auto py-4 px-6 rounded-xl font-bold gap-2"
            >
              <Link href={`/receipt/${activeOrderNumber}`}>
                <Receipt className="w-4 h-4" />
                <span>عرض الفاتورة</span>
              </Link>
            </Button>
          </div>

          {/* Return to Menu Link */}
          <div className="pt-3 border-t border-border/60">
            <Link
              href="/menu"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:underline transition-colors"
            >
              <Utensils className="w-3.5 h-3.5" />
              <span>العودة لتصفح قائمة الطعام</span>
              <ArrowLeft className="w-3.5 h-3.5 rotate-180" />
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
