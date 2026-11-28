"use client";

import React, { useState, useEffect, useMemo } from "react";
import Image from "next/image";
import {
  Save,
  RotateCcw,
  Building2,
  Phone,
  Clock,
  ShoppingBag,
  AlertTriangle,
  Eye,
  Sparkles,
  UtensilsCrossed,
  Upload,
  Trash2,
  Play,
  Tv,
  Sliders,
  CheckCircle2,
} from "lucide-react";
import { PlatformSplashScreen } from "@/components/customer/PlatformSplashScreen";

function InstagramIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

function TwitterIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z" />
    </svg>
  );
}
import type { SystemGeneralSettings } from "@/types";
import {
  getGeneralSettings,
  updateGeneralSettings,
  validateOperatingHours,
  validateOrderingSettings,
} from "@/lib/services/settings-service";
import {
  translateArabicToEnglishSync,
  translateArabicToEnglish,
} from "@/lib/services/auto-translate";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/components/ui/toast";

const LOGO_PRESETS = [
  {
    name: "شعار سفرة الكلاسيكي",
    url: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=300&q=80",
  },
  {
    name: "شعار ذهبي ملكي",
    url: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=300&q=80",
  },
  {
    name: "شعار ضيافة عصرية",
    url: "https://images.unsplash.com/photo-1552566626-52f8b828add9?auto=format&fit=crop&w=300&q=80",
  },
];

const COVER_PRESETS = [
  {
    name: "صالة المطعم العائلية الفاخرة",
    url: "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=1400&q=85",
  },
  {
    name: "طاولات خارجية وأجواء ليلية",
    url: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1400&q=85",
  },
  {
    name: "مشاوي وطهي مباشر على الجمر",
    url: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=1400&q=85",
  },
];

const WEEK_DAYS = [
  "السبت",
  "الأحد",
  "الإثنين",
  "الثلاثاء",
  "الأربعاء",
  "الخميس",
  "الجمعة",
];

type SettingsTab = "openingScreen" | "identity" | "contact" | "hours" | "ordering";

export function AdminGeneralSettingsView() {
  const { showToast } = useToast();
  const fileInputRef = React.useRef<HTMLInputElement | null>(null);

  const [activeTab, setActiveTab] = useState<SettingsTab>("openingScreen");
  const [initialSettings, setInitialSettings] = useState<SystemGeneralSettings | null>(null);
  const [formSettings, setFormSettings] = useState<SystemGeneralSettings | null>(null);

  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [previewLanguage, setPreviewLanguage] = useState<"ar" | "en">("ar");
  const [isPreviewingSplash, setIsPreviewingSplash] = useState<boolean>(false);

  // Logo File Upload Handler (Converts image to base64 Data URL)
  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 3 * 1024 * 1024) {
      showToast({
        title: "حجم الملف كبير",
        description: "يرجى اختيار صورة بحجم أقل من 3 ميجابايت.",
        type: "error",
      });
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const base64 = event.target?.result as string;
      setFormSettings((prev) =>
        prev
          ? {
              ...prev,
              branding: {
                ...prev.branding,
                logoUrl: base64,
              },
            }
          : null
      );
      showToast({
        title: "تم تحميل الشعار بنجاح",
        description: "تم تحديث الشعار في المعاينة. اضغط 'حفظ كافة التغييرات' للاعتماد.",
        type: "success",
      });
    };
    reader.readAsDataURL(file);
  };

  // Remove Restaurant Logo (Reverts to graceful fallback icon)
  const handleRemoveLogo = () => {
    setFormSettings((prev) =>
      prev
        ? {
            ...prev,
            branding: {
              ...prev.branding,
              logoUrl: "",
            },
          }
        : null
    );
    if (fileInputRef.current) fileInputRef.current.value = "";
    showToast({
      title: "تم حذف الشعار",
      description: "سيتم استخدام الرمز البديل للمطعم في رأس صفحة المتجر والفاتورة.",
      type: "info",
    });
  };

  // Trigger Platform Splash Preview
  const handlePreviewSplash = () => {
    if (!formSettings) return;
    const cfg = formSettings.branding?.platformSplash || {
      enabled: true,
      durationMs: 800,
      showPlatformName: true,
    };
    setIsPreviewingSplash(true);
    window.dispatchEvent(new CustomEvent("sofra-preview-splash", { detail: cfg }));
  };

  // Load settings on client mount
  useEffect(() => {
    let isMounted = true;
    getGeneralSettings().then((data) => {
      if (isMounted) {
        setInitialSettings(data);
        setFormSettings(JSON.parse(JSON.stringify(data)));
      }
    });
    return () => {
      isMounted = false;
    };
  }, []);

  // Detect Unsaved Changes
  const hasUnsavedChanges = useMemo(() => {
    if (!initialSettings || !formSettings) return false;
    return JSON.stringify(initialSettings) !== JSON.stringify(formSettings);
  }, [initialSettings, formSettings]);

  if (!formSettings) {
    return (
      <div className="p-12 text-center text-xs text-text-muted">
        جاري تحميل الإعدادات العامة للمطعم...
      </div>
    );
  }

  // Toggle Day off
  const toggleClosedDay = (day: string) => {
    const currentClosed = formSettings.operatingHours.closedDays || [];
    const nextClosed = currentClosed.includes(day)
      ? currentClosed.filter((d) => d !== day)
      : [...currentClosed, day];

    setFormSettings((prev) =>
      prev
        ? {
            ...prev,
            operatingHours: {
              ...prev.operatingHours,
              closedDays: nextClosed,
            },
          }
        : null
    );
  };

  // Reset to initial
  const handleReset = () => {
    if (initialSettings) {
      setFormSettings(JSON.parse(JSON.stringify(initialSettings)));
      showToast({
        title: "تم التراجع عن التعديلات",
        description: "تمت استعادة الإعدادات الأصلية غير المحفوظة بنجاح.",
        type: "info",
      });
    }
  };

  // Save Settings
  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();

    // 1. Auto-fill English from Arabic if missing
    const finalNameEn =
      formSettings.restaurantName.en.trim() || translateArabicToEnglishSync(formSettings.restaurantName.ar);
    const finalWelcomeEn =
      formSettings.branding?.welcomeMessage?.en?.trim() ||
      (formSettings.branding?.welcomeMessage?.ar
        ? translateArabicToEnglishSync(formSettings.branding.welcomeMessage.ar)
        : "Welcome! We're excited to serve you ❤️");
    const finalTaglineEn =
      formSettings.tagline?.en?.trim() ||
      (formSettings.tagline?.ar ? translateArabicToEnglishSync(formSettings.tagline.ar) : "");
    const finalDescEn =
      formSettings.description?.en?.trim() ||
      (formSettings.description?.ar ? translateArabicToEnglishSync(formSettings.description.ar) : "");

    const payloadToSave: SystemGeneralSettings = {
      ...formSettings,
      restaurantName: {
        ar: formSettings.restaurantName.ar.trim(),
        en: finalNameEn,
      },
      tagline: {
        ar: formSettings.tagline?.ar?.trim() || "",
        en: finalTaglineEn,
      },
      description: {
        ar: formSettings.description?.ar?.trim() || "",
        en: finalDescEn,
      },
      branding: {
        ...formSettings.branding,
        welcomeMessage: {
          ar: formSettings.branding?.welcomeMessage?.ar?.trim() || "أهلاً بيك، مستنيين طلبك ❤️",
          en: finalWelcomeEn,
        },
      },
    };

    if (!payloadToSave.restaurantName.ar) {
      showToast({
        title: "بيانات ناقصة",
        description: "اسم المطعم بالعربية مطلوب.",
        type: "error",
      });
      setActiveTab("identity");
      return;
    }

    // 2. Validate Operating Hours
    const hoursValidation = validateOperatingHours(
      formSettings.operatingHours.open,
      formSettings.operatingHours.close
    );
    if (!hoursValidation.isValid) {
      showToast({
        title: "تعارض في ساعات العمل",
        description: hoursValidation.error,
        type: "error",
      });
      setActiveTab("hours");
      return;
    }

    // 3. Validate Ordering Settings
    const orderValidation = validateOrderingSettings(formSettings.orderingSettings);
    if (!orderValidation.isValid) {
      showToast({
        title: "خطأ في إعدادات الطلب",
        description: orderValidation.error,
        type: "error",
      });
      setActiveTab("ordering");
      return;
    }

    setIsSaving(true);
    try {
      const saved = await updateGeneralSettings(payloadToSave);
      setInitialSettings(JSON.parse(JSON.stringify(saved)));
      setFormSettings(JSON.parse(JSON.stringify(saved)));

      showToast({
        title: "تم حفظ الإعدادات العامة بنجاح",
        description: "تم تحديث هوية المطعم، أوقات العمل، وقنوات الطلب، وتنعكس مباشرة على كامل أرجاء المنصة.",
        type: "success",
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "حدث خطأ أثناء حفظ الإعدادات.";
      showToast({
        title: "فشل الحفظ",
        description: msg,
        type: "error",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const addressAr = formSettings.address || "";
  const addressEn = formSettings.addressEn || "";

  return (
    <div className="space-y-6 pb-20 max-w-6xl mx-auto">
      {/* Top Header & Save Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-text-primary tracking-tight">
            الإعدادات العامة وإدارة الفرع
          </h1>
          <p className="text-xs sm:text-sm text-text-secondary mt-0.5">
            ضبط هوية المطعم، معلومات الاتصال، فترات وأيام العمل، وسياسات قنوات الطلب
          </p>
        </div>

        <div className="flex items-center gap-2">
          {hasUnsavedChanges && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleReset}
              disabled={isSaving}
              className="rounded-xl font-bold gap-1 text-text-muted hover:text-danger"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>إلغاء التعديلات</span>
            </Button>
          )}

          <Button
            type="button"
            variant="primary"
            onClick={handleSave}
            isLoading={isSaving}
            className="rounded-xl font-bold gap-1.5 px-5 shadow-2xs"
          >
            <Save className="w-4 h-4" />
            <span>حفظ كافة التغييرات</span>
          </Button>
        </div>
      </div>

      {/* Unsaved Changes Banner */}
      {hasUnsavedChanges && (
        <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-800 dark:text-amber-400 text-xs flex items-center justify-between gap-3 animate-fade-in">
          <div className="flex items-center gap-2 font-bold">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>لديك تعديلات غير محفوظة! يرجى الضغط على زر &quot;حفظ التغييرات&quot; لاعتمادها في النظام.</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleReset}
              className="text-2xs underline font-bold cursor-pointer hover:text-danger"
            >
              تراجع
            </button>
            <Button
              type="button"
              size="sm"
              variant="primary"
              onClick={handleSave}
              isLoading={isSaving}
              className="h-7 text-2xs px-3 font-bold"
            >
              حفظ الآن
            </Button>
          </div>
        </div>
      )}

      {/* Section Tabs Navigation */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 border-b border-border">
        <button
          type="button"
          onClick={() => setActiveTab("openingScreen")}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
            activeTab === "openingScreen"
              ? "bg-primary text-white shadow-2xs"
              : "text-text-secondary hover:text-text-primary hover:bg-surface-secondary"
          }`}
        >
          <Tv className="w-4 h-4" />
          <span>شاشة البداية والهوية البصرية</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("identity")}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
            activeTab === "identity"
              ? "bg-primary text-white shadow-2xs"
              : "text-text-secondary hover:text-text-primary hover:bg-surface-secondary"
          }`}
        >
          <Building2 className="w-4 h-4" />
          <span>هوية المطعم والوسائط</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("contact")}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
            activeTab === "contact"
              ? "bg-primary text-white shadow-2xs"
              : "text-text-secondary hover:text-text-primary hover:bg-surface-secondary"
          }`}
        >
          <Phone className="w-4 h-4" />
          <span>بيانات التواصل والعنوان</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("hours")}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
            activeTab === "hours"
              ? "bg-primary text-white shadow-2xs"
              : "text-text-secondary hover:text-text-primary hover:bg-surface-secondary"
          }`}
        >
          <Clock className="w-4 h-4" />
          <span>ساعات وأيام العمل</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("ordering")}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
            activeTab === "ordering"
              ? "bg-primary text-white shadow-2xs"
              : "text-text-secondary hover:text-text-primary hover:bg-surface-secondary"
          }`}
        >
          <ShoppingBag className="w-4 h-4" />
          <span>إعدادات قنوات الطلب</span>
        </button>
      </div>

      {/* Main Grid: Form Sections (8 cols) + Live Restaurant Header Preview (4 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Active Form Section */}
        <div className="lg:col-span-8 space-y-6">
          {/* TAB 0: OPENING SCREEN & BRANDING (Platform Splash + Restaurant Logo & Welcome Message) */}
          {activeTab === "openingScreen" && (
            <div className="space-y-6">
              {/* Hidden file input for logo */}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleLogoUpload}
                className="hidden"
              />

              {/* SECTION A: PLATFORM SPLASH SCREEN (Platform Branding) */}
              <Card className="border-border/80 bg-surface shadow-xs">
                <CardHeader className="p-5 border-b border-border flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <CardTitle className="text-base font-black text-text-primary flex items-center gap-2">
                        <Tv className="w-4 h-4 text-primary" />
                        <span>شاشة بداية المنصة (Platform Splash Screen)</span>
                      </CardTitle>
                      <Badge variant="outline" className="text-3xs font-bold border-primary/30 text-primary bg-primary/10">
                        منصة سُفْرَة • Platform
                      </Badge>
                    </div>
                    <p className="text-xs text-text-muted mt-1">
                      شاشة بداية سريعة بأيقونة المنصة بتصميم Warm Premium وتلاشٍ ناعم قبل الانتقال المباشر للمنيو.
                    </p>
                  </div>

                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handlePreviewSplash}
                    className="rounded-xl font-bold gap-1.5 text-xs text-primary border-primary/30 hover:bg-primary/10 shrink-0 cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5 fill-primary" />
                    <span>معاينة شاشة البداية</span>
                  </Button>
                </CardHeader>
                <CardContent className="p-5 sm:p-6 space-y-5 text-xs text-right">
                  {/* Notice Alert */}
                  <div className="p-3.5 rounded-2xl bg-primary/5 border border-primary/20 text-text-secondary text-2xs space-y-1">
                    <div className="flex items-center gap-1.5 font-bold text-text-primary">
                      <Sparkles className="w-3.5 h-3.5 text-primary" />
                      <span>قاعدة معمارية هامة للمنصة:</span>
                    </div>
                    <p className="leading-relaxed">
                      عند تفعيل شاشة البداية، تظهر شاشة المنصة مرة واحدة فقط للزائر في بداية جلسة التصفح، ثم تنقله فوراً وبشكل مباشر إلى قائمة الطعام.
                      <strong> لا توجد أي شاشة ترحيب منفصلة للمطعم. </strong>
                      إذا تم تعطيلها، يفتح المنيو فوراً بدون أي تأخير.
                    </p>
                  </div>

                  {/* Splash Enable Switch */}
                  <label className="flex items-center justify-between p-4 rounded-2xl bg-surface-secondary/60 border border-border cursor-pointer hover:border-primary/40 transition-colors">
                    <div className="space-y-0.5">
                      <span className="font-bold text-text-primary text-sm block">
                        تفعيل شاشة البداية للمنصة
                      </span>
                      <span className="text-2xs text-text-muted block">
                        إظهار شعار المنصة بوميض دافئ سريع عند أول دخول للزائر
                      </span>
                    </div>
                    <input
                      type="checkbox"
                      checked={formSettings.branding?.platformSplash?.enabled ?? true}
                      onChange={(e) =>
                        setFormSettings((prev) =>
                          prev
                            ? {
                                ...prev,
                                branding: {
                                  ...prev.branding,
                                  platformSplash: {
                                    ...(prev.branding?.platformSplash || {
                                      enabled: true,
                                      durationMs: 800,
                                      showPlatformName: true,
                                    }),
                                    enabled: e.target.checked,
                                  },
                                },
                              }
                            : null
                        )
                      }
                      className="w-5 h-5 rounded text-primary focus:ring-primary cursor-pointer"
                    />
                  </label>

                  {/* Show Platform Name Switch */}
                  <label className="flex items-center justify-between p-4 rounded-2xl bg-surface-secondary/60 border border-border cursor-pointer hover:border-primary/40 transition-colors">
                    <div className="space-y-0.5">
                      <span className="font-bold text-text-primary text-sm block">
                        عرض اسم المنصة (سُفْرَة | SOFRA)
                      </span>
                      <span className="text-2xs text-text-muted block">
                        إظهار النص الترحيبي &quot;سُفْرَة - منصة المنيو الرقمي الذكي&quot; أسفل الشعار
                      </span>
                    </div>
                    <input
                      type="checkbox"
                      checked={formSettings.branding?.platformSplash?.showPlatformName ?? true}
                      onChange={(e) =>
                        setFormSettings((prev) =>
                          prev
                            ? {
                                ...prev,
                                branding: {
                                  ...prev.branding,
                                  platformSplash: {
                                    ...(prev.branding?.platformSplash || {
                                      enabled: true,
                                      durationMs: 800,
                                      showPlatformName: true,
                                    }),
                                    showPlatformName: e.target.checked,
                                  },
                                },
                              }
                            : null
                        )
                      }
                      className="w-5 h-5 rounded text-primary focus:ring-primary cursor-pointer"
                    />
                  </label>

                  {/* Splash Duration Slider */}
                  <div className="space-y-2 p-4 rounded-2xl bg-surface-secondary/60 border border-border">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5 font-bold text-text-primary text-sm">
                        <Sliders className="w-4 h-4 text-primary" />
                        <span>مدة ظهور شاشة البداية (Splash Duration)</span>
                      </div>
                      <span className="px-2.5 py-1 rounded-xl bg-primary/10 text-primary font-mono font-bold text-xs border border-primary/20">
                        {formSettings.branding?.platformSplash?.durationMs ?? 800} مللي ثانية ({((formSettings.branding?.platformSplash?.durationMs ?? 800) / 1000).toFixed(1)} ثانية)
                      </span>
                    </div>
                    <p className="text-2xs text-text-muted">
                      الحد الأدنى: 300ms • الافتراضي: 800ms • الحد الأقصى: 2000ms (خطوة التغيير: 100ms)
                    </p>
                    <input
                      type="range"
                      min={300}
                      max={2000}
                      step={100}
                      value={formSettings.branding?.platformSplash?.durationMs ?? 800}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        setFormSettings((prev) =>
                          prev
                            ? {
                                ...prev,
                                branding: {
                                  ...prev.branding,
                                  platformSplash: {
                                    ...(prev.branding?.platformSplash || {
                                      enabled: true,
                                      durationMs: 800,
                                      showPlatformName: true,
                                    }),
                                    durationMs: val,
                                  },
                                },
                              }
                            : null
                        );
                      }}
                      className="w-full accent-primary h-2 bg-border rounded-lg cursor-pointer"
                    />
                  </div>
                </CardContent>
              </Card>

              {/* SECTION B: RESTAURANT LOGO MANAGEMENT (Restaurant Identity) */}
              <Card className="border-border/80 bg-surface shadow-xs">
                <CardHeader className="p-5 border-b border-border flex items-center justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <CardTitle className="text-base font-black text-text-primary flex items-center gap-2">
                        <Building2 className="w-4 h-4 text-primary" />
                        <span>إدارة شعار المطعم (Restaurant Logo)</span>
                      </CardTitle>
                      <Badge variant="outline" className="text-3xs font-bold border-amber-500/30 text-amber-700 dark:text-amber-400 bg-amber-500/10">
                        هوية المطعم • Restaurant
                      </Badge>
                    </div>
                    <p className="text-xs text-text-muted mt-1">
                      رفع شعار المطعم أو استبداله أو إزالته. يظهر الشعار ديناميكياً في رأس واجهة المتجر والفواتير.
                    </p>
                  </div>
                </CardHeader>
                <CardContent className="p-5 sm:p-6 space-y-4 text-xs text-right">
                  <div className="flex flex-col sm:flex-row items-center gap-4 p-4 rounded-2xl bg-surface-secondary/60 border border-border">
                    {/* Logo Preview Avatar */}
                    <div className="relative w-20 h-20 rounded-2xl overflow-hidden bg-surface border-2 border-border shadow-xs flex items-center justify-center shrink-0">
                      {formSettings.branding?.logoUrl ? (
                        <Image
                          src={formSettings.branding.logoUrl}
                          alt="شعار المطعم"
                          fill
                          sizes="80px"
                          className="object-cover"
                        />
                      ) : (
                        <div className="w-full h-full bg-primary/10 text-primary flex flex-col items-center justify-center gap-1">
                          <UtensilsCrossed className="w-7 h-7 stroke-[2]" />
                          <span className="text-[9px] font-bold">بدون شعار</span>
                        </div>
                      )}
                    </div>

                    {/* Logo Info and Controls */}
                    <div className="flex-1 space-y-2 text-center sm:text-right">
                      <div>
                        <h4 className="font-bold text-text-primary text-sm">
                          {formSettings.branding?.logoUrl ? "شعار المطعم الحالي" : "لا يوجد شعار مخصص للمطعم"}
                        </h4>
                        <p className="text-2xs text-text-muted">
                          {formSettings.branding?.logoUrl
                            ? "يتم عرض هذا الشعار في رأس المنيو وصفحة الحساب والفاتورة الرقمية."
                            : "في حال عدم رفع شعار، سيتم استخدام الرمز الافتراضي الأنيق للمطعم تلقائياً."}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-1">
                        <Button
                          type="button"
                          variant="primary"
                          size="sm"
                          onClick={() => fileInputRef.current?.click()}
                          className="rounded-xl font-bold gap-1.5 text-xs cursor-pointer"
                        >
                          <Upload className="w-3.5 h-3.5" />
                          <span>{formSettings.branding?.logoUrl ? "استبدال الشعار" : "رفع شعار جديد"}</span>
                        </Button>

                        {formSettings.branding?.logoUrl && (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={handleRemoveLogo}
                            className="rounded-xl font-bold gap-1.5 text-xs text-danger border-danger/30 hover:bg-danger/10 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>إزالة الشعار</span>
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Logo URL alternative input */}
                  <div className="space-y-1">
                    <label className="font-bold text-text-primary block text-2xs">
                      أو أدخل رابط الشعار المباشر (URL):
                    </label>
                    <input
                      type="url"
                      value={formSettings.branding?.logoUrl || ""}
                      onChange={(e) =>
                        setFormSettings((p) =>
                          p
                            ? {
                                ...p,
                                branding: {
                                  ...p.branding,
                                  logoUrl: e.target.value,
                                },
                              }
                            : null
                        )
                      }
                      placeholder="https://example.com/logo.png"
                      className="w-full p-2.5 rounded-xl bg-surface-secondary/50 border border-border text-text-primary font-mono text-2xs"
                    />
                  </div>
                </CardContent>
              </Card>

              {/* SECTION C: RESTAURANT WELCOME MESSAGE (In Menu Header, NOT Splash) */}
              <Card className="border-border/80 bg-surface shadow-xs">
                <CardHeader className="p-5 border-b border-border">
                  <div className="flex items-center gap-2">
                    <CardTitle className="text-base font-black text-text-primary flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-primary" />
                      <span>رسالة الترحيب الخاصة بالمطعم (Restaurant Welcome Message)</span>
                    </CardTitle>
                    <Badge variant="outline" className="text-3xs font-bold border-amber-500/30 text-amber-700 dark:text-amber-400 bg-amber-500/10">
                      رأس قائمة الطعام
                    </Badge>
                  </div>
                  <p className="text-xs text-text-muted mt-1">
                    تظهر هذه الرسالة مباشرة في رأس قائمة الطعام (Menu Header/Hero) ولا تظهر إطلاقاً في شاشة منفصلة.
                  </p>
                </CardHeader>
                <CardContent className="p-5 sm:p-6 space-y-4 text-xs text-right">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="font-bold text-text-primary block">
                        رسالة الترحيب (بالعربية)
                      </label>
                      <input
                        type="text"
                        value={formSettings.branding?.welcomeMessage?.ar ?? "أهلاً بيك، مستنيين طلبك ❤️"}
                        onChange={(e) =>
                          setFormSettings((p) =>
                            p
                              ? {
                                  ...p,
                                  branding: {
                                    ...p.branding,
                                    welcomeMessage: {
                                      ar: e.target.value,
                                      en: p.branding?.welcomeMessage?.en || "Welcome! We're excited to serve you ❤️",
                                    },
                                  },
                                }
                              : null
                          )
                        }
                        placeholder="مثال: أهلاً بيك، مستنيين طلبك ❤️"
                        className="w-full p-2.5 rounded-xl bg-surface-secondary/50 border border-border text-text-primary focus:border-primary text-xs"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="font-bold text-text-primary block">
                        رسالة الترحيب (بالإنجليزية)
                      </label>
                      <input
                        type="text"
                        value={formSettings.branding?.welcomeMessage?.en ?? "Welcome! We're excited to serve you ❤️"}
                        onChange={(e) =>
                          setFormSettings((p) =>
                            p
                              ? {
                                  ...p,
                                  branding: {
                                    ...p.branding,
                                    welcomeMessage: {
                                      ar: p.branding?.welcomeMessage?.ar || "أهلاً بيك، مستنيين طلبك ❤️",
                                      en: e.target.value,
                                    },
                                  },
                                }
                              : null
                          )
                        }
                        placeholder="e.g. Welcome! We're excited to serve you ❤️"
                        className="w-full p-2.5 rounded-xl bg-surface-secondary/50 border border-border text-text-primary focus:border-primary text-xs"
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Bottom Actions Bar */}
              <div className="flex items-center justify-between p-4 rounded-2xl bg-surface border border-border shadow-xs">
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleReset}
                  disabled={!hasUnsavedChanges || isSaving}
                  className="rounded-xl font-bold gap-1.5 text-xs text-text-muted hover:text-danger cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>إلغاء التعديلات</span>
                </Button>

                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handlePreviewSplash}
                    className="rounded-xl font-bold gap-1.5 text-xs text-primary border-primary/30 cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5" />
                    <span>معاينة شاشة البداية</span>
                  </Button>

                  <Button
                    type="button"
                    variant="primary"
                    onClick={handleSave}
                    isLoading={isSaving}
                    disabled={!hasUnsavedChanges}
                    className="rounded-xl font-bold gap-1.5 text-xs px-5 shadow-xs cursor-pointer"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>حفظ التغييرات</span>
                  </Button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 1: RESTAURANT IDENTITY */}
          {activeTab === "identity" && (
            <Card className="border-border/80 bg-surface shadow-xs">
              <CardHeader className="p-5 border-b border-border">
                <CardTitle className="text-base font-black text-text-primary flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-primary" />
                  <span>هوية المطعم والوسائط المرئية</span>
                </CardTitle>
                <p className="text-xs text-text-muted mt-0.5">
                  المسمى الرسمي والشعار وصور الغلاف التي تظهر في رأس قائمة الطعام والصفحات العامة
                </p>
              </CardHeader>
              <CardContent className="p-5 sm:p-6 space-y-4 text-xs text-right">
                {/* Names */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="font-bold text-text-primary block">
                      اسم المطعم (بالعربية) <span className="text-danger">*</span>
                    </label>
                    <input
                      type="text"
                      value={formSettings.restaurantName.ar}
                      onChange={(e) =>
                        setFormSettings((p) =>
                          p
                            ? {
                                ...p,
                                restaurantName: { ...p.restaurantName, ar: e.target.value },
                              }
                            : null
                        )
                      }
                      className="w-full p-2.5 rounded-xl bg-surface-secondary border border-border focus:border-primary text-text-primary outline-hidden"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-text-primary block">
                      اسم المطعم (بالإنجليزية) <span className="text-danger">*</span>
                    </label>
                    <input
                      type="text"
                      value={formSettings.restaurantName.en}
                      onChange={(e) =>
                        setFormSettings((p) =>
                          p
                            ? {
                                ...p,
                                restaurantName: { ...p.restaurantName, en: e.target.value },
                              }
                            : null
                        )
                      }
                      dir="ltr"
                      className="w-full p-2.5 rounded-xl bg-surface-secondary border border-border focus:border-primary text-text-primary outline-hidden"
                    />
                  </div>
                </div>

                {/* Slogan / Tagline */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="font-bold text-text-secondary block">
                      الشعار اللفظي (Slogan / Tagline عربي)
                    </label>
                    <input
                      type="text"
                      value={formSettings.tagline?.ar || ""}
                      onChange={(e) =>
                        setFormSettings((p) =>
                          p
                            ? {
                                ...p,
                                tagline: {
                                  ar: e.target.value,
                                  en: p.tagline?.en || "",
                                },
                              }
                            : null
                        )
                      }
                      className="w-full p-2.5 rounded-xl bg-surface-secondary border border-border focus:border-primary text-text-primary outline-hidden"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-text-secondary block">
                      الشعار اللفظي (بالإنجليزية)
                    </label>
                    <input
                      type="text"
                      value={formSettings.tagline?.en || ""}
                      onChange={(e) =>
                        setFormSettings((p) =>
                          p
                            ? {
                                ...p,
                                tagline: {
                                  ar: p.tagline?.ar || "",
                                  en: e.target.value,
                                },
                              }
                            : null
                        )
                      }
                      dir="ltr"
                      className="w-full p-2.5 rounded-xl bg-surface-secondary border border-border focus:border-primary text-text-primary outline-hidden"
                    />
                  </div>
                </div>

                {/* Descriptions */}
                <div className="space-y-1">
                  <label className="font-bold text-text-secondary block">
                    نبذة ووصف المطعم (بالعربية)
                  </label>
                  <textarea
                    rows={3}
                    value={formSettings.description?.ar || ""}
                    onChange={(e) =>
                      setFormSettings((p) =>
                        p
                          ? {
                              ...p,
                              description: {
                                ar: e.target.value,
                                en: p.description?.en || "",
                              },
                            }
                          : null
                      )
                    }
                    className="w-full p-2.5 rounded-xl bg-surface-secondary border border-border focus:border-primary text-text-primary outline-hidden"
                  />
                </div>

                {/* Logo Image URL & Presets */}
                <div className="space-y-2 pt-3 border-t border-border/60">
                  <label className="font-bold text-text-primary flex items-center justify-between">
                    <span>رابط شعار المطعم (Logo)</span>
                    <span className="text-2xs text-text-muted font-normal">أيقونة أو صورة دائرية</span>
                  </label>

                  <div className="flex items-center gap-3">
                    <div className="relative w-14 h-14 rounded-2xl overflow-hidden bg-surface-secondary border border-border shrink-0">
                      {formSettings.branding?.logoUrl ? (
                        <Image
                          src={formSettings.branding.logoUrl}
                          alt="شعار المطعم"
                          fill
                          sizes="56px"
                          className="object-cover"
                        />
                      ) : (
                        <UtensilsCrossed className="w-6 h-6 text-text-muted m-auto" />
                      )}
                    </div>
                    <input
                      type="url"
                      value={formSettings.branding?.logoUrl || ""}
                      onChange={(e) =>
                        setFormSettings((p) =>
                          p
                            ? {
                                ...p,
                                branding: {
                                  ...p.branding,
                                  logoUrl: e.target.value,
                                },
                              }
                            : null
                        )
                      }
                      placeholder="https://images.unsplash.com/..."
                      dir="ltr"
                      className="flex-1 p-2.5 rounded-xl bg-surface-secondary border border-border focus:border-primary text-text-primary text-2xs outline-hidden"
                    />
                  </div>

                  {/* Logo Presets */}
                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    <span className="text-2xs text-text-muted font-medium flex items-center gap-1">
                      <Sparkles className="w-3 h-3 text-primary" />
                      <span>نماذج شعارات جاهزة:</span>
                    </span>
                    {LOGO_PRESETS.map((preset, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() =>
                          setFormSettings((p) =>
                            p
                              ? {
                                  ...p,
                                  branding: {
                                    ...p.branding,
                                    logoUrl: preset.url,
                                  },
                                }
                              : null
                          )
                        }
                        className="px-2 py-1 rounded-lg text-2xs border border-border bg-surface-secondary hover:bg-surface text-text-secondary cursor-pointer"
                      >
                        {preset.name}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Cover Image URL & Presets */}
                <div className="space-y-2 pt-3 border-t border-border/60">
                  <label className="font-bold text-text-primary flex items-center justify-between">
                    <span>صورة الغلاف والبانر الرئيسي (Cover Banner)</span>
                    <span className="text-2xs text-text-muted font-normal">صورة أفقية عريضة</span>
                  </label>

                  <div className="flex items-center gap-3">
                    <div className="relative w-24 h-14 rounded-xl overflow-hidden bg-surface-secondary border border-border shrink-0">
                      {formSettings.branding?.coverUrl ? (
                        <Image
                          src={formSettings.branding.coverUrl}
                          alt="صورة الغلاف"
                          fill
                          sizes="96px"
                          className="object-cover"
                        />
                      ) : (
                        <Building2 className="w-6 h-6 text-text-muted m-auto" />
                      )}
                    </div>
                    <input
                      type="url"
                      value={formSettings.branding?.coverUrl || ""}
                      onChange={(e) =>
                        setFormSettings((p) =>
                          p
                            ? {
                                ...p,
                                branding: {
                                  ...p.branding,
                                  coverUrl: e.target.value,
                                },
                              }
                            : null
                        )
                      }
                      placeholder="https://images.unsplash.com/..."
                      dir="ltr"
                      className="flex-1 p-2.5 rounded-xl bg-surface-secondary border border-border focus:border-primary text-text-primary text-2xs outline-hidden"
                    />
                  </div>

                  {/* Cover Presets */}
                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    <span className="text-2xs text-text-muted font-medium flex items-center gap-1">
                      <Sparkles className="w-3 h-3 text-primary" />
                      <span>نماذج أغلفة مطعم:</span>
                    </span>
                    {COVER_PRESETS.map((preset, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() =>
                          setFormSettings((p) =>
                            p
                              ? {
                                  ...p,
                                  branding: {
                                    ...p.branding,
                                    coverUrl: preset.url,
                                  },
                                }
                              : null
                          )
                        }
                        className="px-2 py-1 rounded-lg text-2xs border border-border bg-surface-secondary hover:bg-surface text-text-secondary cursor-pointer"
                      >
                        {preset.name}
                      </button>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* TAB 2: CONTACT & LOCATIONS */}
          {activeTab === "contact" && (
            <Card className="border-border/80 bg-surface shadow-xs">
              <CardHeader className="p-5 border-b border-border">
                <CardTitle className="text-base font-black text-text-primary flex items-center gap-2">
                  <Phone className="w-4 h-4 text-primary" />
                  <span>معلومات الاتصال، العناوين وشبكات التواصل</span>
                </CardTitle>
                <p className="text-xs text-text-muted mt-0.5">
                  أرقام الهواتف وخدمة العملاء وروابط قنوات التواصل وموقع الفرع الجغرافي
                </p>
              </CardHeader>
              <CardContent className="p-5 sm:p-6 space-y-4 text-xs text-right">
                {/* Phone & WhatsApp */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="font-bold text-text-primary block">
                      رقم هاتف الاتصال المباشر
                    </label>
                    <input
                      type="text"
                      dir="ltr"
                      value={formSettings.phone}
                      onChange={(e) =>
                        setFormSettings((p) => (p ? { ...p, phone: e.target.value } : null))
                      }
                      className="w-full p-2.5 rounded-xl bg-surface-secondary border border-border focus:border-primary text-text-primary outline-hidden text-right font-mono"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-text-primary block">
                      رقم واتساب خدمة العملاء والطلبات
                    </label>
                    <input
                      type="text"
                      dir="ltr"
                      value={formSettings.whatsapp}
                      onChange={(e) =>
                        setFormSettings((p) => (p ? { ...p, whatsapp: e.target.value } : null))
                      }
                      className="w-full p-2.5 rounded-xl bg-surface-secondary border border-border focus:border-primary text-text-primary outline-hidden text-right font-mono"
                    />
                  </div>
                </div>

                {/* Email & Google Maps */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="font-bold text-text-secondary block">
                      البريد الإلكتروني الرسمي
                    </label>
                    <input
                      type="email"
                      dir="ltr"
                      value={formSettings.email || ""}
                      onChange={(e) =>
                        setFormSettings((p) => (p ? { ...p, email: e.target.value } : null))
                      }
                      placeholder="info@restaurant.sa"
                      className="w-full p-2.5 rounded-xl bg-surface-secondary border border-border focus:border-primary text-text-primary outline-hidden text-right"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-text-secondary block">
                      رابط موقع Google Maps
                    </label>
                    <input
                      type="url"
                      dir="ltr"
                      value={formSettings.googleMapsUrl || ""}
                      onChange={(e) =>
                        setFormSettings((p) =>
                          p ? { ...p, googleMapsUrl: e.target.value } : null
                        )
                      }
                      placeholder="https://maps.google.com/?q=..."
                      className="w-full p-2.5 rounded-xl bg-surface-secondary border border-border focus:border-primary text-text-primary outline-hidden text-right text-2xs"
                    />
                  </div>
                </div>

                {/* Addresses */}
                <div className="space-y-1 pt-2 border-t border-border/60">
                  <label className="font-bold text-text-primary block">
                    العنوان التفصيلي (عربي)
                  </label>
                  <input
                    type="text"
                    value={addressAr}
                    onChange={(e) =>
                      setFormSettings((p) =>
                        p ? { ...p, address: e.target.value } : null
                      )
                    }
                    className="w-full p-2.5 rounded-xl bg-surface-secondary border border-border focus:border-primary text-text-primary outline-hidden"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-text-secondary block">
                    العنوان التفصيلي (إنجليزي)
                  </label>
                  <input
                    type="text"
                    dir="ltr"
                    value={addressEn}
                    onChange={(e) =>
                      setFormSettings((p) =>
                        p ? { ...p, addressEn: e.target.value } : null
                      )
                    }
                    className="w-full p-2.5 rounded-xl bg-surface-secondary border border-border focus:border-primary text-text-primary outline-hidden"
                  />
                </div>

                {/* Social Media Links */}
                <div className="space-y-3 pt-3 border-t border-border/60">
                  <span className="font-bold text-text-primary block">
                    حسابات وروابط شبكات التواصل الاجتماعي
                  </span>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="flex items-center gap-2 p-2 rounded-xl bg-surface-secondary/70 border border-border">
                      <InstagramIcon className="w-4 h-4 text-pink-600 shrink-0" />
                      <input
                        type="url"
                        dir="ltr"
                        value={formSettings.socialLinks?.instagram || ""}
                        onChange={(e) =>
                          setFormSettings((p) =>
                            p
                              ? {
                                  ...p,
                                  socialLinks: {
                                    ...p.socialLinks,
                                    instagram: e.target.value,
                                  },
                                }
                              : null
                          )
                        }
                        placeholder="https://instagram.com/..."
                        className="w-full bg-transparent text-xs text-text-primary outline-hidden"
                      />
                    </div>

                    <div className="flex items-center gap-2 p-2 rounded-xl bg-surface-secondary/70 border border-border">
                      <TwitterIcon className="w-4 h-4 text-blue-500 shrink-0" />
                      <input
                        type="url"
                        dir="ltr"
                        value={formSettings.socialLinks?.twitter || ""}
                        onChange={(e) =>
                          setFormSettings((p) =>
                            p
                              ? {
                                  ...p,
                                  socialLinks: {
                                    ...p.socialLinks,
                                    twitter: e.target.value,
                                  },
                                }
                              : null
                          )
                        }
                        placeholder="https://x.com/..."
                        className="w-full bg-transparent text-xs text-text-primary outline-hidden"
                      />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* TAB 3: WORKING HOURS & DAYS */}
          {activeTab === "hours" && (
            <Card className="border-border/80 bg-surface shadow-xs">
              <CardHeader className="p-5 border-b border-border">
                <CardTitle className="text-base font-black text-text-primary flex items-center gap-2">
                  <Clock className="w-4 h-4 text-primary" />
                  <span>ساعات وأيام العمل والإغلاق المؤقت</span>
                </CardTitle>
                <p className="text-xs text-text-muted mt-0.5">
                  جدول أوقات الفتح والإغلاق اليومية والتحكم في الإغلاق المؤقت الطارئ
                </p>
              </CardHeader>
              <CardContent className="p-5 sm:p-6 space-y-4 text-xs text-right">
                {/* Opening & Closing Times */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="font-bold text-text-primary block">
                      وقت فتح المطعم يومياً <span className="text-danger">*</span>
                    </label>
                    <input
                      type="time"
                      value={formSettings.operatingHours.open}
                      onChange={(e) =>
                        setFormSettings((p) =>
                          p
                            ? {
                                ...p,
                                operatingHours: {
                                  ...p.operatingHours,
                                  open: e.target.value,
                                },
                              }
                            : null
                        )
                      }
                      className="w-full p-2.5 rounded-xl bg-surface-secondary border border-border focus:border-primary text-text-primary font-mono outline-hidden"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-text-primary block">
                      وقت إغلاق المطعم يومياً <span className="text-danger">*</span>
                    </label>
                    <input
                      type="time"
                      value={formSettings.operatingHours.close}
                      onChange={(e) =>
                        setFormSettings((p) =>
                          p
                            ? {
                                ...p,
                                operatingHours: {
                                  ...p.operatingHours,
                                  close: e.target.value,
                                },
                              }
                            : null
                        )
                      }
                      className="w-full p-2.5 rounded-xl bg-surface-secondary border border-border focus:border-primary text-text-primary font-mono outline-hidden"
                    />
                  </div>
                </div>

                {/* Closed Days Picker */}
                <div className="space-y-2 pt-2 border-t border-border/60">
                  <label className="font-bold text-text-primary block">
                    أيام العطلة والإغلاق الأسبوعي (إن وجدت)
                  </label>
                  <p className="text-2xs text-text-muted">
                    انقر على اليوم لتحديده كيوم إغلاق لا يستقبل فيه المطعم أي طلبات:
                  </p>
                  <div className="flex flex-wrap gap-2 pt-1">
                    {WEEK_DAYS.map((day) => {
                      const isClosed = (
                        formSettings.operatingHours.closedDays || []
                      ).includes(day);
                      return (
                        <button
                          key={day}
                          type="button"
                          onClick={() => toggleClosedDay(day)}
                          className={`px-3 py-1.5 rounded-xl text-2xs font-bold border transition-colors cursor-pointer flex items-center gap-1.5 ${
                            isClosed
                              ? "bg-danger text-white border-danger"
                              : "bg-surface-secondary text-text-secondary border-border hover:bg-surface"
                          }`}
                        >
                          {isClosed ? "مغلق: " : ""}
                          <span>{day}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Temporary Closure Emergency Banner Switch */}
                <div className="space-y-3 pt-3 border-t border-border/60">
                  <label className="flex items-center gap-3 p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formSettings.operatingHours.isTemporarilyClosed || false}
                      onChange={(e) =>
                        setFormSettings((p) =>
                          p
                            ? {
                                ...p,
                                operatingHours: {
                                  ...p.operatingHours,
                                  isTemporarilyClosed: e.target.checked,
                                },
                              }
                            : null
                        )
                      }
                      className="w-4 h-4 rounded text-danger focus:ring-danger cursor-pointer"
                    />
                    <div>
                      <span className="font-bold text-amber-800 dark:text-amber-400 block">
                        تفعيل الإغلاق المؤقت الطارئ للمطعم
                      </span>
                      <span className="text-2xs text-text-secondary">
                        يتم حجب استقبال الطلبات فوراً مع إظهار رسالة توضيحية للزبائن (مثال: صيانة دورية، استراحة صلاة)
                      </span>
                    </div>
                  </label>

                  {formSettings.operatingHours.isTemporarilyClosed && (
                    <div className="space-y-1 animate-fade-in">
                      <label className="font-bold text-text-secondary block">
                        رسالة سبب الإغلاق المؤقت (ستظهر بوضوح في المنيو للزبائن)
                      </label>
                      <input
                        type="text"
                        value={formSettings.operatingHours.temporaryClosureReason || ""}
                        onChange={(e) =>
                          setFormSettings((p) =>
                            p
                              ? {
                                  ...p,
                                  operatingHours: {
                                    ...p.operatingHours,
                                    temporaryClosureReason: e.target.value,
                                  },
                                }
                              : null
                          )
                        }
                        placeholder="مثال: المطعم مغلق مؤقتاً لصيانة خطوط الغاز ونعاود استقبالكم الساعة 04:00 عصراً."
                        className="w-full p-2.5 rounded-xl bg-surface-secondary border border-border focus:border-primary text-text-primary outline-hidden"
                      />
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {/* TAB 4: ORDERING SETTINGS */}
          {activeTab === "ordering" && (
            <Card className="border-border/80 bg-surface shadow-xs">
              <CardHeader className="p-5 border-b border-border">
                <CardTitle className="text-base font-black text-text-primary flex items-center gap-2">
                  <ShoppingBag className="w-4 h-4 text-primary" />
                  <span>إعدادات قنوات وسير الطلبات</span>
                </CardTitle>
                <p className="text-xs text-text-muted mt-0.5">
                  تحديد القنوات المسموحة، استقبال الطلبات اللحظي، وأوقات التحضير المعتمدة
                </p>
              </CardHeader>
              <CardContent className="p-5 sm:p-6 space-y-4 text-xs text-right">
                {/* Master Switch: Receiving Orders */}
                <label className="flex items-center gap-3 p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formSettings.orderingSettings.isAcceptingOrders}
                    onChange={(e) =>
                      setFormSettings((p) =>
                        p
                          ? {
                              ...p,
                              orderingSettings: {
                                ...p.orderingSettings,
                                isAcceptingOrders: e.target.checked,
                              },
                            }
                          : null
                      )
                    }
                    className="w-5 h-5 rounded text-primary focus:ring-primary cursor-pointer"
                  />
                  <div>
                    <span className="font-bold text-emerald-800 dark:text-emerald-400 text-sm block">
                      استقبال الطلبات المباشرة نشط الآن
                    </span>
                    <span className="text-2xs text-text-secondary">
                      عند إيقاف هذا الخيار، سيتمكن الزبائن من تصفح المنيو فقط دون إمكانية إرسال أو دفع أي طلبات.
                    </span>
                  </div>
                </label>

                {/* Channels Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-border/60">
                  <label className="flex items-center gap-2.5 p-3 rounded-xl bg-surface-secondary/70 border border-border cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formSettings.orderingSettings.enableDineIn}
                      onChange={(e) =>
                        setFormSettings((p) =>
                          p
                            ? {
                                ...p,
                                orderingSettings: {
                                  ...p.orderingSettings,
                                  enableDineIn: e.target.checked,
                                },
                              }
                            : null
                        )
                      }
                      className="w-4 h-4 rounded text-primary focus:ring-primary cursor-pointer"
                    />
                    <div>
                      <span className="font-bold text-text-primary block">طلبات الصالة (Dine-in)</span>
                      <span className="text-2xs text-text-muted">الطلب من الطاولات عبر QR</span>
                    </div>
                  </label>

                  <label className="flex items-center gap-2.5 p-3 rounded-xl bg-surface-secondary/70 border border-border cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formSettings.orderingSettings.enableTakeaway}
                      onChange={(e) =>
                        setFormSettings((p) =>
                          p
                            ? {
                                ...p,
                                orderingSettings: {
                                  ...p.orderingSettings,
                                  enableTakeaway: e.target.checked,
                                },
                              }
                            : null
                        )
                      }
                      className="w-4 h-4 rounded text-primary focus:ring-primary cursor-pointer"
                    />
                    <div>
                      <span className="font-bold text-text-primary block">استلام سفري (Takeaway)</span>
                      <span className="text-2xs text-text-muted">الطلب المسبق والاستلام من الفرع</span>
                    </div>
                  </label>

                  <label className="flex items-center gap-2.5 p-3 rounded-xl bg-surface-secondary/70 border border-border cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formSettings.orderingSettings.enableDelivery}
                      onChange={(e) =>
                        setFormSettings((p) =>
                          p
                            ? {
                                ...p,
                                orderingSettings: {
                                  ...p.orderingSettings,
                                  enableDelivery: e.target.checked,
                                },
                              }
                            : null
                        )
                      }
                      className="w-4 h-4 rounded text-primary focus:ring-primary cursor-pointer"
                    />
                    <div>
                      <span className="font-bold text-text-primary flex items-center gap-1.5">
                        <span>توصيل منزلي</span>
                        <Badge variant="outline" className="text-3xs py-0 px-1 text-primary border-primary">
                          مستقبلاً
                        </Badge>
                      </span>
                      <span className="text-2xs text-text-muted">ربط مع مناديب التوصيل</span>
                    </div>
                  </label>
                </div>

                {/* Prep Time & Min Order */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-border/60">
                  <div className="space-y-1">
                    <label className="font-bold text-text-primary block">
                      متوسط وقت التحضير التقديري (بالدقائق)
                    </label>
                    <input
                      type="number"
                      min={1}
                      value={formSettings.orderingSettings.estimatedPrepTimeMinutes}
                      onChange={(e) =>
                        setFormSettings((p) =>
                          p
                            ? {
                                ...p,
                                orderingSettings: {
                                  ...p.orderingSettings,
                                  estimatedPrepTimeMinutes: Number(e.target.value),
                                },
                              }
                            : null
                        )
                      }
                      className="w-full p-2.5 rounded-xl bg-surface-secondary border border-border focus:border-primary text-text-primary font-mono outline-hidden"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-text-primary block">
                      الحد الأدنى لقيمة الطلب (ج.م)
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={formSettings.orderingSettings.minOrderValue}
                      onChange={(e) =>
                        setFormSettings((p) =>
                          p
                            ? {
                                ...p,
                                orderingSettings: {
                                  ...p.orderingSettings,
                                  minOrderValue: Number(e.target.value),
                                },
                              }
                            : null
                        )
                      }
                      className="w-full p-2.5 rounded-xl bg-surface-secondary border border-border focus:border-primary text-text-primary font-mono outline-hidden"
                    />
                  </div>
                </div>

                {/* Financial Rates Overview */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-border/60">
                  <div className="space-y-1">
                    <label className="font-bold text-text-secondary block">
                      نسبة ضريبة القيمة المضافة المعمول بها (%)
                    </label>
                    <input
                      type="number"
                      value={formSettings.taxRate}
                      disabled
                      className="w-full p-2.5 rounded-xl bg-surface-secondary/50 border border-border text-text-muted font-mono"
                    />
                    <span className="text-2xs text-text-muted">محددة بنسبة 14% طبقاً لمصلحة الضرائب المصرية</span>
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-text-secondary block">
                      رسوم الخدمة الثابتة (ج.م)
                    </label>
                    <input
                      type="number"
                      value={formSettings.serviceFeeFixed}
                      disabled
                      className="w-full p-2.5 rounded-xl bg-surface-secondary/50 border border-border text-text-muted font-mono"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Right Column: Live Header & Operational Status Preview (4 cols) */}
        <div className="lg:col-span-4 lg:sticky lg:top-20 space-y-4">
          <Card className="border-border/80 bg-surface shadow-xs overflow-hidden">
            <CardHeader className="p-4 border-b border-border flex flex-row items-center justify-between">
              <CardTitle className="text-xs font-bold text-text-primary flex items-center gap-1.5">
                <Eye className="w-3.5 h-3.5 text-primary" />
                <span>معاينة واجهة المتجر (Live Preview)</span>
              </CardTitle>

              <div className="flex items-center rounded-lg border border-border p-0.5 bg-surface-secondary text-2xs font-bold">
                <button
                  type="button"
                  onClick={() => setPreviewLanguage("ar")}
                  className={`px-2 py-0.5 rounded-md cursor-pointer ${
                    previewLanguage === "ar" ? "bg-primary text-white" : "text-text-muted"
                  }`}
                >
                  عربي
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewLanguage("en")}
                  className={`px-2 py-0.5 rounded-md cursor-pointer ${
                    previewLanguage === "en" ? "bg-primary text-white" : "text-text-muted"
                  }`}
                >
                  EN
                </button>
              </div>
            </CardHeader>
            <CardContent className="p-4 space-y-3">
              {/* Restaurant Header Live Card */}
              <div className="rounded-2xl border border-border overflow-hidden bg-surface shadow-subtle group">
                {/* Cover Banner */}
                <div className="relative h-28 w-full bg-surface-secondary">
                  {formSettings.branding?.coverUrl ? (
                    <Image
                      src={formSettings.branding.coverUrl}
                      alt="غلاف المطعم"
                      fill
                      sizes="350px"
                      className="object-cover"
                    />
                  ) : (
                    <Building2 className="w-8 h-8 text-text-muted m-auto" />
                  )}

                  {/* Logo overlay */}
                  <div className="absolute -bottom-5 right-4 w-12 h-12 rounded-2xl overflow-hidden border-2 border-surface bg-surface shadow-md">
                    {formSettings.branding?.logoUrl ? (
                      <Image
                        src={formSettings.branding.logoUrl}
                        alt="الشعار"
                        fill
                        sizes="48px"
                        className="object-cover"
                      />
                    ) : (
                      <UtensilsCrossed className="w-5 h-5 text-text-muted m-auto" />
                    )}
                  </div>
                </div>

                {/* Details */}
                <div className="pt-7 p-4 space-y-2 text-right">
                  <h3 className="font-black text-sm text-text-primary">
                    {previewLanguage === "ar"
                      ? formSettings.restaurantName.ar
                      : formSettings.restaurantName.en}
                  </h3>

                  <p className="text-2xs text-text-secondary line-clamp-2">
                    {previewLanguage === "ar"
                      ? formSettings.tagline?.ar || formSettings.description?.ar
                      : formSettings.tagline?.en || formSettings.description?.en}
                  </p>

                  {/* Restaurant Welcome Message Preview */}
                  {(formSettings.branding?.welcomeMessage?.ar ||
                    formSettings.branding?.welcomeMessage?.en) && (
                    <div className="pt-2 border-t border-border/60">
                      <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-900 dark:text-amber-200 text-3xs font-bold flex items-center gap-1.5">
                        <span>❤️</span>
                        <span className="line-clamp-1">
                          {previewLanguage === "ar"
                            ? (formSettings.branding.welcomeMessage.ar || "أهلاً بيك، مستنيين طلبك ❤️")
                            : (formSettings.branding.welcomeMessage.en || "Welcome! We're excited to serve you ❤️")}
                        </span>
                      </div>
                    </div>
                  )}

                  {/* Operating Status Pill */}
                  <div className="pt-2 flex items-center justify-between border-t border-border/60 text-2xs">
                    {formSettings.operatingHours.isTemporarilyClosed ? (
                      <Badge variant="danger" className="text-3xs">
                        مغلق مؤقتاً
                      </Badge>
                    ) : formSettings.orderingSettings.isAcceptingOrders ? (
                      <Badge variant="success" className="text-3xs">
                        مفتوح ويستقبل الطلبات
                      </Badge>
                    ) : (
                      <Badge variant="warning" className="text-3xs">
                        تصفح المنيو فقط
                      </Badge>
                    )}

                    <span className="text-text-muted font-mono">
                      {formSettings.operatingHours.open} - {formSettings.operatingHours.close}
                    </span>
                  </div>
                </div>
              </div>

              {/* Channels summary */}
              <div className="p-3.5 rounded-xl bg-surface-secondary/50 border border-border space-y-1.5 text-2xs">
                <span className="font-bold text-text-primary block">
                  القنوات الفعالة للزبائن:
                </span>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {formSettings.orderingSettings.enableDineIn && (
                    <span className="px-2 py-0.5 rounded-md bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 font-bold">
                      طاولات الصالة
                    </span>
                  )}
                  {formSettings.orderingSettings.enableTakeaway && (
                    <span className="px-2 py-0.5 rounded-md bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 font-bold">
                      استلام سفري
                    </span>
                  )}
                  {formSettings.orderingSettings.enableDelivery && (
                    <span className="px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 font-bold">
                      توصيل
                    </span>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Platform Splash Live Preview Modal/Overlay */}
      {isPreviewingSplash && (
        <PlatformSplashScreen
          forcePreview={true}
          onPreviewClose={() => setIsPreviewingSplash(false)}
        />
      )}
    </div>
  );
}
