"use client";

import React, { useState, useEffect, useMemo } from "react";
import Image from "next/image";
import {
  Palette,
  Check,
  RotateCcw,
  Save,
  X,
  Smartphone,
  Tablet,
  Monitor,
  Sun,
  Moon,
  Sparkles,
  ShoppingBag,
  Flame,
  Tag,
  ShieldCheck,
  AlertTriangle,
  Eye,
  CheckCircle2,
  Search,
  Home,
  UtensilsCrossed,
  Clock,
  MoreHorizontal,
  Sliders,
  ExternalLink,
  ChevronLeft,
  ArrowRight,
} from "lucide-react";
import {
  ALL_THEMES,
  THEME_WARM_CLASSIC,
  RestaurantTheme,
  generateThemeCssVariables,
  evaluateColorContrast,
} from "@/design-system/themes";
import {
  loadSavedThemeConfig,
  saveThemeConfig,
  resetThemeConfig,
  SavedThemeConfig,
} from "@/lib/services/theme-service";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import Link from "next/link";

// Category badges styling
const CATEGORY_LABELS: Record<string, { ar: string; color: string }> = {
  warm: {
    ar: "دافئ وأصيل",
    color: "bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/20",
  },
  coastal: {
    ar: "ساحلي ومنعش",
    color: "bg-cyan-500/10 text-cyan-700 dark:text-cyan-300 border-cyan-500/20",
  },
  nature: {
    ar: "طبيعي وعضوي",
    color: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/20",
  },
  classic: {
    ar: "كلاسيك فاخر",
    color: "bg-stone-500/10 text-stone-700 dark:text-stone-300 border-stone-500/20",
  },
  vibrant: {
    ar: "حيوي وعصري",
    color: "bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-500/20",
  },
  luxury: {
    ar: "ملكي وفاخر",
    color: "bg-purple-500/10 text-purple-700 dark:text-purple-300 border-purple-500/20",
  },
  modern: {
    ar: "عصري ومودرن",
    color: "bg-blue-500/10 text-blue-700 dark:text-blue-300 border-blue-500/20",
  },
};

export function AdminThemeStudioView() {
  const { showToast } = useToast();

  // Active configuration in Theme Studio
  const [selectedThemeId, setSelectedThemeId] = useState<string>("warm-classic");
  const [selectedMode, setSelectedMode] = useState<"light" | "dark">("light");
  const [selectedAccentId, setSelectedAccentId] = useState<string>("amber-classic");
  const [customAccentHex, setCustomAccentHex] = useState<string>("#d97706");
  const [isCustomColorActive, setIsCustomColorActive] = useState<boolean>(false);
  const [themeFilterCategory, setThemeFilterCategory] = useState<string>("all");

  // Device Viewport for Live Preview
  const [previewDevice, setPreviewDevice] = useState<"mobile" | "tablet" | "desktop">("mobile");

  // State management
  const [savedConfig, setSavedConfig] = useState<SavedThemeConfig | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  // Initialize from saved configuration
  useEffect(() => {
    loadSavedThemeConfig().then((config) => {
      setSavedConfig(config);
      const themeId = config.themeId === "classic" ? "warm-classic" : config.themeId || "warm-classic";
      setSelectedThemeId(themeId);
      setSelectedMode(config.mode || "light");
      if (config.accentHex) {
        setCustomAccentHex(config.accentHex);
        if (config.accentId) {
          setSelectedAccentId(config.accentId);
          setIsCustomColorActive(false);
        } else {
          setIsCustomColorActive(true);
        }
      }
    });
  }, []);

  // Current active theme object
  const currentTheme = useMemo(() => {
    return (
      ALL_THEMES.find((t) => t.id === selectedThemeId) ||
      ALL_THEMES.find((t) => t.id === "warm-classic") ||
      THEME_WARM_CLASSIC
    );
  }, [selectedThemeId]);

  // Filtered themes
  const filteredThemes = useMemo(() => {
    if (themeFilterCategory === "all") return ALL_THEMES;
    return ALL_THEMES.filter((t) => t.category === themeFilterCategory);
  }, [themeFilterCategory]);

  // Active accent color hex
  const activeAccentHex = useMemo(() => {
    if (isCustomColorActive) return customAccentHex;
    const found = currentTheme.accents.find((a) => a.id === selectedAccentId);
    return found ? found.hex : customAccentHex;
  }, [isCustomColorActive, customAccentHex, currentTheme, selectedAccentId]);

  // Generated CSS Variables for Live Preview
  const previewCssVars = useMemo(() => {
    return generateThemeCssVariables(currentTheme, selectedMode, activeAccentHex);
  }, [currentTheme, selectedMode, activeAccentHex]);

  // Contrast Ratio & Readability Evaluation
  const contrastEvaluation = useMemo(() => {
    const palette = selectedMode === "light" ? currentTheme.light : currentTheme.dark;
    return evaluateColorContrast(palette.textPrimary, activeAccentHex);
  }, [currentTheme, selectedMode, activeAccentHex]);

  // Check if there are unsaved changes
  const hasUnsavedChanges = useMemo(() => {
    if (!savedConfig) return false;
    const currentSavedTheme = savedConfig.themeId === "classic" ? "warm-classic" : savedConfig.themeId;
    const sameTheme = currentSavedTheme === selectedThemeId;
    const sameMode = savedConfig.mode === selectedMode;
    const sameAccent = isCustomColorActive
      ? savedConfig.accentHex === customAccentHex && !savedConfig.accentId
      : (savedConfig.accentId === selectedAccentId || savedConfig.accentHex === activeAccentHex);
    return !(sameTheme && sameMode && sameAccent);
  }, [savedConfig, selectedThemeId, selectedMode, selectedAccentId, isCustomColorActive, customAccentHex, activeAccentHex]);

  // Select a Theme
  const handleSelectTheme = (theme: RestaurantTheme) => {
    setSelectedThemeId(theme.id);
    if (theme.id === "mocha-house") {
      const accent = (selectedMode === "dark" && theme.accents.find((item) => item.id === "sweet-crema")) || theme.accents[0];
      setSelectedAccentId(accent.id);
      setCustomAccentHex(accent.hex);
      setIsCustomColorActive(false);
      return;
    }
    // Reset to theme's first default accent
    if (theme.accents.length > 0 && !isCustomColorActive) {
      setSelectedAccentId(theme.accents[0].id);
      setCustomAccentHex(theme.accents[0].hex);
    }
  };

  // Select an Accent preset
  const handleSelectAccent = (accent: { id: string; hex: string }) => {
    setSelectedAccentId(accent.id);
    setCustomAccentHex(accent.hex);
    setIsCustomColorActive(false);
  };

  // Handle Custom Hex Change
  const handleCustomHexChange = (hex: string) => {
    setCustomAccentHex(hex);
    setIsCustomColorActive(true);
  };

  // Cancel Changes and Revert to Saved
  const handleCancelChanges = () => {
    if (!savedConfig) return;
    const themeId = savedConfig.themeId === "classic" ? "warm-classic" : savedConfig.themeId || "warm-classic";
    setSelectedThemeId(themeId);
    setSelectedMode(savedConfig.mode || "light");
    if (savedConfig.accentHex) {
      setCustomAccentHex(savedConfig.accentHex);
      if (savedConfig.accentId) {
        setSelectedAccentId(savedConfig.accentId);
        setIsCustomColorActive(false);
      } else {
        setIsCustomColorActive(true);
      }
    }
    showToast({
      title: "تم إلغاء التغييرات",
      description: "تمت استعادة الإعدادات المحفوظة مسبقاً بنجاح.",
      type: "info",
    });
  };

  // Save and Apply Theme Globally
  const handleSaveTheme = async () => {
    setIsSaving(true);
    const newConfig: SavedThemeConfig = {
      themeId: selectedThemeId,
      mode: selectedMode,
      accentHex: activeAccentHex,
      accentId: isCustomColorActive ? undefined : selectedAccentId,
    };

    try {
    const res = await saveThemeConfig(newConfig);
    if (res.success) {
      setSavedConfig(res.config);
      showToast({
        title: "تم حفظ وتطبيق الثيم بنجاح!",
        description: `تم اعتماد ثيم "${currentTheme.name.ar}" وتطبيقه على كافة واجهات الزبائن والمنيو.`,
        type: "success",
      });
    }
    } catch {
      showToast({ title: "تعذّر حفظ الهوية", type: "error" });
    } finally {
      setIsSaving(false);
    }
  };

  // Reset to Default Warm Premium
  const handleReset = async () => {
    if (!confirm("هل أنت متأكد من استعادة ثيم Warm Premium الافتراضي المعتمد؟")) {
      return;
    }
    const def = await resetThemeConfig();
    setSavedConfig(def);
    setSelectedThemeId(def.themeId);
    setSelectedMode(def.mode);
    setSelectedAccentId(def.accentId || "amber-classic");
    setCustomAccentHex(def.accentHex || "#d97706");
    setIsCustomColorActive(false);

    showToast({
      title: "تمت استعادة الثيم الافتراضي",
      description: "تمت العودة إلى هوية Warm Premium الرسمية.",
      type: "info",
    });
  };

  // Saved theme name helper
  const savedThemeName = useMemo(() => {
    if (!savedConfig) return "كلاسيك دافئ (سفرة الأصالة)";
    const found = ALL_THEMES.find((t) => t.id === savedConfig.themeId);
    return found ? found.name.ar : "كلاسيك دافئ (سفرة الأصالة)";
  }, [savedConfig]);

  return (
    <div className="space-y-6 pb-20 max-w-7xl mx-auto text-start">
      {/* 1. Executive Modern Header Banner */}
      <div className="rounded-3xl border border-border/80 bg-surface shadow-xs relative overflow-hidden p-5 sm:p-7">
        {/* Ambient Decorative Glow */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-primary/8 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-accent/5 rounded-full blur-2xl pointer-events-none -ml-16 -mb-16" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          {/* Title & Description */}
          <div className="space-y-2.5 max-w-2xl">
            <div className="flex items-center gap-3 flex-wrap">
              <div className="w-12 h-12 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shadow-xs shrink-0">
                <Palette className="w-6 h-6 stroke-[2.2]" />
              </div>
              <div>
                <div className="flex items-center gap-2.5 flex-wrap">
                  <h1 className="text-xl sm:text-2xl font-black text-text-primary tracking-tight">
                    استوديو تخصيص الثيمات والمظهر
                  </h1>
                  <span className="text-[11px] font-mono font-bold text-primary bg-primary/10 px-2.5 py-0.5 rounded-full border border-primary/25">
                    Theme Studio
                  </span>
                  <Badge variant="outline" className="text-[11px] text-text-secondary font-bold border-border bg-surface-secondary/60">
                    {ALL_THEMES.length} ثيمات • 100+ لون تمييز
                  </Badge>
                </div>
                <p className="text-xs sm:text-sm text-text-muted mt-1 leading-relaxed">
                  خصص هوية ومظهر قائمة الطعام الرقمية وسلة الزبائن بالكامل دون أي تعديل في الكود البرمجي مع معاينة حية لحظية.
                </p>
              </div>
            </div>
          </div>

          {/* Action Buttons Toolbar */}
          <div className="flex items-center gap-2.5 flex-wrap shrink-0">
            {hasUnsavedChanges && (
              <Button
                variant="outline"
                size="sm"
                onClick={handleCancelChanges}
                className="text-xs text-danger hover:bg-danger-subtle/40 border-danger/30 gap-1.5 h-10 px-4 rounded-xl cursor-pointer transition-all"
                title="إلغاء المعاينة والرجوع للإعدادات المحفوظة"
              >
                <X className="w-4 h-4" />
                <span>إلغاء التعديلات</span>
              </Button>
            )}

            <Button
              variant="outline"
              size="sm"
              onClick={handleReset}
              className="text-xs font-semibold text-text-secondary hover:text-text-primary border-border bg-surface hover:bg-surface-secondary gap-2 h-10 px-4 rounded-xl shadow-2xs cursor-pointer transition-all"
              title="استعادة هوية Warm Premium الافتراضية"
            >
              <RotateCcw className="w-3.5 h-3.5 text-text-muted" />
              <span>استعادة الافتراضي</span>
            </Button>

            <Button
              size="sm"
              onClick={handleSaveTheme}
              disabled={isSaving}
              className="bg-primary hover:bg-primary-hover text-white text-xs font-bold gap-2 h-10 px-5 rounded-xl shadow-sm transition-all active:scale-[0.98] cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>{isSaving ? "جاري الحفظ والتطبيق..." : "حفظ وتطبيق الثيم على المنيو"}</span>
            </Button>
          </div>
        </div>

        {/* Status Strip inside Header */}
        <div className="mt-5 pt-4 border-t border-border/70 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2.5 text-text-secondary flex-wrap">
            <span className="flex h-2.5 w-2.5 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-success opacity-75" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-success" />
            </span>
            <span className="text-text-muted">الثيم المعتمد حالياً في المنيو:</span>
            <strong className="text-text-primary font-bold bg-surface-secondary/70 px-2.5 py-0.5 rounded-lg border border-border/80">
              {savedThemeName}
            </strong>
            <span className="text-text-muted font-mono text-[11px]">
              ({savedConfig?.mode === "dark" ? "الوضع الداكن" : "الوضع الفاتح"})
            </span>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/menu"
              target="_blank"
              className="inline-flex items-center gap-1.5 text-primary hover:underline font-bold text-xs"
            >
              <span>فتح المنيو الحي للزبائن</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>

            {hasUnsavedChanges && (
              <div className="inline-flex items-center gap-1.5 text-amber-600 dark:text-amber-400 font-bold bg-amber-500/10 px-3 py-1 rounded-lg border border-amber-500/25 animate-pulse text-xs">
                <Sparkles className="w-3.5 h-3.5" />
                <span>تعديلات قيد المعاينة الحية</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 2. Main Two-Column Layout: Themes Controls & Live Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Controls Column (7 cols on Desktop) */}
        <div className="lg:col-span-7 space-y-6">
          {/* A. 10 Independent Themes Gallery */}
          <Card className="bg-surface border-border shadow-xs overflow-hidden rounded-3xl">
            <CardHeader className="p-4 sm:p-6 border-b border-border bg-surface-secondary/30">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <CardTitle className="text-base sm:text-lg font-black text-text-primary flex items-center gap-2.5">
                    <span className="w-7 h-7 rounded-xl bg-primary text-white flex items-center justify-center text-xs font-black shadow-xs">
                      1
                    </span>
                    <span>اختر ثيم المطعم</span>
                    <span className="text-xs font-normal text-text-muted">
                      ({ALL_THEMES.length} ثيم متاح)
                    </span>
                  </CardTitle>
                  <p className="text-xs text-text-muted leading-relaxed">
                    انقر على أي ثيم لمعاينته فورياً في شاشة المعاينة دون حفظ مسبق
                  </p>
                </div>

                {/* Light / Dark Mode Toggle with Sleek Sliding Switch */}
                <div className="inline-flex items-center bg-surface p-1 rounded-2xl border border-border shrink-0 self-start sm:self-auto shadow-2xs">
                  <button
                    type="button"
                    onClick={() => setSelectedMode("light")}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all duration-200 ${
                      selectedMode === "light"
                        ? "bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-500/30 shadow-2xs"
                        : "text-text-muted hover:text-text-primary"
                    }`}
                    title="الوضع الفاتح"
                  >
                    <Sun className="w-4 h-4 text-amber-500" />
                    <span>فاتح</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedMode("dark")}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all duration-200 ${
                      selectedMode === "dark"
                        ? "bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border border-indigo-500/30 shadow-2xs"
                        : "text-text-muted hover:text-text-primary"
                    }`}
                    title="الوضع الداكن"
                  >
                    <Moon className="w-4 h-4 text-indigo-400" />
                    <span>داكن</span>
                  </button>
                </div>
              </div>

              {/* Theme Category Quick Filter Pills */}
              <div className="flex items-center gap-2 pt-3 overflow-x-auto scrollbar-none">
                <button
                  type="button"
                  onClick={() => setThemeFilterCategory("all")}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                    themeFilterCategory === "all"
                      ? "bg-primary text-white shadow-2xs"
                      : "bg-surface text-text-muted hover:text-text-primary border border-border hover:bg-surface-secondary/50"
                  }`}
                >
                  جميع الثيمات ({ALL_THEMES.length})
                </button>
                {Object.entries(CATEGORY_LABELS).map(([catKey, catMeta]) => {
                  const count = ALL_THEMES.filter((t) => t.category === catKey).length;
                  if (count === 0) return null;
                  const isActive = themeFilterCategory === catKey;
                  return (
                    <button
                      key={catKey}
                      type="button"
                      onClick={() => setThemeFilterCategory(catKey)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                        isActive
                          ? "bg-primary text-white shadow-2xs"
                          : "bg-surface text-text-muted hover:text-text-primary border border-border hover:bg-surface-secondary/50"
                      }`}
                    >
                      <span>{catMeta.ar}</span>
                      <span className="opacity-70 font-mono text-[10px]">({count})</span>
                    </button>
                  );
                })}
              </div>
            </CardHeader>

            <CardContent className="p-4 sm:p-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {filteredThemes.map((theme) => {
                  const isSelectedForPreview = theme.id === selectedThemeId;
                  const isActiveSavedTheme =
                    savedConfig &&
                    (savedConfig.themeId === theme.id ||
                      (savedConfig.themeId === "classic" && theme.id === "warm-classic"));
                  const palette = selectedMode === "light" ? theme.light : theme.dark;
                  const categoryInfo = CATEGORY_LABELS[theme.category] || {
                    ar: "عام",
                    color: "bg-surface-secondary text-text-muted",
                  };

                  return (
                    <div
                      key={theme.id}
                      onClick={() => handleSelectTheme(theme)}
                      className={`group relative rounded-2xl border p-4 sm:p-4.5 text-start transition-all duration-200 cursor-pointer overflow-hidden flex flex-col justify-between ${
                        isSelectedForPreview
                          ? "border-primary bg-primary/[0.04] shadow-md ring-2 ring-primary/25 -translate-y-0.5"
                          : "border-border bg-surface hover:border-primary/50 hover:bg-surface-secondary/30 hover:shadow-2xs"
                      }`}
                    >
                      {/* Top Header: Connected Palette Strip Showcase + Category Badge */}
                      <div className="flex items-center justify-between gap-2.5 mb-3">
                        {/* Segmented Palette Bar */}
                        <div className="flex items-center gap-1 p-1 rounded-xl bg-surface-secondary/70 border border-border/80 shadow-2xs">
                          <span
                            className="w-4 h-4 rounded-full border border-black/10 shadow-2xs transition-transform group-hover:scale-110"
                            style={{ backgroundColor: palette.primary }}
                            title={`الأساسي: ${palette.primary}`}
                          />
                          <span
                            className="w-4 h-4 rounded-full border border-black/10 shadow-2xs transition-transform group-hover:scale-110"
                            style={{ backgroundColor: palette.accent }}
                            title={`التمييز: ${palette.accent}`}
                          />
                          <span
                            className="w-4 h-4 rounded-full border border-black/10 shadow-2xs transition-transform group-hover:scale-110"
                            style={{ backgroundColor: palette.surface }}
                            title={`البطاقات: ${palette.surface}`}
                          />
                          <span
                            className="w-4 h-4 rounded-full border border-black/10 shadow-2xs transition-transform group-hover:scale-110"
                            style={{ backgroundColor: palette.background }}
                            title={`الخلفية: ${palette.background}`}
                          />
                        </div>

                        <span
                          className={`text-[10px] font-bold px-2.5 py-0.5 rounded-lg border shrink-0 ${categoryInfo.color}`}
                        >
                          {categoryInfo.ar}
                        </span>
                      </div>

                      {/* Title & Description Section */}
                      <div className="space-y-1.5 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <h4 className="font-black text-sm text-text-primary group-hover:text-primary transition-colors">
                                {theme.name.ar}
                              </h4>
                              {isSelectedForPreview && (
                                <span className="w-4 h-4 rounded-full bg-primary text-white flex items-center justify-center shrink-0 shadow-2xs">
                                  <Check className="w-2.5 h-2.5 stroke-[3]" />
                                </span>
                              )}
                            </div>
                            <span className="text-[11px] text-text-muted font-mono block mt-0.5" dir="ltr">
                              {theme.name.en}
                            </span>
                          </div>
                        </div>

                        <p className="text-xs text-text-muted line-clamp-2 leading-relaxed pt-1">
                          {theme.description.ar}
                        </p>
                      </div>

                      {/* Card Footer: Live Status or Select Prompt */}
                      <div className="pt-3 mt-3 border-t border-border/60 flex items-center justify-between text-xs">
                        {isActiveSavedTheme ? (
                          <span className="text-[11px] font-bold text-success flex items-center gap-1 bg-success-subtle px-2 py-0.5 rounded-md border border-success/20">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>المعتمد حالياً في المنيو</span>
                          </span>
                        ) : isSelectedForPreview ? (
                          <span className="text-[11px] font-bold text-primary flex items-center gap-1">
                            <Eye className="w-3.5 h-3.5" />
                            <span>معروض في المعاينة الحية</span>
                          </span>
                        ) : (
                          <span className="text-[11px] text-text-muted group-hover:text-text-secondary transition-colors">
                            انقر لتجربة الثيم
                          </span>
                        )}

                        <span className="text-[11px] text-primary font-bold flex items-center gap-0.5 group-hover:-translate-x-0.5 transition-transform">
                          <span>معاينة</span>
                          <ChevronLeft className="w-3.5 h-3.5" />
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* B. Accent Colors Customizer + WCAG Guard */}
          <Card className="bg-surface border-border shadow-xs overflow-hidden rounded-3xl">
            <CardHeader className="p-4 sm:p-6 border-b border-border bg-surface-secondary/30">
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <CardTitle className="text-base sm:text-lg font-black text-text-primary flex items-center gap-2.5">
                  <span className="w-7 h-7 rounded-xl bg-primary text-white flex items-center justify-center text-xs font-black shadow-xs">
                    2
                  </span>
                  <span>ألوان التمييز والروابط</span>
                  <span className="text-xs font-normal text-text-muted">
                    (Accent Color Studio)
                  </span>
                </CardTitle>
                <Badge variant="outline" className="text-xs text-primary font-bold bg-primary/10 border-primary/20 px-3 py-1">
                  ثيم: {currentTheme.name.ar}
                </Badge>
              </div>
              <p className="text-xs text-text-muted mt-1 leading-relaxed">
                اختر لون التمييز للأزرار والتنبيهات، أو أدخل كود HEX مخصص لعلامتك التجارية
              </p>
            </CardHeader>

            <CardContent className="p-4 sm:p-6 space-y-6">
              {/* 10 Curated Accent Swatches */}
              <div className="space-y-3">
                <span className="text-xs font-bold text-text-secondary block">
                  ألوان التمييز المتناسقة مع ثيم ({currentTheme.name.ar}):
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                  {currentTheme.accents.map((accent) => {
                    const isSelected = !isCustomColorActive && selectedAccentId === accent.id;

                    return (
                      <button
                        key={accent.id}
                        type="button"
                        onClick={() => handleSelectAccent(accent)}
                        className={`group p-2.5 rounded-xl border text-start transition-all flex items-center gap-2.5 cursor-pointer ${
                          isSelected
                            ? "border-primary bg-primary/10 shadow-xs ring-2 ring-primary/30"
                            : "border-border bg-surface hover:border-border-strong hover:bg-surface-secondary/60"
                        }`}
                      >
                        <span
                          className="w-5 h-5 rounded-full border border-black/10 shrink-0 shadow-2xs flex items-center justify-center transition-transform group-hover:scale-105"
                          style={{ backgroundColor: accent.hex }}
                        >
                          {isSelected && <Check className="w-3 h-3 text-white drop-shadow-xs stroke-[3]" />}
                        </span>
                        <div className="overflow-hidden min-w-0">
                          <span className="text-xs font-bold text-text-primary block truncate">
                            {accent.name.ar}
                          </span>
                          <span className="text-[10px] font-mono text-text-muted block uppercase" dir="ltr">
                            {accent.hex}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Custom HEX Color Picker & Accessibility Contrast Guard */}
              <div className="pt-4 border-t border-border/80 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-0.5">
                    <span className="text-xs font-bold text-text-primary flex items-center gap-1.5">
                      <Sliders className="w-4 h-4 text-primary" />
                      <span>كود HEX مخصص لعلامتك التجارية (Custom Brand Color):</span>
                    </span>
                    <span className="text-xs text-text-muted block">
                      يدعم كافة درجات الألوان مع فحص فوري لمطابقة معايير القراءة والتباين
                    </span>
                  </div>

                  {/* Color Picker + Input */}
                  <div className="flex items-center gap-2.5 self-start sm:self-auto">
                    <div className="relative w-10 h-10 rounded-xl overflow-hidden border-2 border-border shadow-xs cursor-pointer shrink-0 hover:border-primary transition-colors">
                      <input
                        type="color"
                        value={customAccentHex}
                        onChange={(e) => handleCustomHexChange(e.target.value)}
                        className="absolute -inset-2 w-16 h-16 cursor-pointer"
                        title="انقر لاختيار لون من اللوحة"
                      />
                    </div>
                    <div className="relative">
                      <input
                        type="text"
                        dir="ltr"
                        value={customAccentHex}
                        onChange={(e) => handleCustomHexChange(e.target.value)}
                        placeholder="#d97706"
                        className="w-28 px-3 py-2 rounded-xl bg-surface border border-border text-xs font-mono font-bold text-text-primary focus:border-primary focus:ring-1 focus:ring-primary outline-hidden uppercase shadow-2xs"
                      />
                    </div>
                  </div>
                </div>

                {/* WCAG Contrast Guard Indicator Card */}
                <div className="p-3.5 rounded-2xl bg-surface-secondary/70 border border-border flex items-center justify-between text-xs gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                        contrastEvaluation.isAaPassed
                          ? "bg-success/15 text-success"
                          : "bg-warning/15 text-warning"
                      }`}
                    >
                      {contrastEvaluation.isAaPassed ? (
                        <ShieldCheck className="w-5 h-5 stroke-[2.5]" />
                      ) : (
                        <AlertTriangle className="w-5 h-5 stroke-[2.5]" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <span className="font-black text-text-primary block truncate text-xs">
                        مقياس مقروئية وتباين النصوص (WCAG Contrast): {contrastEvaluation.scoreLabel}
                      </span>
                      <span className="text-[11px] text-text-muted block">
                        معدل التباين المحسوب: <strong>{contrastEvaluation.ratio}:1</strong> مقابل نصوص وعناوين المنيو
                      </span>
                    </div>
                  </div>

                  <Badge
                    variant={contrastEvaluation.isAaPassed ? "success" : "outline"}
                    className="text-[11px] px-3 py-1 shrink-0 font-bold"
                  >
                    {contrastEvaluation.isAaPassed ? "مطابق ومقروء AA" : "تحذير: تباين منخفض"}
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Interactive Live Preview (5 cols on Desktop) */}
        <div className="lg:col-span-5 lg:sticky lg:top-6 space-y-3">
          {/* Viewport Switcher Controls Header */}
          <div className="flex items-center justify-between bg-surface p-3 rounded-2xl border border-border shadow-xs">
            <span className="text-xs font-extrabold text-text-primary px-1 flex items-center gap-2">
              <Eye className="w-4 h-4 text-primary" />
              <span>المعاينة الحية للمنيو</span>
              <span className="w-2 h-2 rounded-full bg-success animate-pulse" />
            </span>

            {/* Device tabs */}
            <div className="flex items-center gap-1 bg-surface-secondary/80 p-1 rounded-xl border border-border/80">
              <button
                type="button"
                onClick={() => setPreviewDevice("mobile")}
                className={`px-3 py-1 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all ${
                  previewDevice === "mobile"
                    ? "bg-surface text-primary shadow-xs font-black"
                    : "text-text-muted hover:text-text-primary"
                }`}
                title="معاينة شاشة الموبايل"
              >
                <Smartphone className="w-3.5 h-3.5" />
                <span>جوال</span>
              </button>

              <button
                type="button"
                onClick={() => setPreviewDevice("tablet")}
                className={`px-3 py-1 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all ${
                  previewDevice === "tablet"
                    ? "bg-surface text-primary shadow-xs font-black"
                    : "text-text-muted hover:text-text-primary"
                }`}
                title="معاينة شاشة التابلت"
              >
                <Tablet className="w-3.5 h-3.5" />
                <span>تابلت</span>
              </button>

              <button
                type="button"
                onClick={() => setPreviewDevice("desktop")}
                className={`px-3 py-1 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all ${
                  previewDevice === "desktop"
                    ? "bg-surface text-primary shadow-xs font-black"
                    : "text-text-muted hover:text-text-primary"
                }`}
                title="معاينة شاشة الديسكتوب"
              >
                <Monitor className="w-3.5 h-3.5" />
                <span>ديسكتوب</span>
              </button>
            </div>
          </div>

          {/* Device Mockup Shell */}
          <div className="w-full flex justify-center overflow-hidden">
            <div
              className={`transition-all duration-300 rounded-[44px] border-[8px] border-stone-800 dark:border-stone-700 shadow-2xl overflow-hidden bg-stone-900 ${
                previewDevice === "mobile"
                  ? "w-[360px] max-w-full"
                  : previewDevice === "tablet"
                  ? "w-[480px] max-w-full"
                  : "w-full"
              }`}
            >
              {/* Dynamic Island / Top Notch (only on mobile) */}
              {previewDevice === "mobile" && (
                <div className="h-6 bg-stone-900 flex justify-center items-center relative">
                  <div className="w-24 h-3 bg-stone-800 rounded-full flex items-center justify-end px-2.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-stone-900" />
                  </div>
                </div>
              )}

              {/* LIVE MENU CLIENT PREVIEW INNER FRAME WITH INJECTED CSS TOKENS */}
              <div
                style={previewCssVars as React.CSSProperties}
                className="w-full h-[640px] overflow-y-auto text-start font-sans transition-colors duration-200 select-none relative flex flex-col justify-between"
              >
                <div className="bg-background text-text-primary min-h-full pb-16 flex flex-col">
                  {/* 1. Header Preview */}
                  <div className="sticky top-0 z-10 bg-surface/95 backdrop-blur-md border-b border-border px-4 py-3 flex items-center justify-between shadow-2xs">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-xl overflow-hidden border border-border relative bg-surface-secondary shrink-0 shadow-2xs">
                        <Image
                          src="https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=100&q=80"
                          alt="Logo"
                          fill
                          className="object-cover"
                        />
                      </div>
                      <div>
                        <span className="font-extrabold text-xs text-text-primary leading-tight block">
                          مطعم سفرة الأصالة
                        </span>
                        <span className="text-[10px] text-primary font-semibold block">
                          قائمة الطعام الرقمية
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-success text-success-foreground shadow-2xs flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                        <span>مفتوح الآن</span>
                      </span>
                    </div>
                  </div>

                  {/* 2. Search Bar Preview */}
                  <div className="px-4 pt-3.5">
                    <div className="relative">
                      <Search className="w-3.5 h-3.5 text-text-muted absolute right-3 top-2.5" />
                      <div className="w-full py-2 pr-8 pl-3 bg-surface border border-border rounded-xl text-xs text-text-muted shadow-2xs">
                        ابحث عن المشويات، المقبلات، الطواجن...
                      </div>
                    </div>
                  </div>

                  {/* 3. Category Navigation Pills */}
                  <div className="px-4 py-3 border-b border-border/70">
                    <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none pb-0.5">
                      <span className="px-3 py-1.5 rounded-xl bg-primary text-primary-foreground text-xs font-bold shrink-0 shadow-xs">
                        المشاوي والأطباق
                      </span>
                      <span className="px-3 py-1.5 rounded-xl bg-surface-secondary text-text-secondary text-xs font-medium shrink-0 border border-border/50">
                        المقبلات الشامية
                      </span>
                      <span className="px-3 py-1.5 rounded-xl bg-surface-secondary text-text-secondary text-xs font-medium shrink-0 border border-border/50">
                        طواجن الفخار
                      </span>
                      <span className="px-3 py-1.5 rounded-xl bg-surface-secondary text-text-secondary text-xs font-medium shrink-0 border border-border/50">
                        الحلويات الشرقية
                      </span>
                    </div>
                  </div>

                  {/* 4. Promotional Dish Cards Preview */}
                  <div className="p-4 space-y-3.5 flex-1">
                    {/* Card 1: Mix Grills (Best Seller) */}
                    <div className="rounded-2xl border border-border bg-surface overflow-hidden shadow-xs hover:border-primary/50 transition-colors">
                      <div className="relative h-32 w-full bg-surface-secondary">
                        <Image
                          src="https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=400&q=80"
                          alt="مشاوي مشكلة"
                          fill
                          className="object-cover"
                        />
                        <div className="absolute top-2.5 right-2.5 flex flex-col gap-1.5">
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-primary text-primary-foreground shadow-2xs flex items-center gap-1">
                            <Flame className="w-3 h-3" />
                            <span>الأكثر مبيعاً</span>
                          </span>
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-accent text-accent-foreground shadow-2xs flex items-center gap-1">
                            <Tag className="w-3 h-3" />
                            <span>وفر 20%</span>
                          </span>
                        </div>
                      </div>

                      <div className="p-3.5 space-y-2.5">
                        <div>
                          <h4 className="font-black text-xs sm:text-sm text-text-primary">مشاوي حلبية مشكلة</h4>
                          <p className="text-[11px] text-text-muted line-clamp-1 mt-0.5">
                            سيخ أوصال لحم ضأن بلدي، كباب حلبي، شيش طاووق مع الخبز الطازج.
                          </p>
                        </div>

                        <div className="flex items-center justify-between pt-2 border-t border-border/60 gap-2">
                          <div className="min-w-0">
                            <span className="font-black font-mono text-primary text-sm">
                              78.00 ج.م
                            </span>
                            <span className="text-xs line-through text-text-muted font-mono mr-1.5">
                              95.00 ج.م
                            </span>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              className="px-3 py-1.5 rounded-xl bg-primary hover:bg-primary-hover text-white text-xs font-bold transition-all shadow-xs flex items-center gap-1 cursor-pointer"
                            >
                              <Sparkles className="w-3 h-3 text-amber-200" />
                              <span>اطلب الآن</span>
                            </button>
                            <button
                              type="button"
                              className="px-2.5 py-1.5 rounded-xl border border-border bg-surface hover:bg-surface-secondary text-text-primary text-xs font-bold transition-all shadow-2xs flex items-center gap-1 cursor-pointer"
                            >
                              <span>+ أضف للسلة</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Card 2: Kunafa Dessert */}
                    <div className="rounded-2xl border border-border bg-surface overflow-hidden shadow-xs">
                      <div className="p-3.5 flex items-center justify-between gap-3">
                        <div className="space-y-1.5 flex-1">
                          <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-primary-subtle text-primary inline-block">
                            حلويات طازجة بالسمن الفلاحي
                          </span>
                          <h4 className="font-black text-xs sm:text-sm text-text-primary">كنافة نابلسية بالجبنة</h4>
                          <div className="flex items-center gap-2">
                            <span className="font-black font-mono text-primary text-sm">
                              28.00 ج.م
                            </span>
                            <span className="text-xs line-through text-text-muted font-mono">
                              35.00 ج.م
                            </span>
                          </div>
                        </div>

                        <div className="relative w-18 h-18 rounded-2xl overflow-hidden bg-surface-secondary border border-border shrink-0 shadow-2xs">
                          <Image
                            src="https://images.unsplash.com/photo-1577906096429-f73c2c312435?auto=format&fit=crop&w=200&q=80"
                            alt="كنافة"
                            fill
                            className="object-cover"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* 5. Mini Bottom Navigation in Preview */}
                  <div className="sticky bottom-0 bg-surface/95 backdrop-blur-md border-t border-border py-2 px-4 flex items-center justify-around text-text-muted text-[11px] shadow-sm">
                    <div className="flex flex-col items-center gap-0.5 text-text-muted">
                      <Home className="w-4 h-4" />
                      <span>الرئيسية</span>
                    </div>
                    <div className="flex flex-col items-center gap-0.5 text-primary font-bold">
                      <UtensilsCrossed className="w-4 h-4" />
                      <span>المنيو</span>
                    </div>
                    <div className="flex flex-col items-center gap-0.5 text-text-muted">
                      <Clock className="w-4 h-4" />
                      <span>طلباتي</span>
                    </div>
                    <div className="relative flex flex-col items-center gap-0.5 text-text-muted">
                      <ShoppingBag className="w-4 h-4" />
                      <span className="absolute -top-1 -right-2 w-4 h-4 rounded-full bg-primary text-primary-foreground font-black text-[9px] flex items-center justify-center shadow-2xs">
                        2
                      </span>
                      <span>السلة</span>
                    </div>
                    <div className="flex flex-col items-center gap-0.5 text-text-muted">
                      <MoreHorizontal className="w-4 h-4" />
                      <span>المزيد</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <p className="text-center text-xs text-text-muted pt-1">
            المعاينة الحية تفاعلية وفورية وتعكس ما يراه الزائر على جهازه لحظة بلحظة.
          </p>
        </div>
      </div>
    </div>
  );
}
