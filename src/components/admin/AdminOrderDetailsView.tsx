"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Printer,
  CheckCircle2,
  ChefHat,
  BellRing,
  XCircle,
  Armchair,
  ShoppingBag,
  Truck,
  FileText,
  Calendar,
  CreditCard,
  Copy,
  Clock,
  User,
  ShieldCheck,
  Receipt,
  UtensilsCrossed,
} from "lucide-react";
import type { Order, OrderStatus } from "@/types";
import {
  updateOrderStatus,
  canTransitionOrderStatus,
  getOrderStatusBadge,
  getOrderTimeline,
} from "@/lib/services/order-service";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Modal } from "@/components/ui/modal";
import { useToast } from "@/components/ui/toast";
import { formatCurrency, formatDate } from "@/lib/utils";

interface AdminOrderDetailsViewProps {
  initialOrder: Order;
}

const CANCEL_REASON_PRESETS = [
  "نفاد أحد المكونات أو الأصناف بالمطبخ",
  "طلب العميل إلغاء الوجبة",
  "تأخر العميل أو تعذر التواصل معه",
  "تكرار الطلب عن طريق الخطأ",
  "انتهاء ساعات استقبال طلبات المطبخ",
];

export function AdminOrderDetailsView({ initialOrder }: AdminOrderDetailsViewProps) {
  const { showToast } = useToast();
  const [order, setOrder] = useState<Order>(initialOrder);
  const [isUpdating, setIsUpdating] = useState<boolean>(false);

  // Cancellation Modal state
  const [isCancelModalOpen, setIsCancelModalOpen] = useState<boolean>(false);
  const [cancelReason, setCancelReason] = useState<string>("");
  const [isCancelling, setIsCancelling] = useState<boolean>(false);

  // Timeline events
  const timeline = getOrderTimeline(order);

  // Handle status progression
  const handleTransition = async (nextStatus: OrderStatus) => {
    const check = canTransitionOrderStatus(order.status, nextStatus);
    if (!check.allowed) {
      showToast({
        title: "إجراء غير متاح",
        description: check.reason,
        type: "error",
      });
      return;
    }

    setIsUpdating(true);
    try {
      const updated = await updateOrderStatus(order.id, nextStatus);
      setOrder(updated);

      const badge = getOrderStatusBadge(nextStatus);
      showToast({
        title: `تم تحديث الطلب (${order.orderNumber})`,
        description: `انتقل الطلب إلى مرحلة: "${badge.label}".`,
        type: "success",
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "حدث خطأ أثناء تحديث حالة الطلب.";
      showToast({
        title: "فشل تحديث الحالة",
        description: msg,
        type: "error",
      });
    } finally {
      setIsUpdating(false);
    }
  };

  // Confirm cancellation
  const handleConfirmCancel = async () => {
    setIsCancelling(true);
    try {
      const reason = cancelReason.trim() || "تم الإلغاء بواسطة مشرف النظام";
      const updated = await updateOrderStatus(order.id, "cancelled", reason);
      setOrder(updated);

      showToast({
        title: `تم إلغاء الطلب (${order.orderNumber})`,
        description: "تم توثيق إلغاء الطلب في السجل وحفظ السبب بنجاح.",
        type: "info",
      });

      setIsCancelModalOpen(false);
      setCancelReason("");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "تعذر إلغاء الطلب.";
      showToast({
        title: "فشل الإلغاء",
        description: msg,
        type: "error",
      });
    } finally {
      setIsCancelling(false);
    }
  };

  // Copy order number
  const handleCopyOrderNumber = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(order.orderNumber);
      showToast({
        title: "تم النسخ",
        description: `تم نسخ رقم الطلب ${order.orderNumber} للحافظة.`,
        type: "success",
      });
    }
  };

  // Print Receipt
  const handlePrint = () => {
    window.open(`/receipt/${order.orderNumber}`, "_blank", "noopener,noreferrer");
  };

  const statusBadge = getOrderStatusBadge(order.status);

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-16">
      {/* Top Breadcrumb & Return Link */}
      <div className="flex items-center justify-between">
        <Link
          href="/admin/orders"
          className="inline-flex items-center gap-1.5 text-xs text-text-muted hover:text-text-primary transition-colors font-bold"
        >
          <ArrowRight className="w-3.5 h-3.5" />
          <span>العودة لجميع طلبات المطعم</span>
        </Link>

        <span className="text-2xs text-text-muted font-mono">
          معرف السجل: {order.id}
        </span>
      </div>

      {/* Hero Header Card */}
      <Card className="border-border/80 bg-surface shadow-xs p-5 sm:p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-2xl sm:text-3xl font-black text-text-primary font-mono tracking-tight flex items-center gap-2">
                <span>{order.orderNumber}</span>
                <button
                  type="button"
                  onClick={handleCopyOrderNumber}
                  className="p-1 rounded-lg text-text-muted hover:text-primary hover:bg-surface-secondary transition-colors cursor-pointer"
                  title="نسخ رقم الطلب"
                >
                  <Copy className="w-4 h-4" />
                </button>
              </h1>
              <Badge variant={statusBadge.variant} className="text-xs py-1 px-3">
                {statusBadge.label}
              </Badge>
            </div>

            <div className="flex flex-wrap items-center gap-3 text-xs text-text-muted">
              <span className="flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-primary" />
                <span>أنشئ في: {formatDate(order.createdAt)}</span>
              </span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-primary" />
                <span>آخر تحديث: {formatDate(order.updatedAt)}</span>
              </span>
            </div>
          </div>

          {/* Action Buttons Toolbar */}
          <div className="flex flex-wrap items-center gap-2.5">
            {/* Primary Advancement Action based on State */}
            {order.status === "pending" && (
              <Button
                type="button"
                variant="primary"
                onClick={() => handleTransition("confirmed")}
                isLoading={isUpdating}
                className="font-bold gap-1.5 rounded-xl px-4 shadow-2xs"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>قبول الطلب للمطبخ</span>
              </Button>
            )}

            {order.status === "confirmed" && (
              <Button
                type="button"
                variant="primary"
                onClick={() => handleTransition("preparing")}
                isLoading={isUpdating}
                className="font-bold gap-1.5 rounded-xl px-4 bg-amber-600 hover:bg-amber-700 shadow-2xs"
              >
                <ChefHat className="w-4 h-4" />
                <span>بدء التحضير بالمطبخ</span>
              </Button>
            )}

            {order.status === "preparing" && (
              <Button
                type="button"
                variant="primary"
                onClick={() => handleTransition("ready")}
                isLoading={isUpdating}
                className="font-bold gap-1.5 rounded-xl px-4 bg-emerald-600 hover:bg-emerald-700 shadow-2xs"
              >
                <BellRing className="w-4 h-4" />
                <span>تحديد كجاهز للتسليم</span>
              </Button>
            )}

            {order.status === "ready" && (
              <Button
                type="button"
                variant="primary"
                onClick={() => handleTransition("delivered")}
                isLoading={isUpdating}
                className="font-bold gap-1.5 rounded-xl px-4 bg-emerald-600 hover:bg-emerald-700 shadow-2xs"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>تسليم الطلب للعميل</span>
              </Button>
            )}

            {/* Print Receipt Action */}
            <Button
              type="button"
              variant="outline"
              onClick={handlePrint}
              className="font-bold gap-1.5 rounded-xl px-3.5"
            >
              <Printer className="w-3.5 h-3.5 text-primary" />
              <span>طباعة الفاتورة</span>
            </Button>

            {/* Cancel Action (Only active if not already delivered or cancelled) */}
            {order.status !== "delivered" && order.status !== "cancelled" && (
              <Button
                type="button"
                variant="ghost"
                onClick={() => {
                  setCancelReason("");
                  setIsCancelModalOpen(true);
                }}
                className="font-bold gap-1.5 rounded-xl px-3 text-danger hover:bg-danger-subtle/40"
              >
                <XCircle className="w-3.5 h-3.5" />
                <span>{order.status === "pending" ? "رفض الطلب" : "إلغاء الطلب"}</span>
              </Button>
            )}
          </div>
        </div>
      </Card>

      {/* Main Grid: Customer, Financials & Items */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column (8 cols): Order Items & Notes */}
        <div className="lg:col-span-8 space-y-6">
          {/* Order Items Table Card */}
          <Card className="border-border/80 bg-surface shadow-xs overflow-hidden">
            <CardHeader className="p-5 border-b border-border flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-base font-black text-text-primary">
                  قائمة وجبات وأصناف الطلب
                </CardTitle>
                <p className="text-xs text-text-muted mt-0.5">
                  تفاصيل الخيارات والأحجام والإضافات المطلوبة بدقة
                </p>
              </div>
              <Badge variant="outline" className="font-mono text-2xs">
                {order.items.length} أصناف
              </Badge>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y divide-border/60">
                {order.items.map((cartItem, idx) => (
                  <div
                    key={idx}
                    className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4 hover:bg-surface-secondary/30 transition-colors"
                  >
                    <div className="flex items-start gap-3.5 min-w-0">
                      {/* Product Thumbnail */}
                      <div className="relative w-14 h-14 rounded-2xl overflow-hidden bg-surface-secondary border border-border shrink-0">
                        {cartItem.item.imageUrl ? (
                          <Image
                            src={cartItem.item.imageUrl}
                            alt={cartItem.item.name.ar}
                            fill
                            sizes="56px"
                            className="object-cover"
                          />
                        ) : (
                          <UtensilsCrossed className="w-6 h-6 text-text-muted m-auto" />
                        )}
                      </div>

                      {/* Item Details */}
                      <div className="space-y-1.5 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="w-6 h-6 rounded-lg bg-primary/10 text-primary font-mono font-bold text-xs flex items-center justify-center shrink-0">
                            {cartItem.quantity}×
                          </span>
                          <h4 className="font-bold text-sm text-text-primary truncate">
                            {cartItem.item.name.ar}
                          </h4>
                        </div>
                        <span className="text-2xs text-text-muted block font-medium">
                          {cartItem.item.name.en}
                        </span>

                        {/* Selected Variant / Size */}
                        {cartItem.selectedVariant && (
                          <div className="text-2xs text-text-secondary bg-surface-secondary/80 px-2 py-0.5 rounded-md inline-block">
                            الحجم المختار:{" "}
                            <span className="font-bold text-text-primary">
                              {cartItem.selectedVariant.name}
                            </span>{" "}
                            ({formatCurrency(cartItem.selectedVariant.price)})
                          </div>
                        )}

                        {/* Selected Modifiers */}
                        {cartItem.selectedModifiers.length > 0 && (
                          <div className="text-2xs text-text-muted space-y-0.5 pt-0.5">
                            <span className="font-bold text-text-secondary">الإضافات والخيارات:</span>
                            <ul className="list-disc list-inside space-y-0.5 pr-1">
                              {cartItem.selectedModifiers.map((mod, mIdx) => (
                                <li key={mIdx}>
                                  {mod.modifierName}: {mod.optionName}{" "}
                                  {mod.price > 0 && (
                                    <span className="font-mono text-primary">
                                      (+{formatCurrency(mod.price)})
                                    </span>
                                  )}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {/* Special Instructions */}
                        {cartItem.specialInstructions && (
                          <div className="text-2xs text-amber-700 dark:text-amber-400 bg-amber-500/10 p-2 rounded-lg font-medium border border-amber-500/20">
                            ملاحظة العميل على الصنف: {cartItem.specialInstructions}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Price & Subtotal */}
                    <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-start gap-1 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-border/50">
                      <span className="text-2xs text-text-muted">
                        {cartItem.quantity} × {formatCurrency(cartItem.item.price)}
                      </span>
                      <span className="font-mono font-black text-sm text-text-primary">
                        {formatCurrency(cartItem.itemTotal)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Customer General Notes */}
          {order.notes && (
            <Card className="border-border/80 bg-amber-500/5 border-amber-500/20">
              <CardContent className="p-4 sm:p-5 flex items-start gap-3">
                <FileText className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <h4 className="text-xs font-bold text-amber-800 dark:text-amber-400">
                    ملاحظات عامة مسجلة مع الطلب
                  </h4>
                  <p className="text-xs text-text-primary leading-relaxed">
                    {order.notes}
                  </p>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Cancellation Notice if Cancelled */}
          {order.status === "cancelled" && (
            <Card className="border-danger/30 bg-danger-subtle/30">
              <CardContent className="p-4 sm:p-5 flex items-start gap-3">
                <XCircle className="w-5 h-5 text-danger shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <h4 className="text-xs font-bold text-danger">
                    تم إلغاء هذا الطلب
                  </h4>
                  <p className="text-xs text-text-primary leading-relaxed">
                    سبب الإلغاء: {order.cancelReason || order.notes || "غير محدد"}
                  </p>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Order Timeline (Audit History Trail) */}
          <Card className="border-border/80 bg-surface shadow-xs">
            <CardHeader className="p-5 border-b border-border">
              <CardTitle className="text-base font-black text-text-primary flex items-center gap-2">
                <Clock className="w-4 h-4 text-primary" />
                <span>سجل تتبع ومراحل الطلب (Order Timeline)</span>
              </CardTitle>
              <p className="text-xs text-text-muted mt-0.5">
                سجل تاريخي دقيق لجميع التغييرات التي طرأت على الطلب مع الوقت والمسؤول
              </p>
            </CardHeader>
            <CardContent className="p-5 sm:p-6">
              <div className="relative pr-6 space-y-6 before:content-[''] before:absolute before:top-2 before:bottom-2 before:right-2.5 before:w-0.5 before:bg-border">
                {timeline.map((evt, idx) => {
                  const isLast = idx === timeline.length - 1;
                  const isCancel = evt.status === "cancelled";

                  return (
                    <div key={idx} className="relative group">
                      {/* Timeline Node Dot */}
                      <span
                        className={`absolute -right-6 top-1 w-5 h-5 rounded-full border-2 border-surface flex items-center justify-center text-white text-2xs ${
                          isCancel
                            ? "bg-danger"
                            : isLast
                            ? "bg-primary ring-4 ring-primary/20"
                            : "bg-emerald-500"
                        }`}
                      >
                        {isCancel ? (
                          <XCircle className="w-3 h-3" />
                        ) : (
                          <CheckCircle2 className="w-3 h-3" />
                        )}
                      </span>

                      {/* Event Details */}
                      <div className="space-y-1 bg-surface-secondary/40 p-3.5 rounded-xl border border-border/60">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-bold text-xs text-text-primary">
                            {evt.title}
                          </span>
                          <span className="font-mono text-2xs text-text-muted">
                            {formatDate(evt.timestamp)}
                          </span>
                        </div>

                        {evt.description && (
                          <p className="text-2xs text-text-secondary leading-relaxed">
                            {evt.description}
                          </p>
                        )}

                        {evt.performedBy && (
                          <span className="text-2xs text-text-muted font-medium block pt-1">
                            بواسطة: {evt.performedBy}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column (4 cols): Customer Info & Financial Breakdown */}
        <div className="lg:col-span-4 space-y-6">
          {/* Customer Card */}
          <Card className="border-border/80 bg-surface shadow-xs">
            <CardHeader className="p-5 border-b border-border">
              <CardTitle className="text-sm font-bold text-text-primary flex items-center gap-2">
                <User className="w-4 h-4 text-primary" />
                <span>بيانات العميل ونوع الخدمة</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-5 space-y-4 text-xs">
              <div>
                <span className="text-2xs text-text-muted block">اسم العميل:</span>
                <span className="font-bold text-sm text-text-primary block mt-0.5">
                  {order.customerName || "عميل سفرة"}
                </span>
              </div>

              <div>
                <span className="text-2xs text-text-muted block">رقم الهاتف:</span>
                {order.customerPhone ? (
                  <div className="flex items-center gap-2 mt-0.5">
                    <a
                      href={`tel:${order.customerPhone}`}
                      className="font-mono font-bold text-primary hover:underline text-xs"
                      dir="ltr"
                    >
                      {order.customerPhone}
                    </a>
                    <a
                      href={`https://wa.me/${order.customerPhone.replace(/[^0-9]/g, "")}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-1 rounded-md bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 hover:bg-emerald-100 text-2xs font-bold"
                      title="مراسلة عبر واتساب"
                    >
                      واتساب
                    </a>
                  </div>
                ) : (
                  <span className="text-text-muted font-medium">غير مسجل</span>
                )}
              </div>

              <div className="pt-2 border-t border-border/60">
                <span className="text-2xs text-text-muted block">نوع الاستلام:</span>
                <div className="flex items-center gap-2 mt-1">
                  {order.type === "dine_in" ? (
                    <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 font-bold text-xs">
                      <Armchair className="w-3.5 h-3.5" />
                      <span>تناول بالصالة</span>
                    </div>
                  ) : order.type === "takeaway" ? (
                    <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 font-bold text-xs">
                      <ShoppingBag className="w-3.5 h-3.5" />
                      <span>استلام سفري من المطعم</span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 font-bold text-xs">
                      <Truck className="w-3.5 h-3.5" />
                      <span>توصيل منزلي</span>
                    </div>
                  )}
                </div>
              </div>

              {order.type === "dine_in" && (
                <div>
                  <span className="text-2xs text-text-muted block">رقم الطاولة:</span>
                  <div className="mt-1 flex items-center gap-2">
                    <span className="px-2.5 py-1 rounded-lg bg-surface-secondary font-mono font-black text-text-primary text-xs border border-border">
                      طاولة {order.tableNumber || "T-01"}
                    </span>
                    <span className="text-2xs text-text-muted">قسم الصالة الرئيسي</span>
                  </div>
                </div>
              )}

              {order.deliveryAddress && (
                <div>
                  <span className="text-2xs text-text-muted block">عنوان التوصيل:</span>
                  <p className="text-xs text-text-primary font-medium mt-0.5">
                    {order.deliveryAddress}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Financial Breakdown Card */}
          <Card className="border-border/80 bg-surface shadow-xs">
            <CardHeader className="p-5 border-b border-border">
              <CardTitle className="text-sm font-bold text-text-primary flex items-center gap-2">
                <Receipt className="w-4 h-4 text-primary" />
                <span>البيانات المالية والفاتورة</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-5 space-y-3 text-xs">
              <div className="flex items-center justify-between text-text-secondary">
                <span>المجموع الفرعي (Subtotal):</span>
                <span className="font-mono font-bold text-text-primary">
                  {formatCurrency(order.subtotal)}
                </span>
              </div>

              {order.discount !== undefined && order.discount > 0 && (
                <div className="flex items-center justify-between text-emerald-600 font-bold">
                  <span>الخصم المطبق (Discount):</span>
                  <span className="font-mono">-{formatCurrency(order.discount)}</span>
                </div>
              )}

              {order.serviceFee !== undefined && order.serviceFee > 0 && (
                <div className="flex items-center justify-between text-text-secondary">
                  <span>رسوم الخدمة (Service Fee):</span>
                  <span className="font-mono">{formatCurrency(order.serviceFee)}</span>
                </div>
              )}

              {order.tax > 0 && (
                <div className="flex items-center justify-between text-text-secondary">
                  <span>
                    {order.financialSnapshot?.taxName || "ضريبة القيمة المضافة"}
                    {order.financialSnapshot?.taxRate ? ` (${order.financialSnapshot.taxRate}%)` : ""}:
                  </span>
                  <span className="font-mono font-bold text-text-primary">
                    {formatCurrency(order.tax)}
                  </span>
                </div>
              )}

              <div className="pt-3 border-t border-border flex items-center justify-between text-text-primary">
                <span className="font-black text-sm">المجموع النهائي (Total):</span>
                <span className="font-mono font-black text-lg text-primary">
                  {formatCurrency(order.total)}
                </span>
              </div>

              {/* Strict Audit Notice */}
              <div className="pt-3 border-t border-border/50 flex items-start gap-2 text-2xs text-text-muted leading-relaxed">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <p>
                  السجل المالي مجمد ومثبت وفق أسعار لحظة اعتماد الطلب لمنع أي تلاعب تاريخي.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Rejection / Cancellation Modal with Presets */}
      <Modal
        isOpen={isCancelModalOpen}
        onClose={() => setIsCancelModalOpen(false)}
        title={order.status === "pending" ? "رفض الطلب" : "إلغاء الطلب"}
        size="md"
        footer={
          <div className="flex items-center justify-end gap-2 w-full">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsCancelModalOpen(false)}
              disabled={isCancelling}
            >
              تراجع
            </Button>
            <Button
              type="button"
              variant="danger"
              size="sm"
              isLoading={isCancelling}
              onClick={handleConfirmCancel}
              className="font-bold"
            >
              {order.status === "pending" ? "تأكيد رفض الطلب" : "تأكيد إلغاء الطلب"}
            </Button>
          </div>
        }
      >
        <div className="space-y-4 text-xs text-right">
          <p className="text-text-secondary leading-relaxed">
            يرجى تحديد أو كتابة سبب إلغاء الطلب ({order.orderNumber}). سيتم توثيق هذا السبب في السجل الزمني للطلب وإشعار الأطراف المعنية.
          </p>

          {/* Quick Reason Presets */}
          <div className="space-y-1.5">
            <span className="font-bold text-2xs text-text-muted">أسباب شائعة للاختيار السريع:</span>
            <div className="flex flex-wrap gap-1.5">
              {CANCEL_REASON_PRESETS.map((preset, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setCancelReason(preset)}
                  className={`px-2.5 py-1 rounded-lg text-2xs font-medium border transition-colors cursor-pointer ${
                    cancelReason === preset
                      ? "bg-danger text-white border-danger"
                      : "bg-surface-secondary text-text-secondary border-border hover:bg-surface"
                  }`}
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>

          {/* Custom Reason Textarea */}
          <div className="space-y-1">
            <label htmlFor="cancelReasonInput" className="font-bold text-2xs text-text-primary block">
              أو اكتب سبباً مخصصاً:
            </label>
            <textarea
              id="cancelReasonInput"
              rows={3}
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              placeholder="اكتب توضيحاً تفصيلياً لسبب الرفض أو الإلغاء..."
              className="w-full p-2.5 text-xs rounded-xl bg-surface-secondary border border-border focus:border-danger text-text-primary outline-hidden"
            />
          </div>
        </div>
      </Modal>
    </div>
  );
}
