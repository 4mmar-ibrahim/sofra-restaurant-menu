"use client";

import React, { useState, useEffect, useMemo, useRef } from "react";
import Image from "next/image";
import {
  Printer,
  Globe,
  Receipt,
  Percent,
  Sliders,
  Save,
  RotateCcw,
  Eye,
  Sparkles,
  Smartphone,
  Layers,
  ShieldCheck,
  Coins,
} from "lucide-react";
import type {
  ComprehensiveReceiptAndFinancialSettings,
  RoundingMethod,
  LocalizationSettings,
} from "@/types";
import {
  getFinancialAndReceiptSettings,
  saveFinancialAndReceiptSettings,
  resetFinancialAndReceiptSettings,
  DEFAULT_COMPREHENSIVE_SETTINGS,
} from "@/lib/services/financial-settings-service";
import {
  calculateOrderFinancials,
  formatPriceWithSettings,
} from "@/lib/services/pricing-engine";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";

const LOGO_PRESETS = [
  {
    name: "شعار سفرة الكلاسيكي",
    url: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=300&q=80",
  },
  {
    name: "شعار ذهبي فاخر",
    url: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=300&q=80",
  },
  {
    name: "شعار مقهى ومخبوزات",
    url: "https://images.unsplash.com/photo-1552566626-52f8b828add9?auto=format&fit=crop&w=300&q=80",
  },
];

type ActiveTab = "receipt" | "localization" | "taxes" | "rounding";

interface AdminReceiptAndFinancialSettingsViewProps {
  initialTab?: ActiveTab;
}

export function AdminReceiptAndFinancialSettingsView({
  initialTab = "receipt",
}: AdminReceiptAndFinancialSettingsViewProps) {
  const { showToast } = useToast();
  const printAreaRef = useRef<HTMLDivElement>(null);

  // Active Tab
  const [activeTab, setActiveTab] = useState<ActiveTab>(initialTab);

  // Live Settings State
  const [settings, setSettings] = useState<ComprehensiveReceiptAndFinancialSettings>(
    DEFAULT_COMPREHENSIVE_SETTINGS
  );
  const [initialSettings, setInitialSettings] =
    useState<ComprehensiveReceiptAndFinancialSettings>(DEFAULT_COMPREHENSIVE_SETTINGS);
  const [isSaving, setIsSaving] = useState(false);

  // Preview Specific Overrides
  const [previewWidth, setPreviewWidth] = useState<"80mm" | "58mm">("80mm");
  const [previewLanguage, setPreviewLanguage] = useState<"ar" | "en">("ar");

  // Load from local storage asynchronously (React 19 compliant)
  useEffect(() => {
    Promise.resolve().then(() => {
      const loaded = getFinancialAndReceiptSettings();
      setSettings(loaded);
      setInitialSettings(loaded);
      setPreviewWidth(loaded.receipt.paperWidth || "80mm");
      setPreviewLanguage(loaded.localization.defaultLocale || "ar");
    });
  }, []);

  // Track Unsaved Changes
  const hasChanges = useMemo(() => {
    return JSON.stringify(settings) !== JSON.stringify(initialSettings);
  }, [settings, initialSettings]);

  // Demo Order Items for Live Thermal Receipt Preview
  const demoOrderItems = useMemo(() => {
    if (previewLanguage === "en") {
      return [
        {
          id: "item-1",
          name: "Halabi Charcoal Mixed Grill",
          variant: "Large Platter (1kg)",
          modifiers: ["Extra Garlic Dip", "Spicy Antakya Bread"],
          quantity: 1,
          unitPrice: 145.0,
          totalPrice: 145.0,
        },
        {
          id: "item-2",
          name: "Aleppo Kibbeh Labanieh",
          variant: "6 Pieces",
          modifiers: ["Toasted Pine Nuts"],
          quantity: 1,
          unitPrice: 65.0,
          totalPrice: 65.0,
        },
        {
          id: "item-3",
          name: "Damascene Fresh Mint Lemonade",
          variant: "Chilled Pitcher",
          modifiers: [],
          quantity: 2,
          unitPrice: 18.0,
          totalPrice: 36.0,
        },
      ];
    }
    return [
      {
        id: "item-1",
        name: "مشاوي مشكلة سفرة الأصالة",
        variant: "صحن عائلي كبير (1 كجم)",
        modifiers: ["ثومية حلبية إضافية", "خبز بيواظ حار"],
        quantity: 1,
        unitPrice: 145.0,
        totalPrice: 145.0,
      },
      {
        id: "item-2",
        name: "كبة لبنية حلبية بالصنوبر",
        variant: "6 قطع",
        modifiers: ["صنوبر محمص إضافي"],
        quantity: 1,
        unitPrice: 65.0,
        totalPrice: 65.0,
      },
      {
        id: "item-3",
        name: "ليموناضة شامية بالنعناع البلدي",
        variant: "إبريق مثلج",
        modifiers: [],
        quantity: 2,
        unitPrice: 18.0,
        totalPrice: 36.0,
      },
    ];
  }, [previewLanguage]);

  const demoSubtotal = useMemo(() => {
    return demoOrderItems.reduce((sum, item) => sum + item.totalPrice, 0);
  }, [demoOrderItems]);

  const demoDiscount = 25.0; // 25 EGP discount code applied for demo preview

  // Centralized calculation result for live receipt preview
  const liveCalculation = useMemo(() => {
    return calculateOrderFinancials({
      subtotal: demoSubtotal,
      discountTotal: demoDiscount,
      orderType: "dine_in",
      taxSettings: settings.taxes,
      serviceFeeSettings: settings.serviceFee,
      roundingSettings: settings.rounding,
      currency: settings.localization.currencyCode || "EGP",
    });
  }, [demoSubtotal, demoDiscount, settings.taxes, settings.serviceFee, settings.rounding, settings.localization]);

  // Handler: Save All Settings
  const handleSaveSettings = () => {
    setIsSaving(true);
    try {
      const saved = saveFinancialAndReceiptSettings(settings);
      setInitialSettings(saved);
      showToast({
        title: "تم حفظ الإعدادات بنجاح",
        description: "تم تحديث إعدادات الفاتورة واللغات والرسوم وتطبيقها على النظام.",
        type: "success",
      });
    } catch {
      showToast({
        title: "خطأ في الحفظ",
        description: "تعذر حفظ الإعدادات، يرجى المحاولة مرة أخرى.",
        type: "error",
      });
    } finally {
      setIsSaving(false);
    }
  };

  // Handler: Reset to Defaults
  const handleResetSettings = () => {
    if (confirm("هل أنت متأكد من استعادة كافة إعدادات الفاتورة واللغات والرسوم إلى الحالة الافتراضية؟")) {
      const reset = resetFinancialAndReceiptSettings();
      setSettings(reset);
      setInitialSettings(reset);
      setPreviewWidth(reset.receipt.paperWidth);
      setPreviewLanguage(reset.localization.defaultLocale);
      showToast({
        title: "تمت الاستعادة للافتراضي",
        description: "تمت استعادة كافة الإعدادات إلى قيم المصنع المعتمدة.",
        type: "success",
      });
    }
  };

  // Handler: Direct Print Test
  const handlePrintTest = () => {
    if (typeof window !== "undefined") {
      window.print();
    }
  };

  // Helper formatting for preview
  const formatMoney = (amount: number) => {
    return formatPriceWithSettings(amount, settings.localization);
  };

  return (
    <div className="space-y-6 pb-16">
      {/* Print Specific Thermal Receipt CSS */}
      <style
        dangerouslySetInnerHTML={{
          __html: `
        @media print {
          body * {
            visibility: hidden !important;
          }
          #thermal-print-preview, #thermal-print-preview * {
            visibility: visible !important;
          }
          #thermal-print-preview {
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            width: ${previewWidth === "58mm" ? "58mm" : "80mm"} !important;
            margin: 0 !important;
            padding: 4mm !important;
            box-shadow: none !important;
            border: none !important;
            background: #ffffff !important;
            color: #000000 !important;
          }
        }
      `,
        }}
      />

      {/* Header & Main Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-200 dark:border-stone-800 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="border-amber-500/30 text-amber-600 bg-amber-50/50 dark:bg-amber-950/20 text-xs">
              المركز المالي وإدارة الفواتير
            </Badge>
            {hasChanges && (
              <Badge variant="warning" className="bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300 text-2xs animate-pulse">
                تعديلات غير محفوظة
              </Badge>
            )}
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-stone-900 dark:text-stone-100 mt-1">
            إعدادات الفاتورة، اللغات، والرسوم المالية
          </h1>
          <p className="text-xs text-stone-500 mt-1">
            تخصيص الفواتير الحرارية، نصوص الترويسة والتذييل، اللغات والمحاذاة، ونسب الضرائب ورسوم الخدمة وفق معايير المحاسبة المعتمدة.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleResetSettings}
            className="text-xs text-stone-600 dark:text-stone-400 gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>استعادة الافتراضي</span>
          </Button>

          <Button
            type="button"
            size="sm"
            onClick={handleSaveSettings}
            disabled={!hasChanges || isSaving}
            className="text-xs bg-amber-600 hover:bg-amber-700 text-white font-bold gap-1.5 shadow-sm"
          >
            {isSaving ? (
              <span>جاري الحفظ...</span>
            ) : (
              <>
                <Save className="w-3.5 h-3.5" />
                <span>حفظ كافة الإعدادات</span>
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Rules & Snapshot Guarantee Alert */}
      <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2.5">
        <ShieldCheck className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="font-bold">حماية السجلات التاريخية والفواتير (Financial Snapshot Protection):</p>
          <p className="text-stone-600 dark:text-stone-300 leading-relaxed text-[11px]">
            تعديل الضرائب والرسوم أو طريقة التقريب ينطبق فورياً على <strong>الطلبات الجديدة فقط</strong>. لن يتم تعديل الفواتير الصادرة مسبقاً أو التلاعب بأرصدتها التاريخية، حيث يتم حفظ لقطة مالية غير قابلة للتغيير (Immutable Snapshot) مع كل طلب مسجل.
          </p>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-1.5 border-b border-stone-200 dark:border-stone-800 overflow-x-auto pb-1 text-xs">
        <button
          type="button"
          onClick={() => setActiveTab("receipt")}
          className={`px-4 py-2.5 font-bold rounded-xl flex items-center gap-2 transition-all whitespace-nowrap ${
            activeTab === "receipt"
              ? "bg-amber-600 text-white shadow-sm"
              : "text-stone-600 dark:text-stone-400 hover:bg-stone-100 dark:hover:bg-stone-800"
          }`}
        >
          <Receipt className="w-4 h-4" />
          <span>تخصيص الفاتورة والطباعة</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("localization")}
          className={`px-4 py-2.5 font-bold rounded-xl flex items-center gap-2 transition-all whitespace-nowrap ${
            activeTab === "localization"
              ? "bg-amber-600 text-white shadow-sm"
              : "text-stone-600 dark:text-stone-400 hover:bg-stone-100 dark:hover:bg-stone-800"
          }`}
        >
          <Globe className="w-4 h-4" />
          <span>اللغات والمحاذاة والعملة</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("taxes")}
          className={`px-4 py-2.5 font-bold rounded-xl flex items-center gap-2 transition-all whitespace-nowrap ${
            activeTab === "taxes"
              ? "bg-amber-600 text-white shadow-sm"
              : "text-stone-600 dark:text-stone-400 hover:bg-stone-100 dark:hover:bg-stone-800"
          }`}
        >
          <Percent className="w-4 h-4" />
          <span>الضرائب ورسوم الخدمة</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("rounding")}
          className={`px-4 py-2.5 font-bold rounded-xl flex items-center gap-2 transition-all whitespace-nowrap ${
            activeTab === "rounding"
              ? "bg-amber-600 text-white shadow-sm"
              : "text-stone-600 dark:text-stone-400 hover:bg-stone-100 dark:hover:bg-stone-800"
          }`}
        >
          <Coins className="w-4 h-4" />
          <span>قواعد التقريب والمحرك المالي</span>
        </button>
      </div>

      {/* Main Grid: Form Controls (Left/Center) + Live Thermal Receipt Preview (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* ========================================================================= */}
        {/* SETTINGS CONTROLS (7 COLS ON LARGE SCREENS) */}
        {/* ========================================================================= */}
        <div className="lg:col-span-7 space-y-6">
          {/* TAB 1: RECEIPT SETTINGS */}
          {activeTab === "receipt" && (
            <Card className="border-stone-200 dark:border-stone-800">
              <CardHeader className="pb-4">
                <CardTitle className="text-base font-bold flex items-center gap-2">
                  <Printer className="w-4 h-4 text-amber-600" />
                  <span>تخصيص الفاتورة الحرارية (Thermal Receipt Setup)</span>
                </CardTitle>
                <p className="text-xs text-stone-500">
                  تحديد شعار المنشأة، عناوين الترويسة والتذييل، وعناصر الفاتورة الظاهرة.
                </p>
              </CardHeader>
              <CardContent className="space-y-5 text-xs">
                {/* Logo & Presets */}
                <div className="space-y-2">
                  <label className="block font-semibold text-stone-700 dark:text-stone-300">
                    شعار الفاتورة (Receipt Logo)
                  </label>
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-900 overflow-hidden relative shrink-0">
                      {settings.receipt.logoUrl ? (
                        <Image
                          src={settings.receipt.logoUrl}
                          alt="Receipt Logo"
                          fill
                          className="object-cover"
                          unoptimized
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-stone-400">
                          <Receipt className="w-5 h-5" />
                        </div>
                      )}
                    </div>
                    <div className="flex-1 space-y-1">
                      <input
                        type="text"
                        value={settings.receipt.logoUrl || ""}
                        onChange={(e) =>
                          setSettings({
                            ...settings,
                            receipt: { ...settings.receipt, logoUrl: e.target.value },
                          })
                        }
                        placeholder="رابط الشعار المباشر (https://...)"
                        className="w-full px-3 py-2 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-900 text-xs font-mono"
                      />
                    </div>
                  </div>

                  {/* Logo Presets */}
                  <div className="flex flex-wrap gap-2 pt-1">
                    {LOGO_PRESETS.map((p) => (
                      <button
                        key={p.url}
                        type="button"
                        onClick={() =>
                          setSettings({
                            ...settings,
                            receipt: { ...settings.receipt, logoUrl: p.url },
                          })
                        }
                        className="px-2.5 py-1 rounded-lg border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-900 text-stone-600 dark:text-stone-400 text-2xs hover:border-amber-500 transition-colors"
                      >
                        {p.name}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() =>
                        setSettings({
                          ...settings,
                          receipt: { ...settings.receipt, logoUrl: "" },
                        })
                      }
                      className="px-2.5 py-1 rounded-lg border border-stone-200 dark:border-stone-800 text-red-500 text-2xs hover:bg-red-50 dark:hover:bg-red-950/20"
                    >
                      إلغاء الشعار
                    </button>
                  </div>
                </div>

                {/* Restaurant Name in Arabic and English */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="block font-semibold text-stone-700 dark:text-stone-300">
                      اسم المطعم في الفاتورة (عربي)
                    </label>
                    <input
                      type="text"
                      value={settings.receipt.restaurantName?.ar || ""}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          receipt: {
                            ...settings.receipt,
                            restaurantName: {
                              ...settings.receipt.restaurantName,
                              ar: e.target.value,
                            },
                          },
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-900 font-medium"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block font-semibold text-stone-700 dark:text-stone-300">
                      اسم المطعم في الفاتورة (English)
                    </label>
                    <input
                      type="text"
                      value={settings.receipt.restaurantName?.en || ""}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          receipt: {
                            ...settings.receipt,
                            restaurantName: {
                              ...settings.receipt.restaurantName,
                              en: e.target.value,
                            },
                          },
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-900 font-medium"
                    />
                  </div>
                </div>

                {/* Address & Phone */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="block font-semibold text-stone-700 dark:text-stone-300">
                      عنوان الفرع في الفاتورة
                    </label>
                    <input
                      type="text"
                      value={settings.receipt.address?.ar || ""}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          receipt: {
                            ...settings.receipt,
                            address: {
                              ...settings.receipt.address,
                              ar: e.target.value,
                            },
                          },
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-900 font-medium"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block font-semibold text-stone-700 dark:text-stone-300">
                      هاتف الفاتورة وخدمة العملاء
                    </label>
                    <input
                      type="text"
                      value={settings.receipt.phone || ""}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          receipt: {
                            ...settings.receipt,
                            phone: e.target.value,
                          },
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-900 font-mono text-left"
                    />
                  </div>
                </div>

                {/* Header & Footer Text */}
                <div className="space-y-1">
                  <label className="block font-semibold text-stone-700 dark:text-stone-300">
                    نص الترويسة الترحيبي (Header Slogan)
                  </label>
                  <input
                    type="text"
                    value={settings.receipt.headerText || ""}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        receipt: { ...settings.receipt, headerText: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-900 font-medium"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block font-semibold text-stone-700 dark:text-stone-300">
                    تذييل الفاتورة والرسالة الختامية (Footer Message)
                  </label>
                  <textarea
                    rows={2}
                    value={settings.receipt.footerText || ""}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        receipt: { ...settings.receipt, footerText: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-900 font-medium"
                  />
                </div>

                {/* Default Paper Width */}
                <div className="space-y-2 pt-2 border-t border-stone-100 dark:border-stone-800">
                  <label className="block font-semibold text-stone-700 dark:text-stone-300">
                    عرض ورق الطباعة الافتراضي (Default Paper Width)
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setSettings({
                          ...settings,
                          receipt: { ...settings.receipt, paperWidth: "80mm" },
                        });
                        setPreviewWidth("80mm");
                      }}
                      className={`p-3 rounded-xl border text-center font-bold flex items-center justify-center gap-2 transition-all ${
                        settings.receipt.paperWidth === "80mm"
                          ? "border-amber-600 bg-amber-50/50 dark:bg-amber-950/20 text-amber-700 dark:text-amber-400"
                          : "border-stone-200 dark:border-stone-800 hover:border-amber-400"
                      }`}
                    >
                      <Layers className="w-4 h-4" />
                      <span>80 ملم (قياسي للكاشير والمطابخ)</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setSettings({
                          ...settings,
                          receipt: { ...settings.receipt, paperWidth: "58mm" },
                        });
                        setPreviewWidth("58mm");
                      }}
                      className={`p-3 rounded-xl border text-center font-bold flex items-center justify-center gap-2 transition-all ${
                        settings.receipt.paperWidth === "58mm"
                          ? "border-amber-600 bg-amber-50/50 dark:bg-amber-950/20 text-amber-700 dark:text-amber-400"
                          : "border-stone-200 dark:border-stone-800 hover:border-amber-400"
                      }`}
                    >
                      <Smartphone className="w-4 h-4" />
                      <span>58 ملم (مضغوط لطابعات البلوتوث)</span>
                    </button>
                  </div>
                </div>

                {/* Visibility Toggles */}
                <div className="space-y-2.5 pt-2 border-t border-stone-100 dark:border-stone-800">
                  <label className="block font-semibold text-stone-700 dark:text-stone-300">
                    خيارات إظهار وإخفاء الحقول في الفاتورة:
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <label className="flex items-center gap-2 p-2.5 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-900/50 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={settings.receipt.showCustomerName}
                        onChange={(e) =>
                          setSettings({
                            ...settings,
                            receipt: {
                              ...settings.receipt,
                              showCustomerName: e.target.checked,
                            },
                          })
                        }
                        className="rounded text-amber-600"
                      />
                      <span className="font-medium text-stone-800 dark:text-stone-200">
                        إظهار اسم العميل
                      </span>
                    </label>

                    <label className="flex items-center gap-2 p-2.5 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-900/50 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={settings.receipt.showTableNumber}
                        onChange={(e) =>
                          setSettings({
                            ...settings,
                            receipt: {
                              ...settings.receipt,
                              showTableNumber: e.target.checked,
                            },
                          })
                        }
                        className="rounded text-amber-600"
                      />
                      <span className="font-medium text-stone-800 dark:text-stone-200">
                        إظهار رقم الطاولة ونوع الطلب
                      </span>
                    </label>

                    <label className="flex items-center gap-2 p-2.5 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-900/50 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={settings.receipt.showQrCode}
                        onChange={(e) =>
                          setSettings({
                            ...settings,
                            receipt: {
                              ...settings.receipt,
                              showQrCode: e.target.checked,
                            },
                          })
                        }
                        className="rounded text-amber-600"
                      />
                      <span className="font-medium text-stone-800 dark:text-stone-200">
                        إظهار رمز QR التشفيري المعتمد
                      </span>
                    </label>

                    <label className="flex items-center gap-2 p-2.5 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-900/50 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={settings.receipt.showTaxNumber}
                        onChange={(e) =>
                          setSettings({
                            ...settings,
                            receipt: {
                              ...settings.receipt,
                              showTaxNumber: e.target.checked,
                            },
                          })
                        }
                        className="rounded text-amber-600"
                      />
                      <span className="font-medium text-stone-800 dark:text-stone-200">
                        إظهار الرقم الضريبي في الترويسة
                      </span>
                    </label>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* TAB 2: LOCALIZATION & PRODUCT LOCALIZATION */}
          {activeTab === "localization" && (
            <div className="space-y-6">
              <Card className="border-stone-200 dark:border-stone-800">
                <CardHeader className="pb-4">
                  <CardTitle className="text-base font-bold flex items-center gap-2">
                    <Globe className="w-4 h-4 text-amber-600" />
                    <span>إعدادات اللغات والمحاذاة (Localization & Alignment)</span>
                  </CardTitle>
                  <p className="text-xs text-stone-500">
                    تحديد لغة واجهة العميل الافتراضية، تنسيق التاريخ والوقت، وطريقة عرض العملة.
                  </p>
                </CardHeader>
                <CardContent className="space-y-5 text-xs">
                  {/* Default Language Selector */}
                  <div className="space-y-2">
                    <label className="block font-semibold text-stone-700 dark:text-stone-300">
                      اللغة الافتراضية للمنيو (Default Language)
                    </label>
                    <div className="grid grid-cols-2 gap-3">
                      <label
                        className={`flex items-center gap-3 p-3.5 rounded-xl border-2 cursor-pointer transition-all ${
                          settings.localization.defaultLocale === "ar"
                            ? "border-amber-600 bg-amber-50/50 dark:bg-amber-950/20"
                            : "border-stone-200 dark:border-stone-800 hover:border-amber-400"
                        }`}
                      >
                        <input
                          type="radio"
                          name="defaultLocale"
                          checked={settings.localization.defaultLocale === "ar"}
                          onChange={() =>
                            setSettings({
                              ...settings,
                              localization: {
                                ...settings.localization,
                                defaultLocale: "ar",
                                direction: "rtl",
                              },
                            })
                          }
                          className="text-amber-600"
                        />
                        <div>
                          <span className="font-bold text-stone-900 dark:text-stone-100 block">
                            العربية (RTL)
                          </span>
                          <span className="text-2xs text-stone-500">محاذاة من اليمين إلى اليسار</span>
                        </div>
                      </label>

                      <label
                        className={`flex items-center gap-3 p-3.5 rounded-xl border-2 cursor-pointer transition-all ${
                          settings.localization.defaultLocale === "en"
                            ? "border-amber-600 bg-amber-50/50 dark:bg-amber-950/20"
                            : "border-stone-200 dark:border-stone-800 hover:border-amber-400"
                        }`}
                      >
                        <input
                          type="radio"
                          name="defaultLocale"
                          checked={settings.localization.defaultLocale === "en"}
                          onChange={() =>
                            setSettings({
                              ...settings,
                              localization: {
                                ...settings.localization,
                                defaultLocale: "en",
                                direction: "ltr",
                              },
                            })
                          }
                          className="text-amber-600"
                        />
                        <div>
                          <span className="font-bold text-stone-900 dark:text-stone-100 block">
                            English (LTR)
                          </span>
                          <span className="text-2xs text-stone-500">Left to Right Alignment</span>
                        </div>
                      </label>
                    </div>
                  </div>

                  {/* Customer Language Switcher & Numerals */}
                  <div className="space-y-2 pt-2 border-t border-stone-100 dark:border-stone-800">
                    <label className="flex items-center gap-2 font-medium text-stone-700 dark:text-stone-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={settings.localization.allowLocaleSwitching}
                        onChange={(e) =>
                          setSettings({
                            ...settings,
                            localization: {
                              ...settings.localization,
                              allowLocaleSwitching: e.target.checked,
                            },
                          })
                        }
                        className="rounded text-amber-600"
                      />
                      <span>السماح للزبون بالتبديل بين اللغتين (عربي / English) من أعلى صفحة المنيو</span>
                    </label>

                    <label className="flex items-center gap-2 font-medium text-stone-700 dark:text-stone-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={settings.localization.arabicNumbers}
                        onChange={(e) =>
                          setSettings({
                            ...settings,
                            localization: {
                              ...settings.localization,
                              arabicNumbers: e.target.checked,
                            },
                          })
                        }
                        className="rounded text-amber-600"
                      />
                      <span>استخدام الأرقام المشرقية (١، ٢، ٣) بدلاً من الأرقام القياسية (1, 2, 3)</span>
                    </label>
                  </div>

                  {/* Date & Time Formats */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-stone-100 dark:border-stone-800">
                    <div className="space-y-1">
                      <label className="block font-semibold text-stone-700 dark:text-stone-300">
                        تنسيق التاريخ (Date Format)
                      </label>
                      <select
                        value={settings.localization.dateFormat || "DD/MM/YYYY"}
                        onChange={(e) =>
                          setSettings({
                            ...settings,
                            localization: {
                              ...settings.localization,
                              dateFormat: e.target.value as LocalizationSettings["dateFormat"],
                            },
                          })
                        }
                        className="w-full px-3 py-2 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-900 font-mono"
                      >
                        <option value="DD/MM/YYYY">DD/MM/YYYY (مثال: 20/11/2026)</option>
                        <option value="YYYY-MM-DD">YYYY-MM-DD (مثال: 2026-11-20)</option>
                        <option value="DD MMMM YYYY">DD MMMM YYYY (مثال: 20 نوفمبر 2026)</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="block font-semibold text-stone-700 dark:text-stone-300">
                        تنسيق الوقت (Time Format)
                      </label>
                      <select
                        value={settings.localization.timeFormat || "12h"}
                        onChange={(e) =>
                          setSettings({
                            ...settings,
                            localization: {
                              ...settings.localization,
                              timeFormat: e.target.value as LocalizationSettings["timeFormat"],
                            },
                          })
                        }
                        className="w-full px-3 py-2 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-900 font-mono"
                      >
                        <option value="12h">نظام 12 ساعة (08:30 م / 08:30 PM)</option>
                        <option value="24h">نظام 24 ساعة (20:30)</option>
                      </select>
                    </div>
                  </div>

                  {/* Currency Display Settings */}
                  <div className="space-y-3 pt-2 border-t border-stone-100 dark:border-stone-800">
                    <label className="block font-semibold text-stone-700 dark:text-stone-300">
                      إعدادات عرض العملة والرموز (Currency Display)
                    </label>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div className="space-y-1">
                        <label className="block text-2xs text-stone-500 font-medium">رمز العملة (ISO)</label>
                        <input
                          type="text"
                          value={settings.localization.currencyCode || "EGP"}
                          onChange={(e) =>
                            setSettings({
                              ...settings,
                              localization: {
                                ...settings.localization,
                                currencyCode: e.target.value.toUpperCase(),
                              },
                            })
                          }
                          className="w-full px-3 py-2 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-900 font-mono uppercase"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="block text-2xs text-stone-500 font-medium">الرمز بالعربية</label>
                        <input
                          type="text"
                          value={settings.localization.currencySymbol?.ar || "ج.م"}
                          onChange={(e) =>
                            setSettings({
                              ...settings,
                              localization: {
                                ...settings.localization,
                                currencySymbol: {
                                  ...settings.localization.currencySymbol,
                                  ar: e.target.value,
                                  en: settings.localization.currencySymbol?.en || "EGP",
                                },
                              },
                            })
                          }
                          className="w-full px-3 py-2 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-900 font-medium"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="block text-2xs text-stone-500 font-medium">موضع الرمز</label>
                        <select
                          value={settings.localization.currencyPosition || "after"}
                          onChange={(e) =>
                            setSettings({
                              ...settings,
                              localization: {
                                ...settings.localization,
                                currencyPosition: e.target.value as LocalizationSettings["currencyPosition"],
                              },
                            })
                          }
                          className="w-full px-3 py-2 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-900"
                        >
                          <option value="after">بعد الرقم (مثال: 50.00 ج.م)</option>
                          <option value="before">قبل الرقم (مثال: ج.م 50.00)</option>
                        </select>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Product Localization Rules */}
              <Card className="border-stone-200 dark:border-stone-800">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-bold flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-amber-600" />
                    <span>توطين المنتجات والتصنيفات (Product Localization)</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-xs">
                  <label className="flex items-center gap-2 font-medium text-stone-700 dark:text-stone-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.productLocalization.requireBilingualNames}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          productLocalization: {
                            ...settings.productLocalization,
                            requireBilingualNames: e.target.checked,
                          },
                        })
                      }
                      className="rounded text-amber-600"
                    />
                    <span>إلزام إدخال الاسم والوصف باللغتين (العربية والإنجليزية) عند إنشاء أي منتج</span>
                  </label>

                  <label className="flex items-center gap-2 font-medium text-stone-700 dark:text-stone-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.productLocalization.displaySecondaryLanguage}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          productLocalization: {
                            ...settings.productLocalization,
                            displaySecondaryLanguage: e.target.checked,
                          },
                        })
                      }
                      className="rounded text-amber-600"
                    />
                    <span>إظهار الاسم بالإنجليزية كعنوان فرعي رمادي تحت الاسم العربي في بطاقة المنتج</span>
                  </label>

                  <label className="flex items-center gap-2 font-medium text-stone-700 dark:text-stone-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.productLocalization.fallbackToDefaultLocale}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          productLocalization: {
                            ...settings.productLocalization,
                            fallbackToDefaultLocale: e.target.checked,
                          },
                        })
                      }
                      className="rounded text-amber-600"
                    />
                    <span>استخدام النص العربي تلقائياً كبديل عند عدم توفر ترجمة إنجليزية للمنتج</span>
                  </label>
                </CardContent>
              </Card>
            </div>
          )}

          {/* TAB 3: TAXES & SERVICE FEES */}
          {activeTab === "taxes" && (
            <div className="space-y-6">
              {/* TAX SETTINGS CARD */}
              <Card className="border-stone-200 dark:border-stone-800">
                <CardHeader className="pb-4">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-base font-bold flex items-center gap-2">
                      <Percent className="w-4 h-4 text-amber-600" />
                      <span>إعدادات ضريبة القيمة المضافة (Tax & VAT Setup)</span>
                    </CardTitle>
                    <label className="flex items-center gap-2 cursor-pointer font-bold text-xs">
                      <input
                        type="checkbox"
                        checked={settings.taxes.enabled}
                        onChange={(e) =>
                          setSettings({
                            ...settings,
                            taxes: { ...settings.taxes, enabled: e.target.checked },
                          })
                        }
                        className="rounded text-amber-600 w-4 h-4"
                      />
                      <span className={settings.taxes.enabled ? "text-amber-600" : "text-stone-400"}>
                        {settings.taxes.enabled ? "الضريبة مفعلة" : "الضريبة معطلة"}
                      </span>
                    </label>
                  </div>
                  <p className="text-xs text-stone-500">
                    تحديد مسمى الضريبة، النسبة المئوية القانونية، والتمييز بين الأسعار الشاملة وغير الشاملة.
                  </p>
                </CardHeader>
                <CardContent className="space-y-5 text-xs">
                  {/* Tax Name & Rate */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="block font-semibold text-stone-700 dark:text-stone-300">
                        مسمى الضريبة في الفاتورة (عربي)
                      </label>
                      <input
                        type="text"
                        value={settings.taxes.name?.ar || ""}
                        onChange={(e) =>
                          setSettings({
                            ...settings,
                            taxes: {
                              ...settings.taxes,
                              name: { ...settings.taxes.name, ar: e.target.value },
                            },
                          })
                        }
                        className="w-full px-3 py-2 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-900 font-medium"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="block font-semibold text-stone-700 dark:text-stone-300">
                        نسبة الضريبة المئوية (%)
                      </label>
                      <div className="relative">
                        <input
                          type="number"
                          min="0"
                          max="100"
                          step="0.5"
                          value={settings.taxes.rate}
                          onChange={(e) =>
                            setSettings({
                              ...settings,
                              taxes: {
                                ...settings.taxes,
                                rate: parseFloat(e.target.value) || 0,
                              },
                            })
                          }
                          className="w-full pl-8 pr-3 py-2 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-900 font-mono text-left font-bold"
                        />
                        <span className="absolute left-3 top-2.5 text-stone-400 font-mono">%</span>
                      </div>
                    </div>
                  </div>

                  {/* Tax Registration Number */}
                  <div className="space-y-1">
                    <label className="block font-semibold text-stone-700 dark:text-stone-300">
                      الرقم الضريبي المعتمد للمنشأة (Tax Registration Number)
                    </label>
                    <input
                      type="text"
                      value={settings.taxes.taxNumber || ""}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          taxes: { ...settings.taxes, taxNumber: e.target.value },
                          receipt: { ...settings.receipt, taxNumber: e.target.value },
                        })
                      }
                      placeholder="مثال: 300123456700003 (15 خانة)"
                      className="w-full px-3 py-2 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-900 font-mono text-left tracking-wider"
                    />
                  </div>

                  {/* Tax Treatment: Inclusive vs Exclusive */}
                  <div className="space-y-2 pt-2 border-t border-stone-100 dark:border-stone-800">
                    <label className="block font-semibold text-stone-700 dark:text-stone-300">
                      معالجة احتساب الضريبة في المنيو (Tax Treatment)
                    </label>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <label
                        className={`p-3.5 rounded-xl border-2 cursor-pointer transition-all flex items-start gap-3 ${
                          settings.taxes.type === "inclusive"
                            ? "border-amber-600 bg-amber-50/50 dark:bg-amber-950/20"
                            : "border-stone-200 dark:border-stone-800 hover:border-amber-400"
                        }`}
                      >
                        <input
                          type="radio"
                          name="taxType"
                          checked={settings.taxes.type === "inclusive"}
                          onChange={() =>
                            setSettings({
                              ...settings,
                              taxes: { ...settings.taxes, type: "inclusive" },
                            })
                          }
                          className="mt-1 text-amber-600"
                        />
                        <div className="space-y-1">
                          <span className="font-bold text-stone-900 dark:text-stone-100 block">
                            شاملة في أسعار المنيو (Inclusive)
                          </span>
                          <p className="text-2xs text-stone-500 leading-relaxed">
                            سعر الصنف المعروض في القائمة يشمل الضريبة تلقائياً. يتم إيضاح قيمة الضريبة داخل الفاتورة دون إضافتها مرة أخرى على الإجمالي.
                          </p>
                        </div>
                      </label>

                      <label
                        className={`p-3.5 rounded-xl border-2 cursor-pointer transition-all flex items-start gap-3 ${
                          settings.taxes.type === "exclusive"
                            ? "border-amber-600 bg-amber-50/50 dark:bg-amber-950/20"
                            : "border-stone-200 dark:border-stone-800 hover:border-amber-400"
                        }`}
                      >
                        <input
                          type="radio"
                          name="taxType"
                          checked={settings.taxes.type === "exclusive"}
                          onChange={() =>
                            setSettings({
                              ...settings,
                              taxes: { ...settings.taxes, type: "exclusive" },
                            })
                          }
                          className="mt-1 text-amber-600"
                        />
                        <div className="space-y-1">
                          <span className="font-bold text-stone-900 dark:text-stone-100 block">
                            تضاف فوق المجموع (Exclusive)
                          </span>
                          <p className="text-2xs text-stone-500 leading-relaxed">
                            أسعار القائمة صافية بدون ضريبة، وتضاف نسبة الضريبة المحددة فوق إجمالي الطلب عند الدفع وطباعة الفاتورة.
                          </p>
                        </div>
                      </label>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* SERVICE FEES CARD */}
              <Card className="border-stone-200 dark:border-stone-800">
                <CardHeader className="pb-4">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-base font-bold flex items-center gap-2">
                      <Sliders className="w-4 h-4 text-amber-600" />
                      <span>رسوم الخدمة والضيافة (Service Fees)</span>
                    </CardTitle>
                    <label className="flex items-center gap-2 cursor-pointer font-bold text-xs">
                      <input
                        type="checkbox"
                        checked={settings.serviceFee.enabled}
                        onChange={(e) =>
                          setSettings({
                            ...settings,
                            serviceFee: {
                              ...settings.serviceFee,
                              enabled: e.target.checked,
                            },
                          })
                        }
                        className="rounded text-amber-600 w-4 h-4"
                      />
                      <span
                        className={
                          settings.serviceFee.enabled ? "text-amber-600" : "text-stone-400"
                        }
                      >
                        {settings.serviceFee.enabled ? "الرسوم مفعلة" : "الرسوم معطلة"}
                      </span>
                    </label>
                  </div>
                  <p className="text-xs text-stone-500">
                    تطبيق رسوم خدمة اختيارية سواء كنسبة مئوية من صافي الطلب أو كمبلغ ثابت لكل فاتورة.
                  </p>
                </CardHeader>
                <CardContent className="space-y-5 text-xs">
                  {/* Fee Name & Type */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="block font-semibold text-stone-700 dark:text-stone-300">
                        مسمى الرسم في الفاتورة (عربي)
                      </label>
                      <input
                        type="text"
                        value={settings.serviceFee.name?.ar || ""}
                        onChange={(e) =>
                          setSettings({
                            ...settings,
                            serviceFee: {
                              ...settings.serviceFee,
                              name: { ...settings.serviceFee.name, ar: e.target.value },
                            },
                          })
                        }
                        className="w-full px-3 py-2 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-900 font-medium"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="block font-semibold text-stone-700 dark:text-stone-300">
                        طريقة الحساب
                      </label>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            setSettings({
                              ...settings,
                              serviceFee: {
                                ...settings.serviceFee,
                                type: "fixed",
                              },
                            })
                          }
                          className={`py-2 px-3 rounded-xl border text-center font-bold transition-all ${
                            settings.serviceFee.type === "fixed"
                              ? "border-amber-600 bg-amber-50/50 dark:bg-amber-950/20 text-amber-700 dark:text-amber-400"
                              : "border-stone-200 dark:border-stone-800"
                          }`}
                        >
                          مبلغ ثابت (Fixed)
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            setSettings({
                              ...settings,
                              serviceFee: {
                                ...settings.serviceFee,
                                type: "percentage",
                              },
                            })
                          }
                          className={`py-2 px-3 rounded-xl border text-center font-bold transition-all ${
                            settings.serviceFee.type === "percentage"
                              ? "border-amber-600 bg-amber-50/50 dark:bg-amber-950/20 text-amber-700 dark:text-amber-400"
                              : "border-stone-200 dark:border-stone-800"
                          }`}
                        >
                          نسبة مئوية (%)
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Fee Value */}
                  <div className="space-y-1">
                    <label className="block font-semibold text-stone-700 dark:text-stone-300">
                      قيمة الرسم ({settings.serviceFee.type === "percentage" ? "نسبة مئوية %" : "مبلغ بالجنيه"})
                    </label>
                    <input
                      type="number"
                      min="0"
                      step={settings.serviceFee.type === "percentage" ? "0.5" : "1"}
                      value={settings.serviceFee.value}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          serviceFee: {
                            ...settings.serviceFee,
                            value: parseFloat(e.target.value) || 0,
                          },
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-900 font-mono font-bold"
                    />
                  </div>

                  {/* Applicability */}
                  <div className="pt-2 border-t border-stone-100 dark:border-stone-800">
                    <label className="flex items-center gap-2 font-medium text-stone-700 dark:text-stone-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={settings.serviceFee.applyToDineInOnly}
                        onChange={(e) =>
                          setSettings({
                            ...settings,
                            serviceFee: {
                              ...settings.serviceFee,
                              applyToDineInOnly: e.target.checked,
                            },
                          })
                        }
                        className="rounded text-amber-600"
                      />
                      <span>تطبيق رسم الخدمة على طلبات الصالة الداخلية (Dine-in) فقط واستثناء الطلبات الخارجية (Takeaway)</span>
                    </label>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* TAB 4: ROUNDING & CENTRAL FINANCIAL ENGINE */}
          {activeTab === "rounding" && (
            <Card className="border-stone-200 dark:border-stone-800">
              <CardHeader className="pb-4">
                <CardTitle className="text-base font-bold flex items-center gap-2">
                  <Coins className="w-4 h-4 text-amber-600" />
                  <span>قواعد التقريب المالي الموحدة (Unified Financial Rounding)</span>
                </CardTitle>
                <p className="text-xs text-stone-500">
                  تحديد سياسة تقريب الكسور العشرية في جميع شاشات التطبيق: السلة، إتمام الطلب، الفواتير، ولوحة الإدارة.
                </p>
              </CardHeader>
              <CardContent className="space-y-5 text-xs">
                {/* Rounding Method Selector */}
                <div className="space-y-3">
                  <label className="block font-semibold text-stone-700 dark:text-stone-300">
                    طريقة التقريب المالي المعتمدة:
                  </label>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {[
                      {
                        id: "standard_2",
                        title: "خانة عشرية قياسية (0.01)",
                        desc: "التقريب المحاسبي الكلاسيكي لخانتين عشريتين (مثال: 125.75 ج.م)",
                        sample: "125.75",
                      },
                      {
                        id: "nearest_0_5",
                        title: "أقرب نصف جنيه (0.50)",
                        desc: "تسهيل التعامل النقدي بتفادي الفئات الصغيرة (مثال: 125.50 ج.م)",
                        sample: "125.50",
                      },
                      {
                        id: "integer",
                        title: "أقرب رقم صحيح (1.00)",
                        desc: "تقريب قياسي لأقرب جنيه صحيح بدون كسور (مثال: 126.00 ج.م)",
                        sample: "126.00",
                      },
                      {
                        id: "ceil",
                        title: "تقريب للأعلى دائماً (Ceil)",
                        desc: "جبر أي كسر عشري للرقم الصحيح الأعلى مباشرة (مثال: 126.00 ج.م)",
                        sample: "126.00",
                      },
                    ].map((m) => (
                      <label
                        key={m.id}
                        className={`p-3.5 rounded-xl border-2 cursor-pointer transition-all flex items-start gap-3 ${
                          settings.rounding.method === m.id
                            ? "border-amber-600 bg-amber-50/50 dark:bg-amber-950/20"
                            : "border-stone-200 dark:border-stone-800 hover:border-amber-400"
                        }`}
                      >
                        <input
                          type="radio"
                          name="roundingMethod"
                          checked={settings.rounding.method === m.id}
                          onChange={() =>
                            setSettings({
                              ...settings,
                              rounding: {
                                ...settings.rounding,
                                method: m.id as RoundingMethod,
                              },
                            })
                          }
                          className="mt-1 text-amber-600"
                        />
                        <div className="space-y-1">
                          <span className="font-bold text-stone-900 dark:text-stone-100 block">
                            {m.title}
                          </span>
                          <p className="text-2xs text-stone-500 leading-relaxed">{m.desc}</p>
                          <Badge variant="outline" className="font-mono text-2xs mt-1">
                            النتيجة التقديرية: {m.sample} {settings.localization.currencyCode}
                          </Badge>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Demonstration Formula Card */}
                <div className="p-4 rounded-xl bg-stone-50 dark:bg-stone-900 border border-stone-200 dark:border-stone-800 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-stone-800 dark:text-stone-200">
                      معادلة المحرك المالي الموحد النشطة:
                    </span>
                    <Badge variant="success" className="bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 text-2xs">
                      Active Engine v1.0
                    </Badge>
                  </div>
                  <div className="p-2.5 rounded-lg bg-stone-100 dark:bg-stone-950 font-mono text-[11px] text-stone-700 dark:text-stone-300 leading-relaxed text-left" dir="ltr">
                    {settings.taxes.type === "exclusive"
                      ? "Total = Round( (Subtotal - Discount) + TaxAmount + ServiceFee )"
                      : "Total = Round( (Subtotal - Discount) + ServiceFee )  [Tax Included]"}
                  </div>
                  <p className="text-2xs text-stone-500 leading-normal">
                    يتم استدعاء الدالة المركزية <code className="text-amber-600">calculateOrderFinancials</code> حصراً في كل من شاشات السلة، وتفاصيل الطلب، والفاتورة لضمان عدم وجود أي تباين في الحسابات الضريبية نهائياً.
                  </p>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* ========================================================================= */}
        {/* LIVE THERMAL RECEIPT PREVIEW (5 COLS ON LARGE SCREENS) */}
        {/* ========================================================================= */}
        <div className="lg:col-span-5 space-y-4">
          {/* Preview Controls Bar */}
          <div className="p-3 rounded-2xl bg-stone-100 dark:bg-stone-900 border border-stone-200 dark:border-stone-800 flex items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-1.5 font-bold text-stone-800 dark:text-stone-200">
              <Eye className="w-4 h-4 text-amber-600" />
              <span>معاينة الفاتورة الحية</span>
            </div>

            <div className="flex items-center gap-2">
              {/* Width Selector */}
              <div className="flex items-center p-0.5 rounded-lg bg-stone-200 dark:bg-stone-800">
                <button
                  type="button"
                  onClick={() => setPreviewWidth("80mm")}
                  className={`px-2 py-1 rounded-md text-2xs font-bold transition-all ${
                    previewWidth === "80mm"
                      ? "bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 shadow-2xs"
                      : "text-stone-500 hover:text-stone-900"
                  }`}
                >
                  80mm
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewWidth("58mm")}
                  className={`px-2 py-1 rounded-md text-2xs font-bold transition-all ${
                    previewWidth === "58mm"
                      ? "bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 shadow-2xs"
                      : "text-stone-500 hover:text-stone-900"
                  }`}
                >
                  58mm
                </button>
              </div>

              {/* Language Selector */}
              <div className="flex items-center p-0.5 rounded-lg bg-stone-200 dark:bg-stone-800">
                <button
                  type="button"
                  onClick={() => setPreviewLanguage("ar")}
                  className={`px-2 py-1 rounded-md text-2xs font-bold transition-all ${
                    previewLanguage === "ar"
                      ? "bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 shadow-2xs"
                      : "text-stone-500 hover:text-stone-900"
                  }`}
                >
                  عربي
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewLanguage("en")}
                  className={`px-2 py-1 rounded-md text-2xs font-bold transition-all ${
                    previewLanguage === "en"
                      ? "bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 shadow-2xs"
                      : "text-stone-500 hover:text-stone-900"
                  }`}
                >
                  EN
                </button>
              </div>

              {/* Direct Print Button */}
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={handlePrintTest}
                className="h-7 px-2.5 text-2xs gap-1 bg-white dark:bg-stone-950 font-bold"
                title="طباعة تجريبية حقيقية"
              >
                <Printer className="w-3 h-3 text-amber-600" />
                <span>طباعة</span>
              </Button>
            </div>
          </div>

          {/* Authentic Thermal Paper Container */}
          <div className="flex justify-center bg-stone-200/70 dark:bg-stone-950/70 p-4 sm:p-6 rounded-3xl border border-stone-300 dark:border-stone-800 overflow-x-auto">
            <div
              id="thermal-print-preview"
              ref={printAreaRef}
              dir={previewLanguage === "ar" ? "rtl" : "ltr"}
              style={{
                width: previewWidth === "58mm" ? "280px" : "375px",
                maxWidth: "100%",
              }}
              className="bg-white text-stone-900 p-5 shadow-lg rounded-sm text-xs font-mono select-none space-y-4 border-t-8 border-amber-600/30 transition-all duration-200"
            >
              {/* Thermal Receipt Header */}
              <div className="text-center space-y-1.5 pb-3 border-b border-dashed border-stone-400">
                {/* Logo if present */}
                {settings.receipt.logoUrl && (
                  <div className="w-12 h-12 mx-auto rounded-full overflow-hidden relative grayscale mb-1">
                    <Image
                      src={settings.receipt.logoUrl}
                      alt="Logo"
                      fill
                      className="object-cover"
                      unoptimized
                    />
                  </div>
                )}

                <h2 className="text-base font-black tracking-tight text-stone-950">
                  {previewLanguage === "en"
                    ? settings.receipt.restaurantName?.en || "Sofra Gourmet"
                    : settings.receipt.restaurantName?.ar || "مطعم سفرة الأصالة"}
                </h2>

                <p className="text-[11px] text-stone-600 leading-snug">
                  {previewLanguage === "en"
                    ? settings.receipt.address?.en || "Cairo, Egypt"
                    : settings.receipt.address?.ar || "القاهرة، جمهورية مصر العربية"}
                </p>

                <p className="text-[11px] text-stone-700">
                  {previewLanguage === "en" ? "Phone: " : "هاتف: "}
                  {settings.receipt.phone}
                </p>

                {/* Tax Registration Number */}
                {settings.receipt.showTaxNumber && settings.taxes.taxNumber && (
                  <p className="text-[11px] font-bold text-stone-900 pt-0.5">
                    {previewLanguage === "en" ? "VAT Reg: " : "الرقم الضريبي: "}
                    {settings.taxes.taxNumber}
                  </p>
                )}

                <div className="pt-1.5">
                  <span className="inline-block px-2.5 py-0.5 rounded border border-stone-800 text-[10px] font-bold">
                    {previewLanguage === "en"
                      ? "GUEST RECEIPT"
                      : "إيصال استلام طلب"}
                  </span>
                </div>

                {settings.receipt.headerText && (
                  <p className="text-[10px] text-stone-500 pt-1 leading-normal italic">
                    {settings.receipt.headerText}
                  </p>
                )}
              </div>

              {/* Order Metadata Details */}
              <div className="space-y-1 text-[11px] text-stone-800 pb-3 border-b border-dashed border-stone-400">
                <div className="flex justify-between">
                  <span className="text-stone-500">
                    {previewLanguage === "en" ? "Invoice No:" : "رقم الفاتورة:"}
                  </span>
                  <span className="font-bold">—</span>
                </div>

                <div className="flex justify-between">
                  <span className="text-stone-500">
                    {previewLanguage === "en" ? "Date & Time:" : "التاريخ والوقت:"}
                  </span>
                  <span>20/11/2026 - 08:45 PM</span>
                </div>

                {settings.receipt.showCustomerName && (
                  <div className="flex justify-between">
                    <span className="text-stone-500">
                      {previewLanguage === "en" ? "Customer:" : "اسم العميل:"}
                    </span>
                    <span className="font-bold">
                      {previewLanguage === "en" ? "Abdulrahman Al-Saleh" : "عبدالرحمن الصالح"}
                    </span>
                  </div>
                )}

                {settings.receipt.showTableNumber && (
                  <div className="flex justify-between">
                    <span className="text-stone-500">
                      {previewLanguage === "en" ? "Table & Type:" : "الترابيزة والخدمة:"}
                    </span>
                    <span className="font-bold">
                      {previewLanguage === "en" ? "Table T-04 (Dine-in)" : "طاولة T-04 (صالة)"}
                    </span>
                  </div>
                )}
              </div>

              {/* Thermal Items Table */}
              <div className="space-y-2 pb-3 border-b border-dashed border-stone-400 text-[11px]">
                <div className="flex justify-between font-bold text-stone-900 border-b border-stone-300 pb-1 text-[10px]">
                  <span>{previewLanguage === "en" ? "Item & Description" : "الصنف والوصف"}</span>
                  <span>{previewLanguage === "en" ? "Total" : "الإجمالي"}</span>
                </div>

                {demoOrderItems.map((item) => (
                  <div key={item.id} className="space-y-0.5">
                    <div className="flex justify-between items-start font-semibold">
                      <span className="leading-tight">
                        {item.quantity}x {item.name}
                      </span>
                      <span className="shrink-0">{formatMoney(item.totalPrice)}</span>
                    </div>
                    {item.variant && (
                      <p className="text-[10px] text-stone-500 pr-3">└ {item.variant}</p>
                    )}
                    {item.modifiers.length > 0 && (
                      <p className="text-[10px] text-stone-500 pr-3">
                        + {item.modifiers.join("، ")}
                      </p>
                    )}
                  </div>
                ))}
              </div>

              {/* Financial Calculation Breakdown */}
              <div className="space-y-1.5 text-[11px] pb-3 border-b border-dashed border-stone-400">
                <div className="flex justify-between text-stone-700">
                  <span>{previewLanguage === "en" ? "Subtotal:" : "المجموع الفرعي:"}</span>
                  <span>{formatMoney(liveCalculation.subtotal)}</span>
                </div>

                {liveCalculation.discountTotal > 0 && (
                  <div className="flex justify-between text-red-600 font-medium">
                    <span>
                      {previewLanguage === "en" ? "Promotion Discount:" : "خصم ترويجي (SOFRA25):"}
                    </span>
                    <span>-{formatMoney(liveCalculation.discountTotal)}</span>
                  </div>
                )}

                {/* Tax Breakdown */}
                {settings.taxes.enabled && (
                  <div className="flex justify-between text-stone-700">
                    <span>
                      {previewLanguage === "en" ? "VAT (" : "ضريبة القيمة المضافة ("}
                      {liveCalculation.taxRate}%)
                      {liveCalculation.taxType === "inclusive"
                        ? previewLanguage === "en"
                          ? " [Incl]"
                          : " [مشمولة]"
                        : previewLanguage === "en"
                        ? " [Add]"
                        : " [+ مضافة]"}
                      :
                    </span>
                    <span className="font-semibold">{formatMoney(liveCalculation.taxAmount)}</span>
                  </div>
                )}

                {/* Service Fee */}
                {settings.serviceFee.enabled && liveCalculation.serviceFeeAmount > 0 && (
                  <div className="flex justify-between text-stone-700">
                    <span>
                      {previewLanguage === "en" ? "Service Fee" : "رسوم الخدمة والضيافة"}
                      {liveCalculation.serviceFeeType === "percentage" &&
                        ` (${liveCalculation.serviceFeeRate}%)`}
                      :
                    </span>
                    <span>{formatMoney(liveCalculation.serviceFeeAmount)}</span>
                  </div>
                )}

                {/* Rounding Adjustment if any */}
                {liveCalculation.roundingAdjustment !== 0 && (
                  <div className="flex justify-between text-stone-500 text-[10px]">
                    <span>{previewLanguage === "en" ? "Rounding Adj:" : "فروق التقريب:"}</span>
                    <span>{formatMoney(liveCalculation.roundingAdjustment)}</span>
                  </div>
                )}

                {/* Grand Total */}
                <div className="flex justify-between items-center text-sm font-black text-stone-950 pt-2 border-t border-stone-800">
                  <span>{previewLanguage === "en" ? "TOTAL DUE:" : "الإجمالي المستحق:"}</span>
                  <span className="text-base">{formatMoney(liveCalculation.finalTotal)}</span>
                </div>
              </div>

              {/* QR Code (ZATCA / Verification) */}
              {settings.receipt.showQrCode && (
                <div className="pt-1 pb-2 text-center space-y-1.5 flex flex-col items-center">
                  <div className="p-2 border border-stone-800 rounded bg-white inline-block">
                    <svg
                      className="w-24 h-24 text-stone-900"
                      viewBox="0 0 100 100"
                      fill="currentColor"
                    >
                      {/* Authentic QR Visual Pattern */}
                      <rect x="10" y="10" width="25" height="25" />
                      <rect x="15" y="15" width="15" height="15" fill="#fff" />
                      <rect x="19" y="19" width="7" height="7" />
                      <rect x="65" y="10" width="25" height="25" />
                      <rect x="70" y="15" width="15" height="15" fill="#fff" />
                      <rect x="74" y="19" width="7" height="7" />
                      <rect x="10" y="65" width="25" height="25" />
                      <rect x="15" y="70" width="15" height="15" fill="#fff" />
                      <rect x="19" y="74" width="7" height="7" />
                      <rect x="42" y="15" width="6" height="6" />
                      <rect x="50" y="25" width="6" height="6" />
                      <rect x="42" y="35" width="6" height="6" />
                      <rect x="25" y="45" width="6" height="6" />
                      <rect x="35" y="45" width="6" height="6" />
                      <rect x="45" y="45" width="10" height="10" />
                      <rect x="65" y="45" width="6" height="6" />
                      <rect x="75" y="45" width="6" height="6" />
                      <rect x="42" y="65" width="6" height="6" />
                      <rect x="52" y="65" width="6" height="6" />
                      <rect x="65" y="65" width="6" height="6" />
                      <rect x="75" y="65" width="6" height="6" />
                      <rect x="52" y="75" width="6" height="6" />
                      <rect x="65" y="75" width="6" height="6" />
                      <rect x="42" y="82" width="6" height="6" />
                      <rect x="62" y="82" width="6" height="6" />
                      <rect x="75" y="82" width="6" height="6" />
                    </svg>
                  </div>
                  <p className="text-[9px] text-stone-500 uppercase tracking-wider">
                    {previewLanguage === "en"
                      ? "Scan to Verify Receipt"
                      : "امسح الرمز للتحقق من الفاتورة"}
                  </p>
                </div>
              )}

              {/* Thermal Footer Message */}
              <div className="text-center pt-1 border-t border-dashed border-stone-400 space-y-1">
                <p className="text-[10px] text-stone-800 font-bold leading-normal">
                  {settings.receipt.footerText}
                </p>
                <p className="text-[9px] text-stone-500">
                  {previewLanguage === "en"
                    ? "*** Thank you for visiting Sofra Gourmet ***"
                    : "*** شكراً لزيارتكم ونسعد برؤيتكم قريباً ***"}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
