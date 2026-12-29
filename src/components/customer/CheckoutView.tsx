"use client";

import { useMenuLabels } from "@/lib/use-menu-labels";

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
  MapPin,
  CheckCircle2,
  RotateCcw,
} from "lucide-react";
import type { OrderType } from "@/types";
import { TABLE_QR_SESSION_KEY, useCart } from "@/lib/context/cart-context";
import { useToast } from "@/components/ui/toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { getOrderableTables } from "@/lib/services/table-service";
import { usePublicFinancial, usePublicSettings } from "@/lib/context/public-settings";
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
  const english = locale === "en";
  const generalSettings = usePublicSettings();
  const financialSettings = usePublicFinancial();
  const { enableDineIn, enableTakeaway, enableDelivery } = generalSettings.orderingSettings;
  const enableOffPremise = enableTakeaway || enableDelivery;
  const [selectedType, setOrderType] = useState<"dine_in" | "takeaway">("dine_in");
  const [address, setAddress] = useState("");
  const isDineIn = enableDineIn && (selectedType === "dine_in" || !enableOffPremise);
  const orderType: OrderType = isDineIn ? "dine_in"
    : enableDelivery && (!enableTakeaway || Boolean(address.trim())) ? "delivery" : "takeaway";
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
  } = useCart(orderType);
  const label = useMenuLabels(locale, items.map(({ item }) => item.name));
  const { showToast } = useToast();

  const isTemporarilyClosed = Boolean(generalSettings.operatingHours?.isTemporarilyClosed);
  const isAcceptingOrders = generalSettings.orderingSettings?.isAcceptingOrders ?? true;
  const isRestaurantOpen =
    Boolean(generalSettings.operatingHours?.isOpen) && !isTemporarilyClosed && isAcceptingOrders && (enableDineIn || enableOffPremise);
  const minOrderValue = generalSettings.orderingSettings?.minOrderValue ?? 0;
  const isPhoneRequired = !isDineIn && (generalSettings.requireCustomerPhone ?? true);
  const isTableOrderingEnabled = generalSettings.enableTableOrdering ?? true;

  const tableParam = searchParams.get("table");
  const [tables, setTables] = useState<Awaited<ReturnType<typeof getOrderableTables>>>([]);
  const [tableStatus, setTableStatus] = useState<"loading" | "ready" | "error">("loading");
  const [tableNumber, setTableNumber] = useState("");
  const [qrTable, setQrTable] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [orderNotes, setOrderNotes] = useState("");

  useEffect(() => {
    let active = true;
    let requestedTable = tableParam;
    try {
      requestedTable ??= sessionStorage.getItem(TABLE_QR_SESSION_KEY);
    } catch {
      // A direct link can still supply a table.
    }

    getOrderableTables().then((list) => {
      if (!active) return;
      const number = requestedTable?.trim().toUpperCase();
      const matchedTable = list.find((table) => table.tableNumber === number)
        ?? (/^\d{1,2}$/.test(number ?? "")
          ? list.find((table) => table.tableNumber === `T-${number?.padStart(2, "0")}`)
          : undefined);
      setTables(list);
      setTableNumber(matchedTable?.tableNumber ?? "");
      setQrTable(matchedTable?.tableNumber ?? "");
      setTableStatus("ready");
    }).catch(() => {
      if (active) setTableStatus("error");
    });
    return () => { active = false; };
  }, [tableParam]);

  const tableSelectionBlocked = orderType === "dine_in" && isTableOrderingEnabled
    && (tableStatus !== "ready" || tables.length === 0);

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
      if (!tables.some((table) => table.tableNumber === tableNumber)) {
        newErrors.tableNumber = locale === "en" ? "Please select your table number" : "يرجى تحديد رقم الطاولة لتقديم الطلب إليك";
      }
    }

    if (orderType === "delivery" && !address.trim()) {
      newErrors.address = english ? "Enter the delivery address." : "اكتب عنوان التوصيل.";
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
        customerPhone: isDineIn ? undefined : customerPhone.trim() || undefined,
        type: orderType,
        tableNumber: orderType === "dine_in" ? tableNumber : undefined,
        notes: [
          orderType === "delivery" && address.trim() ? `العنوان: ${address.trim()}` : "",
          orderNotes.trim(),
        ].filter(Boolean).join("\n") || undefined,
        items,
        subtotal,
        discount,
        serviceFee,
        tax,
        total,
      }, financialSettings);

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
    <div className="w-full min-w-0 flex-1 px-2 pt-3 pb-[calc(6rem+env(safe-area-inset-bottom))] sm:px-3 sm:pt-4 lg:px-4 lg:pb-8 2xl:px-6">
      <header className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-surface px-4 py-4 sm:px-6">
        <div>
          <Link href="/cart" className="mb-1 inline-flex text-sm font-bold text-primary hover:underline">
            {english ? "Back to cart" : "الرجوع للسلة"}
          </Link>
          <h1 className="text-2xl font-black text-text-primary sm:text-3xl">{t.checkoutTitle}</h1>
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
      </header>

      <form onSubmit={handleSubmitOrder}>
        {/* Main 2-Column Responsive Layout */}
        <div className="grid min-w-0 grid-cols-1 items-start gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(18rem,34%)] lg:gap-4 2xl:gap-5">
          {/* Main Column: Order Type & Customer Details */}
          <div className="min-w-0 space-y-3 lg:space-y-4">
            {/* 1. Order Type Selection (Dine In vs Takeaway) */}
            <Card className="border-border/80 bg-surface shadow-xs">
              <CardContent className="space-y-4 p-4 sm:p-5 xl:p-6">
                <fieldset className="min-w-0">
                  <legend className="mb-3 text-base font-black text-text-primary">{english ? "How would you like your order?" : "طريقة استلام الطلب"}</legend>
                  <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,8rem),1fr))] gap-2 sm:gap-3">
                    {([
                      { id: "dine_in", title: english ? "Dine in" : "داخل المطعم", Icon: Utensils },
                      { id: "takeaway", title: enableTakeaway && enableDelivery
                        ? (english ? "Takeaway / Delivery" : "تيك أواي / دليفري")
                        : enableTakeaway ? (english ? "Takeaway" : "تيك أواي") : (english ? "Delivery" : "دليفري"), Icon: ShoppingBag },
                    ] as const).filter(({ id }) => id === "dine_in" ? enableDineIn : enableOffPremise).map(({ id, title, Icon }) => (
                      <label key={id} className="relative min-w-0 cursor-pointer">
                        <input type="radio" name="order-type" value={id} checked={isDineIn ? id === "dine_in" : id === "takeaway"}
                          onChange={() => {
                            setOrderType(id);
                            setErrors((previous) => ({ ...previous, tableNumber: "", customerPhone: "" }));
                          }}
                          className="peer sr-only" />
                        <span className="flex h-full min-h-16 flex-col items-center justify-center gap-1.5 rounded-xl border border-border bg-surface-secondary p-2 text-center text-xs font-bold text-text-primary peer-checked:border-primary peer-checked:bg-primary/10 peer-checked:text-primary peer-focus-visible:outline-2 peer-focus-visible:outline-primary sm:text-sm">
                          <Icon aria-hidden="true" className="size-5" />
                          {title}
                        </span>
                      </label>
                    ))}
                  </div>
                </fieldset>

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
                      {qrTable && qrTable === tableNumber && (
                        <Badge variant="success" className="text-2xs py-0 gap-1">
                          <CheckCircle2 className="w-3 h-3" />
                          {locale === "en" ? "Detected via QR Code" : "تم التعرف عبر رمز QR"}
                        </Badge>
                      )}
                    </div>

                    <select
                      id="table-select"
                      value={tableNumber}
                      disabled={tableSelectionBlocked}
                      aria-invalid={Boolean(errors.tableNumber)}
                      onChange={(event) => {
                        setTableNumber(event.target.value);
                        setErrors((previous) => ({ ...previous, tableNumber: "" }));
                      }}
                      className="min-h-12 w-full rounded-xl border border-border bg-surface px-3 text-base text-text-primary focus-visible:outline-2 focus-visible:outline-primary"
                    >
                      <option value="">
                        {tableStatus === "loading" ? (english ? "Loading tables…" : "جاري تحميل الطاولات…")
                          : tableStatus === "error" ? (english ? "Could not load tables. Refresh to retry." : "تعذّر تحميل الطاولات. حدّث الصفحة للمحاولة.")
                          : tables.length ? (english ? "Select your table" : "اختار رقم الطاولة")
                          : (english ? "No active tables" : "لا توجد طاولات مفعّلة")}
                      </option>
                      {tables.map((table) => (
                        <option key={table.id} value={table.tableNumber}>
                          {table.name ? `${table.tableNumber} · ${table.name}` : table.tableNumber}
                        </option>
                      ))}
                    </select>

                    {errors.tableNumber && (
                      <p className="text-2xs text-danger font-bold flex items-center gap-1 pt-0.5">
                        <AlertCircle className="w-3 h-3" />
                        <span>{errors.tableNumber}</span>
                      </p>
                    )}
                  </div>
                )}

              </CardContent>
            </Card>

            {/* 2. Customer Information (Clean fields, auto-save, no 'إجباري' text) */}
            <Card className="border-border/80 bg-surface shadow-xs">
              <CardContent className="space-y-5 p-4 sm:p-5 xl:p-6">
                <div className="flex items-center justify-between pb-3 border-b border-border/80">
                  <h2 className="text-base font-black text-text-primary">{t.customerInfo}</h2>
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

                <div className="grid gap-4 sm:grid-cols-2">
                  {/* Customer Name */}
                  <div className={`space-y-1.5 ${isDineIn ? "sm:col-span-2" : ""}`}>
                    <label
                      htmlFor="customer-name"
                      className="text-xs font-bold text-text-primary flex items-center gap-1.5"
                    >
                      <User className="w-3.5 h-3.5 text-primary" />
                      <span>{t.fullName}:</span>
                    </label>
                    <Input
                      id="customer-name"
                      autoComplete="name"
                      aria-invalid={Boolean(errors.customerName)}
                      placeholder={locale === "en" ? "Enter your name (e.g. Ahmed Hassan)" : "أدخل اسمك الكريم (مثال: أحمد حسن)"}
                      value={customerName}
                      onChange={(e) => {
                        setCustomerName(e.target.value);
                        if (errors.customerName) {
                          setErrors((prev) => ({ ...prev, customerName: "" }));
                        }
                      }}
                      className={`min-h-12 text-base ${errors.customerName ? "border-danger focus:ring-danger" : ""}`}
                    />
                    {errors.customerName && (
                      <p className="text-2xs text-danger font-bold flex items-center gap-1 pt-0.5">
                        <AlertCircle className="w-3 h-3" />
                        <span>{errors.customerName}</span>
                      </p>
                    )}
                  </div>

                  {/* Customer Phone (hidden for dine-in orders) */}
                  {!isDineIn && (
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
                        autoComplete="tel"
                        aria-invalid={Boolean(errors.customerPhone)}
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
                        className={`min-h-12 text-start text-base ${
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
                  </div>
                  )}

                  {!isDineIn && enableDelivery && (
                    <div className="space-y-1.5 sm:col-span-2">
                      <label htmlFor="customer-address" className="flex items-center gap-1.5 text-sm font-bold text-text-primary">
                        <MapPin aria-hidden="true" className="size-4 text-primary" />
                        {enableTakeaway
                          ? (english ? "Delivery address (optional)" : "عنوان التوصيل (اختياري)")
                          : (english ? "Delivery address" : "عنوان التوصيل")}
                      </label>
                      <Textarea id="customer-address" autoComplete="street-address" rows={3} maxLength={250}
                        value={address}
                        aria-invalid={Boolean(errors.address)}
                        aria-describedby={errors.address ? "address-error" : undefined}
                        placeholder={english ? "Area, street and building number" : "المنطقة، الشارع ورقم العمارة"}
                        onChange={(event) => {
                          setAddress(event.target.value);
                          setErrors((previous) => ({ ...previous, address: "" }));
                        }}
                        className="text-base" />
                      {errors.address && <p id="address-error" className="text-sm text-danger">{errors.address}</p>}
                    </div>
                  )}

                  {/* Additional Notes (Optional) */}
                  <div className="space-y-1.5 sm:col-span-2">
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
                      className="text-base"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar Column: Order Summary & Confirmation */}
          <div className="min-w-0 lg:sticky lg:top-20">
            <Card className="border-border/80 bg-surface overflow-hidden shadow-xs">
              <CardContent className="space-y-4 p-4 sm:p-5 xl:p-6">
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
                              {label(cartItem.item.name)}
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
                  disabled={isSubmitting || !isRestaurantOpen || tableSelectionBlocked}
                  isLoading={isSubmitting}
                  size="lg"
                  className="hidden w-full lg:inline-flex py-4 rounded-xl font-bold text-base gap-2 shadow-sm bg-primary text-primary-foreground hover:bg-primary-hover active:scale-[0.98] transition-all cursor-pointer"
                >
                  <Receipt className="w-5 h-5" />
                  <span>{locale === "en" ? "Confirm Order" : "تأكيد الطلب"}</span>
                </Button>

              </CardContent>
            </Card>
          </div>
        </div>

        {/* Mobile Sticky Bottom Confirmation Bar */}
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-surface/95 px-2 pt-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))] shadow-lg backdrop-blur-md sm:px-3 lg:hidden">
          <div className="flex w-full min-w-0 items-center justify-between gap-2 px-1 sm:gap-4">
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
              disabled={isSubmitting || !isRestaurantOpen || tableSelectionBlocked}
              isLoading={isSubmitting}
              className="min-h-11 shrink-0 gap-1.5 rounded-xl bg-primary px-3 text-sm font-bold text-primary-foreground shadow-sm hover:bg-primary-hover sm:px-6"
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
