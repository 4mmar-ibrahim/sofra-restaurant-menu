"use client";

import React, { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import {
  Utensils,
  ShoppingBag,
  User,
  Phone,
  QrCode,
  FileText,
  Receipt,
  ShieldCheck,
  AlertCircle,
  Tag,
  Percent,
  ChevronRight,
  ArrowRight,
  Clock,
  CheckCircle2,
  RotateCcw,
} from "lucide-react";
import type { OrderType } from "@/types";
import { useCart } from "@/lib/context/cart-context";
import { useToast } from "@/components/ui/toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { initialRestaurant } from "@/data/defaults/restaurant";
import { initialSettings } from "@/data/defaults/settings";
import { initialTables } from "@/data/defaults/tables";
import { getGeneralSettings } from "@/lib/services/settings-service";
import type { SystemGeneralSettings } from "@/types/restaurant";
import { createMockOrder } from "@/lib/services/order-service";
import { recordPromotionUsage } from "@/lib/services/discount-engine";
import { formatCurrency } from "@/lib/utils";
import { useTranslation } from "@/lib/i18n";

const SAVED_PROFILE_STORAGE_KEY = "sofra_customer_profile";

interface SavedCustomerProfile {
  name: string;
  phone: string;
  savedAt: string;
}

export function CheckoutView() {
  const router = useRouter();
  const searchParams = useSearchParams();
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
    applyCoupon,
    removeCoupon,
    clearCart,
  } = useCart();
  const { showToast } = useToast();

  // Dynamic Settings from settings-service
  const [generalSettings, setGeneralSettings] = useState<SystemGeneralSettings>(initialSettings.general);

  useEffect(() => {
    let isMounted = true;
    getGeneralSettings().then((res) => {
      if (isMounted) setGeneralSettings(res);
    });
    return () => {
      isMounted = false;
    };
  }, []);

  const isTemporarilyClosed = Boolean(generalSettings.operatingHours?.isTemporarilyClosed);
  const isAcceptingOrders = generalSettings.orderingSettings?.isAcceptingOrders ?? true;
  const isRestaurantOpen =
    Boolean(generalSettings.operatingHours?.isOpen) && !isTemporarilyClosed && isAcceptingOrders;
  const minOrderValue = generalSettings.orderingSettings?.minOrderValue ?? 0;
  const isPhoneRequired = generalSettings.requireCustomerPhone ?? true;
  const isTableOrderingEnabled = generalSettings.enableTableOrdering ?? true;

  // Auto-detect table from URL query (?table=T-04 or ?table=4)
  const tableParam = searchParams.get("table");
  const initialTable = tableParam
    ? tableParam.toUpperCase().startsWith("T-")
      ? tableParam.toUpperCase()
      : `T-${tableParam.padStart(2, "0")}`
    : "";
  const initialIsQr = Boolean(tableParam);

  // Form State
  const [orderType, setOrderType] = useState<OrderType>("dine_in");
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [tableNumber, setTableNumber] = useState(initialTable);
  const [isQrDetected] = useState(initialIsQr);
  const [orderNotes, setOrderNotes] = useState("");

  // Saved Profile Indicator State
  const [hasSavedProfile, setHasSavedProfile] = useState(false);

  // Auto-fill after hydration without delaying form interaction.
  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        const raw = localStorage.getItem(SAVED_PROFILE_STORAGE_KEY);
        if (raw) {
          const parsed: SavedCustomerProfile = JSON.parse(raw);
          if (parsed.name) {
            setCustomerName(parsed.name);
            setHasSavedProfile(true);
          }
          if (parsed.phone) {
            setCustomerPhone(parsed.phone);
            setHasSavedProfile(true);
          }
        }
      } catch {
        // Storage read error ignored
      }
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  // Clear Saved Profile Action
  const handleClearSavedProfile = () => {
    setCustomerName("");
    setCustomerPhone("");
    setHasSavedProfile(false);
    try {
      localStorage.removeItem(SAVED_PROFILE_STORAGE_KEY);
    } catch {
      // Storage write error ignored
    }
    showToast({
      title: locale === "en" ? "Data Cleared" : "تم مسح البيانات المحفوظة",
      description:
        locale === "en"
          ? "Your saved details have been cleared from this device."
          : "تم مسح الاسم ورقم الهاتف المحفوظين من هذا المتصفح بنجاح.",
      type: "info",
    });
  };

  // Coupon State
  const [couponInput, setCouponInput] = useState("");
  const [couponLoading, setCouponLoading] = useState(false);

  // Submission State
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Handle Apply Coupon
  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponInput.trim()) {
      showToast({
        title: locale === "en" ? "Notice" : "تنبيه",
        description: locale === "en" ? "Please enter a coupon code first." : "يرجى كتابة رمز الكوبون أولاً.",
        type: "warning",
      });
      return;
    }

    setCouponLoading(true);
    setTimeout(() => {
      const result = applyCoupon(couponInput);
      setCouponLoading(false);
      if (result.success) {
        showToast({
          title: locale === "en" ? "Discount Applied!" : "تم تفعيل الخصم!",
          description: result.message,
          type: "success",
        });
        setCouponInput("");
      } else {
        showToast({
          title: locale === "en" ? "Invalid Coupon" : "تعذر تطبيق الكوبون",
          description: result.message,
          type: "error",
        });
      }
    }, 200);
  };

  // Form Validation (Clean messages, no 'إجباري' badges in UI)
  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!customerName.trim()) {
      newErrors.customerName = locale === "en" ? "Please enter your name" : "يرجى كتابة الاسم الكريم";
    } else if (customerName.trim().length < 2) {
      newErrors.customerName =
        locale === "en" ? "Please enter a valid name" : "يرجى كتابة اسم صحيح مكون من حرفين على الأقل";
    }

    if (isPhoneRequired) {
      const cleanPhone = customerPhone.trim().replace(/[\s\-\(\)]/g, "");
      // Egyptian mobile: either 11 digits (010, 011, 012, 015 + 8 digits) or +201[0125]\d{8} / 00201[0125]\d{8}
      const isEgyptianPhone = /^(?:(?:\+?20|0020)?0?1[0125]\d{8})$/.test(cleanPhone);
      // Reject dummy / all-repeated numbers like 01111111111, 01000000000, 01222222222
      const isDummyRepeated = /^(\+?20|0020)?0?1([0125])\2{8}$/.test(cleanPhone);

      if (!customerPhone.trim()) {
        newErrors.customerPhone =
          locale === "en" ? "Please enter your phone number" : "يرجى إدخال رقم الهاتف للتواصل وتأكيد الطلب";
      } else if (!isEgyptianPhone || isDummyRepeated) {
        newErrors.customerPhone =
          locale === "en"
            ? "Please enter a valid 11-digit Egyptian mobile number (e.g. 01012345678)"
            : "يرجى إدخال رقم هاتف محمول مصري صحيح مكون من 11 رقماً (مثال: 01012345678)";
      }
    }

    if (orderType === "dine_in" && isTableOrderingEnabled) {
      if (!tableNumber.trim()) {
        newErrors.tableNumber = locale === "en" ? "Please select your table number" : "يرجى تحديد رقم الطاولة لتقديم الطلب إليك";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle Checkout Submission
  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();

    // Guard: Empty Cart
    if (items.length === 0) {
      showToast({
        title: locale === "en" ? "Empty Cart" : "السلة فارغة",
        description: locale === "en" ? "There are no items in your cart to place." : "لا توجد أي أصناف في سلتك لإتمام الطلب.",
        type: "error",
      });
      return;
    }

    // Guard: Restaurant Closed or Not Accepting Orders
    if (!isRestaurantOpen) {
      showToast({
        title: locale === "en" ? "Ordering Unavailable" : "المطعم لا يستقبل طلبات حالياً",
        description:
          generalSettings.operatingHours?.temporaryClosureReason ||
          (locale === "en"
            ? "We apologize, the restaurant is temporarily not taking orders."
            : "عذراً، المطعم متوقف عن استقبال الطلبات في الوقت الراهن."),
        type: "error",
      });
      return;
    }

    // Guard: Minimum Order Value
    if (minOrderValue > 0 && subtotal < minOrderValue) {
      showToast({
        title: locale === "en" ? "Minimum Order Value Not Met" : "الحد الأدنى للطلب غير مكتمل",
        description:
          locale === "en"
            ? `Minimum order value is ${minOrderValue} EGP. Your subtotal: ${subtotal} EGP.`
            : `الحد الأدنى للطلب هو ${minOrderValue} ج.م. سلتك الحالية: ${subtotal} ج.م.`,
        type: "error",
      });
      return;
    }

    // Guard: Validation
    if (!validateForm()) {
      showToast({
        title: locale === "en" ? "Information Incomplete" : "بيانات غير مكتملة",
        description:
          locale === "en"
            ? "Please complete the required details highlighted below."
            : "يرجى استكمال البيانات المطلوبة الموضحة باللون الأحمر.",
        type: "warning",
      });
      return;
    }

    setIsSubmitting(true);

    try {
      // Auto-save Customer Profile Locally on this device
      try {
        localStorage.setItem(
          SAVED_PROFILE_STORAGE_KEY,
          JSON.stringify({
            name: customerName.trim(),
            phone: customerPhone.trim(),
            savedAt: new Date().toISOString(),
          })
        );
      } catch {
        // Storage write error ignored
      }

      const newOrder = await createMockOrder({
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim() || undefined,
        type: orderType,
        tableNumber: orderType === "dine_in" ? tableNumber : undefined,
        notes: orderNotes.trim() || undefined,
        items,
        subtotal,
        discount,
        serviceFee,
        tax,
        total,
      });

      // Record coupon usage if applied
      if (appliedCoupon?.code) {
        recordPromotionUsage(appliedCoupon.code);
      }

      // Clear the cart
      clearCart();

      showToast({
        title: locale === "en" ? "Order Placed Successfully!" : "تم استلام طلبك بنجاح!",
        description: locale === "en" ? `Your order number is: ${newOrder.orderNumber}` : `رقم طلبك هو: ${newOrder.orderNumber}`,
        type: "success",
      });

      // Redirect to Order Success Page
      router.push(`/order/success?orderNumber=${newOrder.orderNumber}`);
    } catch {
      showToast({
        title: locale === "en" ? "Could not place your order" : "تعذّر إرسال الطلب",
        description: locale === "en" ? "Your cart is saved. Please try again." : "الأصناف لسه في السلة. جرّب إرسال الطلب مرة تانية.",
        type: "error",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // ----------------------------------------------------
  // EMPTY CART GUARD VIEW
  // ----------------------------------------------------
  if (items.length === 0) {
    return (
      <div className="max-w-xl mx-auto py-16 px-4 text-center space-y-5">
        <div className="w-20 h-20 mx-auto rounded-3xl bg-surface-secondary border border-border flex items-center justify-center">
          <ShoppingBag className="w-10 h-10 text-text-muted" />
        </div>
        <h1 className="text-2xl font-black text-text-primary">
          {locale === "en" ? "Your cart is empty" : "لا توجد أصناف في السلة لإتمام الطلب"}
        </h1>
        <p className="text-sm text-text-secondary leading-relaxed">
          {locale === "en"
            ? "Please add delicious dishes to your shopping cart first before proceeding to checkout."
            : "يرجى إضافة الأطباق التي ترغب بها أولاً إلى سلة التسوق ثم الانتقال إلى إتمام الطلب."}
        </p>
        <div className="pt-2">
          <Button asChild size="lg" className="rounded-xl px-8 font-bold">
            <Link href="/menu">
              <span>{t.browseMenu}</span>
              {locale === "ar" ? (
                <ArrowRight className="w-4 h-4 rotate-180" />
              ) : (
                <ChevronRight className="w-4 h-4" />
              )}
            </Link>
          </Button>
        </div>
      </div>
    );
  }

  // ----------------------------------------------------
  // MAIN CHECKOUT VIEW (Single Step, Unified, Payment Eliminated)
  // ----------------------------------------------------
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      {/* Breadcrumb Navigation */}
      <nav
        aria-label="مسار التنقل"
        className="flex items-center gap-1.5 text-xs text-text-secondary"
      >
        <Link href="/" className="hover:text-primary transition-colors">
          {locale === "en" ? "Home" : "الرئيسية"}
        </Link>
        <ChevronRight className={`w-3.5 h-3.5 ${locale === "ar" ? "rotate-180" : ""} text-text-muted shrink-0`} />
        <Link href="/cart" className="hover:text-primary transition-colors">
          {t.cartTitle}
        </Link>
        <ChevronRight className={`w-3.5 h-3.5 ${locale === "ar" ? "rotate-180" : ""} text-text-muted shrink-0`} />
        <span className="text-text-primary font-bold">{t.checkoutTitle}</span>
      </nav>

      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-border">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-text-primary">
            {t.checkoutTitle}
          </h1>
          <p className="text-xs sm:text-sm text-text-secondary mt-1">
            {locale === "en"
              ? "Review your order details and specify your dining preference to submit directly to the kitchen."
              : "راجع تفاصيل طلبك وحدد نوع الاستلام لتأكيد إرسال الطلب مباشرة إلى طهاة المطبخ"}
          </p>
        </div>

        {/* Restaurant Status Notice */}
        {!isRestaurantOpen && (
          <div className="p-3 rounded-xl bg-danger-subtle border border-danger/30 flex items-center gap-2 text-danger text-xs font-bold">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>
              {locale === "en"
                ? "The restaurant is currently closed and not accepting instant orders"
                : "المطعم مغلق حالياً ولا يستقبل طلبات فورية"}
            </span>
          </div>
        )}
      </div>

      <form onSubmit={handleSubmitOrder}>
        {/* Main 2-Column Responsive Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Main Column: Order Type & Customer Details */}
          <div className="lg:col-span-7 space-y-6">
            {/* 1. Order Type Selection (Dine In vs Takeaway) */}
            <Card className="border-border/80 bg-surface shadow-xs">
              <CardContent className="p-5 sm:p-6 space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-border/80">
                  <h2 className="text-sm sm:text-base font-black text-text-primary flex items-center gap-2">
                    <span className="w-6 h-6 rounded-lg bg-primary/10 text-primary flex items-center justify-center text-xs font-black">
                      1
                    </span>
                    <span>{locale === "en" ? "Dining Option" : "نوع الطلب"}</span>
                  </h2>
                  <span className="text-xs text-text-muted">
                    {locale === "en" ? "Select how you would like to enjoy your meal" : "اختر طريقة استلام طلبك"}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {/* Dine-In Option */}
                  <button
                    type="button"
                    onClick={() => setOrderType("dine_in")}
                    className={`p-4 rounded-2xl border text-start transition-all cursor-pointer ${
                      orderType === "dine_in"
                        ? "border-primary bg-primary/5 ring-2 ring-primary/20 shadow-xs"
                        : "border-border bg-surface hover:bg-surface-secondary"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                          orderType === "dine_in"
                            ? "bg-primary text-white"
                            : "bg-surface-secondary text-text-muted"
                        }`}
                      >
                        <Utensils className="w-5 h-5" />
                      </div>
                      <div>
                        <span className="font-bold text-sm text-text-primary block">
                          {locale === "en" ? "Dine In" : "صالة (داخل المطعم)"}
                        </span>
                        <span className="text-2xs text-text-secondary">
                          {locale === "en" ? "Served hot at your table in the hall" : "تناول الطعام ساخناً داخل صالة المطعم"}
                        </span>
                      </div>
                    </div>
                  </button>

                  {/* Takeaway Option */}
                  <button
                    type="button"
                    onClick={() => setOrderType("takeaway")}
                    className={`p-4 rounded-2xl border text-start transition-all cursor-pointer ${
                      orderType === "takeaway"
                        ? "border-primary bg-primary/5 ring-2 ring-primary/20 shadow-xs"
                        : "border-border bg-surface hover:bg-surface-secondary"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                          orderType === "takeaway"
                            ? "bg-primary text-white"
                            : "bg-surface-secondary text-text-muted"
                        }`}
                      >
                        <ShoppingBag className="w-5 h-5" />
                      </div>
                      <div>
                        <span className="font-bold text-sm text-text-primary block">
                          {locale === "en" ? "Takeaway" : "تيك أواي (استلام)"}
                        </span>
                        <span className="text-2xs text-text-secondary">
                          {locale === "en" ? "Packaged securely for pickup from counter" : "الاستلام بنفسك معبأ من الكاونتر"}
                        </span>
                      </div>
                    </div>
                  </button>
                </div>

                {/* Dine-In: Table Selection (Only when dine_in is active) */}
                {orderType === "dine_in" && isTableOrderingEnabled && (
                  <div className="space-y-2.5 pt-3 border-t border-border/70 animate-in fade-in">
                    <div className="flex items-center justify-between">
                      <label
                        htmlFor="table-select"
                        className="text-xs font-bold text-text-primary flex items-center gap-1.5"
                      >
                        <QrCode className="w-3.5 h-3.5 text-primary" />
                        <span>{t.tableNumber}:</span>
                      </label>
                      {isQrDetected && (
                        <Badge variant="success" className="text-2xs py-0 gap-1">
                          <CheckCircle2 className="w-3 h-3" />
                          {locale === "en" ? "Detected via QR Code" : "تم التعرف عبر رمز QR"}
                        </Badge>
                      )}
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {initialTables.map((tbl) => {
                        const isSelected = tableNumber === tbl.tableNumber;
                        return (
                          <button
                            key={tbl.id}
                            type="button"
                            onClick={() => {
                              setTableNumber(tbl.tableNumber);
                              if (errors.tableNumber) {
                                setErrors((prev) => ({ ...prev, tableNumber: "" }));
                              }
                            }}
                            className={`p-3 rounded-xl border text-center transition-all cursor-pointer ${
                              isSelected
                                ? "border-primary bg-primary/10 text-primary font-black shadow-xs ring-1 ring-primary/30"
                                : "border-border bg-surface hover:bg-surface-secondary text-text-secondary"
                            }`}
                          >
                            <span className="block text-sm font-bold font-mono">
                              {tbl.tableNumber}
                            </span>
                            <span className="text-2xs text-text-muted truncate block">
                              {tbl.section}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    {errors.tableNumber && (
                      <p className="text-2xs text-danger font-bold flex items-center gap-1 pt-0.5">
                        <AlertCircle className="w-3 h-3" />
                        <span>{errors.tableNumber}</span>
                      </p>
                    )}
                  </div>
                )}

                {/* Takeaway Pickup Info Notice */}
                {orderType === "takeaway" && (
                  <div className="p-3.5 rounded-xl bg-surface-secondary border border-border text-xs text-text-secondary space-y-1.5 animate-in fade-in">
                    <div className="flex items-center gap-2 text-text-primary font-bold">
                      <Clock className="w-4 h-4 text-primary" />
                      <span>{locale === "en" ? "Pickup Location & Prep Time:" : "عنوان الاستلام ووقت التحضير:"}</span>
                    </div>
                    <p className="leading-relaxed">
                      {locale === "en" ? "Main Branch: " : "الفرع الرئيسي: "}
                      {initialRestaurant.contact.address}
                    </p>
                    <p className="text-2xs text-primary font-semibold">
                      {locale === "en"
                        ? "• Estimated preparation time: 20 - 30 minutes from confirmation."
                        : "• وقت التحضير المتوقع: 20 - 30 دقيقة من وقت التأكيد."}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* 2. Customer Information (Clean fields, auto-save, no 'إجباري' text) */}
            <Card className="border-border/80 bg-surface shadow-xs">
              <CardContent className="p-5 sm:p-6 space-y-5">
                <div className="flex items-center justify-between pb-3 border-b border-border/80">
                  <h2 className="text-sm sm:text-base font-black text-text-primary flex items-center gap-2">
                    <span className="w-6 h-6 rounded-lg bg-primary/10 text-primary flex items-center justify-center text-xs font-black">
                      2
                    </span>
                    <span>{t.customerInfo}</span>
                  </h2>
                  <span className="text-2xs text-text-muted">
                    {locale === "en" ? "No account required" : "بدون تسجيل حساب"}
                  </span>
                </div>

                {/* Saved Profile Notice & Quick Clear */}
                {hasSavedProfile && (
                  <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/25 flex items-center justify-between text-xs animate-in fade-in">
                    <div className="flex items-center gap-2 text-text-primary font-medium">
                      <ShieldCheck className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                      <span>
                        {locale === "en"
                          ? "Profile auto-filled from your previous order"
                          : "تم ملء بياناتك تلقائياً من طلبك السابق على هذا الجهاز"}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={handleClearSavedProfile}
                      className="text-2xs font-bold text-text-muted hover:text-danger underline flex items-center gap-1 cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>{locale === "en" ? "Clear Data" : "مسح البيانات"}</span>
                    </button>
                  </div>
                )}

                <div className="space-y-4">
                  {/* Customer Name */}
                  <div className="space-y-1.5">
                    <label
                      htmlFor="customer-name"
                      className="text-xs font-bold text-text-primary flex items-center gap-1.5"
                    >
                      <User className="w-3.5 h-3.5 text-primary" />
                      <span>{t.fullName}:</span>
                    </label>
                    <Input
                      id="customer-name"
                      placeholder={locale === "en" ? "Enter your name (e.g. Ahmed Hassan)" : "أدخل اسمك الكريم (مثال: أحمد حسن)"}
                      value={customerName}
                      onChange={(e) => {
                        setCustomerName(e.target.value);
                        if (errors.customerName) {
                          setErrors((prev) => ({ ...prev, customerName: "" }));
                        }
                      }}
                      className={errors.customerName ? "border-danger focus:ring-danger" : ""}
                    />
                    {errors.customerName && (
                      <p className="text-2xs text-danger font-bold flex items-center gap-1 pt-0.5">
                        <AlertCircle className="w-3 h-3" />
                        <span>{errors.customerName}</span>
                      </p>
                    )}
                  </div>

                  {/* Customer Phone */}
                  <div className="space-y-1.5">
                    <label
                      htmlFor="customer-phone"
                      className="text-xs font-bold text-text-primary flex items-center gap-1.5"
                    >
                      <Phone className="w-3.5 h-3.5 text-primary" />
                      <span>{locale === "en" ? "Phone Number:" : "رقم الهاتف:"}</span>
                    </label>
                    <div className="relative">
                      <Input
                        id="customer-phone"
                        type="tel"
                        inputMode="tel"
                        maxLength={13}
                        dir="ltr"
                        placeholder="01012345678"
                        value={customerPhone}
                        onChange={(e) => {
                          let val = e.target.value.replace(/[^\d+]/g, "");
                          if (val.startsWith("+")) {
                            val = val.slice(0, 13);
                          } else {
                            val = val.slice(0, 11);
                          }
                          setCustomerPhone(val);
                          if (errors.customerPhone) {
                            setErrors((prev) => ({ ...prev, customerPhone: "" }));
                          }
                        }}
                        className={`text-right ${
                          errors.customerPhone ? "border-danger focus:ring-danger" : ""
                        }`}
                      />
                    </div>
                    {errors.customerPhone && (
                      <p className="text-2xs text-danger font-bold flex items-center gap-1 pt-0.5">
                        <AlertCircle className="w-3 h-3" />
                        <span>{errors.customerPhone}</span>
                      </p>
                    )}
                    <p className="text-2xs text-text-muted">
                      {locale === "en"
                        ? "Example: 01012345678 • We will send you notifications regarding your order status."
                        : "مثال: 01012345678 • سنرسل لك إشعاراً عند اكتمال تحضير طلبك."}
                    </p>
                  </div>

                  {/* Additional Notes (Optional) */}
                  <div className="space-y-1.5 pt-2 border-t border-border/70">
                    <label
                      htmlFor="order-notes"
                      className="text-xs font-bold text-text-primary flex items-center gap-1.5"
                    >
                      <FileText className="w-3.5 h-3.5 text-primary" />
                      <span>{locale === "en" ? "Additional Notes (Optional):" : "ملاحظات إضافية (اختياري):"}</span>
                    </label>
                    <Textarea
                      id="order-notes"
                      placeholder={
                        locale === "en"
                          ? "Any special instructions for the kitchen or staff..."
                          : "أي توجيهات إضافية للمطعم أو طاقم الخدمة (مثال: بدون بصل، ملاعق إضافية)..."
                      }
                      rows={2}
                      maxLength={150}
                      value={orderNotes}
                      onChange={(e) => setOrderNotes(e.target.value)}
                      className="text-xs resize-none"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar Column: Order Summary & Confirmation */}
          <div className="lg:col-span-5 space-y-4 lg:sticky lg:top-24">
            <Card className="border-border/80 bg-surface overflow-hidden shadow-xs">
              <CardContent className="p-5 sm:p-6 space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-border">
                  <h3 className="text-sm sm:text-base font-black text-text-primary flex items-center gap-2">
                    <ShoppingBag className="w-4 h-4 text-primary" />
                    <span>
                      {locale === "en" ? `Order Items (${totalItems})` : `أصناف الطلب (${totalItems})`}
                    </span>
                  </h3>
                  <Link
                    href="/cart"
                    className="text-xs font-bold text-primary hover:underline"
                  >
                    {locale === "en" ? "Edit Cart" : "تعديل السلة"}
                  </Link>
                </div>

                {/* Items Mini List */}
                <div className="space-y-3 max-h-56 overflow-y-auto pr-1">
                  {items.map((cartItem) => {
                    const lineId = cartItem.id || cartItem.itemId;
                    return (
                      <div
                        key={lineId}
                        className="flex items-center justify-between gap-3 text-xs pb-2 border-b border-border/50 last:border-b-0"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="relative w-10 h-10 rounded-lg overflow-hidden bg-surface-secondary shrink-0 border border-border/60">
                            {cartItem.item.imageUrl ? (
                              <Image
                                src={cartItem.item.imageUrl}
                                alt={cartItem.item.name.ar}
                                fill
                                sizes="40px"
                                className="object-cover"
                              />
                            ) : null}
                          </div>
                          <div className="truncate">
                            <span className="font-bold text-text-primary block truncate">
                              {locale === "en" ? cartItem.item.name.en || cartItem.item.name.ar : cartItem.item.name.ar}
                            </span>
                            <span className="text-2xs text-text-muted font-mono">
                              {cartItem.quantity} ×{" "}
                              {cartItem.selectedVariant
                                ? cartItem.selectedVariant.name
                                : formatCurrency(cartItem.item.price, t.currency)}
                            </span>
                          </div>
                        </div>

                        <span className="font-bold text-text-primary font-mono shrink-0">
                          {formatCurrency(cartItem.itemTotal, t.currency)}
                        </span>
                      </div>
                    );
                  })}
                </div>

                {/* Coupon Input Box */}
                <div className="pt-2 border-t border-border/80 space-y-2">
                  <label
                    htmlFor="checkout-coupon"
                    className="text-xs font-bold text-text-secondary flex items-center gap-1.5"
                  >
                    <Tag className="w-3.5 h-3.5 text-primary" />
                    <span>{locale === "en" ? "Discount Coupon:" : "كوبون التخفيض:"}</span>
                  </label>

                  {appliedCoupon ? (
                    <div className="p-2.5 rounded-xl bg-success-subtle border border-success/30 flex items-center justify-between">
                      <div className="flex items-center gap-2 text-success text-xs font-bold">
                        <Percent className="w-3.5 h-3.5" />
                        <span>{appliedCoupon.code} - {locale === "en" ? "Applied" : "مفعل"}</span>
                      </div>
                      <button
                        type="button"
                        onClick={removeCoupon}
                        className="text-2xs text-danger hover:underline font-bold cursor-pointer"
                      >
                        {locale === "en" ? "Remove" : "إلغاء"}
                      </button>
                    </div>
                  ) : (
                    <div className="flex gap-2">
                      <Input
                        id="checkout-coupon"
                        placeholder={locale === "en" ? "Enter code" : "أدخل رمز الكوبون"}
                        value={couponInput}
                        onChange={(e) => setCouponInput(e.target.value)}
                        className="text-xs uppercase"
                      />
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        isLoading={couponLoading}
                        onClick={handleApplyCoupon}
                        className="shrink-0 text-xs font-bold px-3"
                      >
                        {locale === "en" ? "Apply" : "تطبيق"}
                      </Button>
                    </div>
                  )}
                </div>

                {/* Price Breakdown */}
                <div className="space-y-2.5 pt-3 border-t border-border/80 text-xs">
                  <div className="flex justify-between text-text-secondary">
                    <span>{t.subtotal}:</span>
                    <span className="font-bold text-text-primary font-mono">
                      {formatCurrency(subtotal, t.currency)}
                    </span>
                  </div>

                  {discount > 0 && (
                    <div className="flex justify-between text-success font-medium">
                      <span>{t.discount} ({appliedCoupon?.code}):</span>
                      <span className="font-bold font-mono">
                        -{formatCurrency(discount, t.currency)}
                      </span>
                    </div>
                  )}

                  {serviceFee > 0 && (
                    <div className="flex justify-between text-text-secondary">
                      <span>{t.serviceFee}:</span>
                      <span className="font-bold text-text-primary font-mono">
                        {formatCurrency(serviceFee, t.currency)}
                      </span>
                    </div>
                  )}

                  {/* Tax Row: STRICTLY conditional on tax being enabled & taxRate > 0 */}
                  {taxRate > 0 && tax > 0 && (
                    <div className="flex justify-between text-text-secondary">
                      <span>{t.tax} ({taxRate}%):</span>
                      <span className="font-bold text-text-primary font-mono">
                        {formatCurrency(tax, t.currency)}
                      </span>
                    </div>
                  )}

                  {/* Final Total */}
                  <div className="border-t border-border pt-3 flex items-baseline justify-between">
                    <div>
                      <span className="text-sm font-black text-text-primary block">
                        {t.total}:
                      </span>
                      <span className="text-2xs text-text-muted">
                        {taxRate > 0
                          ? (locale === "en" ? "Includes VAT and fees" : "شامل الضريبة والرسوم")
                          : (locale === "en" ? "Includes service fees" : "شامل رسوم الخدمة")}
                      </span>
                    </div>
                    <span className="text-2xl font-black text-primary font-mono">
                      {formatCurrency(total, t.currency)}
                    </span>
                  </div>
                </div>

                {/* Primary Confirm Order Button (Desktop) */}
                <Button
                  type="submit"
                  disabled={isSubmitting || !isRestaurantOpen}
                  isLoading={isSubmitting}
                  size="lg"
                  className="w-full py-4 rounded-xl font-bold text-base gap-2 shadow-sm bg-primary text-white hover:bg-primary-hover active:scale-[0.98] transition-all cursor-pointer"
                >
                  <Receipt className="w-5 h-5" />
                  <span>{locale === "en" ? "Confirm Order" : "تأكيد الطلب"}</span>
                </Button>

                {/* Direct Guarantee Notice */}
                <div className="flex items-center justify-center gap-2 pt-2 text-2xs text-text-muted text-center">
                  <ShieldCheck className="w-4 h-4 text-primary" />
                  <span>
                    {locale === "en"
                      ? "Direct instant ordering to the kitchen with no intermediaries"
                      : "طلب مباشر فوري إلى المطبخ دون أي وسطاء أو رسوم خفية"}
                  </span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Mobile Sticky Bottom Confirmation Bar */}
        <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-surface/95 backdrop-blur-md border-t border-border p-3.5 px-4 shadow-lg safe-bottom">
          <div className="max-w-md mx-auto flex items-center justify-between gap-4">
            <div>
              <span className="text-2xs text-text-muted block">
                {locale === "en" ? "Total Due:" : "الإجمالي المطلوب:"}
              </span>
              <span className="text-xl font-black text-primary font-mono">
                {formatCurrency(total, t.currency)}
              </span>
            </div>

            <Button
              type="submit"
              disabled={isSubmitting || !isRestaurantOpen}
              isLoading={isSubmitting}
              className="py-3 px-6 rounded-xl font-bold text-sm gap-2 shadow-sm bg-primary text-white hover:bg-primary-hover active:scale-[0.98]"
            >
              <Receipt className="w-4 h-4" />
              <span>{locale === "en" ? "Confirm Order" : "تأكيد الطلب"}</span>
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}
