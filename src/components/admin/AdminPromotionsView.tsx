"use client";

import React, { useState, useEffect, useMemo, useId } from "react";
import {
  Tag,
  Percent,
  Plus,
  Search,
  Filter,
  Copy,
  Check,
  Edit2,
  Trash2,
  CopyPlus,
  Calendar,
  AlertTriangle,
  Sparkles,
  TrendingUp,
  Clock,
  Layers,
  X,
  RotateCcw,
} from "lucide-react";
import type { Promotion, DiscountType, PromotionTarget, PromotionKind } from "@/types/promotion";
import {
  getPromotions,
  savePromotion,
  deletePromotion,
  togglePromotionStatus,
  resetPromotions,
} from "@/lib/services/discount-engine";
import {
  translateArabicToEnglishSync,
  translateArabicToEnglish,
} from "@/lib/services/auto-translate";
import { initialCategories } from "@/data/defaults/categories";
import { initialProducts } from "@/data/defaults/products";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";

export function AdminPromotionsView() {
  const { showToast } = useToast();

  const [promotions, setPromotions] = useState<Promotion[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentTime, setCurrentTime] = useState<number>(0);

  // Filters & Search
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStatus, setSelectedStatus] = useState<"all" | "active" | "inactive" | "expired">("all");
  const [selectedType, setSelectedType] = useState<"all" | "percentage" | "fixed_amount">("all");
  const [selectedTarget, setSelectedTarget] = useState<"all" | PromotionTarget>("all");
  const [activeTab, setActiveTab] = useState<"coupons" | "promotions">("coupons");

  // Copy state
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPromo, setEditingPromo] = useState<Partial<Promotion> | null>(null);
  const [modalError, setModalError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Delete Dialog State
  const [promoToDelete, setPromoToDelete] = useState<Promotion | null>(null);

  // Form input unique IDs for accessibility
  const titleArId = useId();
  const titleEnId = useId();
  const codeId = useId();
  const discountValId = useId();
  const minOrderId = useId();
  const maxDiscountId = useId();
  const startDateId = useId();
  const endDateId = useId();
  const usageLimitId = useId();
  const perCustomerId = useId();
  const descArId = useId();

  // Load promotions on mount
  useEffect(() => {
    let isMounted = true;
    getPromotions().then((list) => {
      if (isMounted) {
        setPromotions(list);
        setCurrentTime(Date.now());
        setIsLoading(false);
      }
    });
    return () => {
      isMounted = false;
    };
  }, []);

  // Filtered lists
  const filteredPromotions = useMemo(() => {
    return promotions.filter((promo) => {
      const isExpired = currentTime > 0 ? new Date(promo.endDate).getTime() < currentTime : false;

      // Tab matching: coupons vs automatic promotions
      if (activeTab === "coupons") {
        if (promo.kind === "automatic_promotion") return false;
      } else {
        if (promo.kind !== "automatic_promotion") return false;
      }

      // Status filter
      if (selectedStatus === "active" && (!promo.isActive || isExpired)) return false;
      if (selectedStatus === "inactive" && promo.isActive) return false;
      if (selectedStatus === "expired" && !isExpired) return false;

      // Type filter
      if (selectedType !== "all" && promo.discountType !== selectedType) return false;

      // Target filter
      if (selectedTarget !== "all" && (promo.targetType || "entire_order") !== selectedTarget) return false;

      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const codeMatch = promo.code.toLowerCase().includes(q);
        const titleArMatch = promo.title.ar.toLowerCase().includes(q);
        const titleEnMatch = promo.title.en.toLowerCase().includes(q);
        return codeMatch || titleArMatch || titleEnMatch;
      }

      return true;
    });
  }, [promotions, activeTab, selectedStatus, selectedType, selectedTarget, searchQuery, currentTime]);

  // Statistics KPI
  const stats = useMemo(() => {
    const active = promotions.filter((p) => {
      if (!p.isActive) return false;
      if (currentTime > 0) {
        return new Date(p.endDate).getTime() >= currentTime;
      }
      return true;
    });
    const totalRedemptions = promotions.reduce((sum, p) => sum + (p.usageCount || 0), 0);
    const expired = promotions.filter((p) => {
      if (currentTime > 0) {
        return new Date(p.endDate).getTime() < currentTime;
      }
      return false;
    });
    const couponsCount = promotions.filter((p) => p.kind !== "automatic_promotion").length;
    const autoPromosCount = promotions.filter((p) => p.kind === "automatic_promotion").length;

    return {
      activeCount: active.length,
      totalRedemptions,
      expiredCount: expired.length,
      couponsCount,
      autoPromosCount,
    };
  }, [promotions, currentTime]);

  // Handle Copy to Clipboard
  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    showToast({
      title: "تم نسخ الكود",
      description: `تم نسخ الكوبون "${code}" إلى الحافظة بنجاح.`,
      type: "success",
    });
    setTimeout(() => setCopiedCode(null), 2500);
  };

  // Toggle Active Status
  const handleToggleStatus = async (id: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    const res = await togglePromotionStatus(id);
    if (res.success) {
      setPromotions((prev) =>
        prev.map((p) => (p.id === id ? { ...p, isActive: res.isActive } : p))
      );
      showToast({
        title: res.isActive ? "تم تفعيل العرض" : "تم إيقاف العرض",
        description: res.isActive
          ? "أصبح العرض نشطاً ومتاحاً لاستخدام العملاء."
          : "تم تعطيل العرض مؤقتاً.",
        type: res.isActive ? "success" : "info",
      });
    }
  };

  // Open Modal for Create
  const handleOpenCreateModal = (kind: PromotionKind = "coupon") => {
    const today = new Date();
    const nextMonth = new Date();
    nextMonth.setMonth(today.getMonth() + 1);

    setEditingPromo({
      kind,
      title: { ar: "", en: "" },
      description: { ar: "", en: "" },
      code: kind === "coupon" ? `PROMO-${Math.floor(100 + Math.random() * 900)}` : `AUTO-${Math.floor(100 + Math.random() * 900)}`,
      discountType: "percentage",
      discountValue: 15,
      targetType: "entire_order",
      targetCategoryIds: [],
      targetProductIds: [],
      minOrderAmount: 50,
      maxDiscountAmount: 30,
      startDate: today.toISOString().split("T")[0],
      endDate: nextMonth.toISOString().split("T")[0],
      usageLimit: 500,
      perCustomerLimit: 1,
      isActive: true,
      allowStackingWithOtherDiscounts: false,
    });
    setModalError(null);
    setIsModalOpen(true);
  };

  // Open Modal for Edit
  const handleOpenEditModal = (promo: Promotion) => {
    setEditingPromo({
      ...promo,
      startDate: promo.startDate.split("T")[0],
      endDate: promo.endDate.split("T")[0],
    });
    setModalError(null);
    setIsModalOpen(true);
  };

  // Duplicate Promotion
  const handleDuplicate = (promo: Promotion) => {
    setEditingPromo({
      ...promo,
      id: undefined,
      code: `${promo.code}-COPY`,
      title: {
        ar: `${promo.title.ar} (نسخة)`,
        en: `${promo.title.en} (Copy)`,
      },
      usageCount: 0,
      createdAt: undefined,
      updatedAt: undefined,
      startDate: new Date().toISOString().split("T")[0],
      endDate: promo.endDate.split("T")[0],
    });
    setModalError(null);
    setIsModalOpen(true);
  };

  // Delete Action
  const handleConfirmDelete = async () => {
    if (!promoToDelete) return;
    const res = await deletePromotion(promoToDelete.id);
    if (res.success) {
      setPromotions((prev) => prev.filter((p) => p.id !== promoToDelete.id));
      showToast({
        title: "تم الحذف بنجاح",
        description: `تم حذف كود الخصم "${promoToDelete.code}" نهائياً.`,
        type: "success",
      });
    } else {
      showToast({
        title: "خطأ",
        description: res.error || "تعذر حذف الكوبون.",
        type: "error",
      });
    }
    setPromoToDelete(null);
  };

  // Reset to Mock
  const handleResetPromotions = async () => {
    if (!confirm("هل أنت متأكد من استعادة العروض الافتراضية؟ سيتم إلغاء التعديلات غير المحفوظة.")) {
      return;
    }
    const fresh = await resetPromotions();
    setPromotions(fresh);
    showToast({
      title: "تمت الاستعادة",
      description: "تمت استعادة باقة العروض الترويجية والكوبونات الافتراضية.",
      type: "info",
    });
  };

  // Generate Random Code Helper
  const handleGenerateCode = () => {
    const prefixes = ["SOFRA", "SAVE", "FEAST", "GRILL", "SPECIAL", "VIP"];
    const randomPrefix = prefixes[Math.floor(Math.random() * prefixes.length)];
    const randomNum = Math.floor(10 + Math.random() * 90);
    setEditingPromo((prev) => (prev ? { ...prev, code: `${randomPrefix}${randomNum}` } : null));
  };

  // Save Modal Form
  const handleSaveModal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPromo) return;

    setIsSubmitting(true);
    setModalError(null);

    try {
      const titleAr = editingPromo.title?.ar?.trim() || "";
      const finalTitleEn = editingPromo.title?.en?.trim() || translateArabicToEnglishSync(titleAr);
      const descAr = editingPromo.description?.ar?.trim() || "";
      const finalDescEn =
        editingPromo.description?.en?.trim() || (descAr ? translateArabicToEnglishSync(descAr) : "");

      const promoToSave = {
        ...editingPromo,
        title: { ar: titleAr, en: finalTitleEn },
        description: { ar: descAr, en: finalDescEn },
      };

      const res = await savePromotion(promoToSave);
      if (!res.success || !res.promotion) {
        setModalError(res.error || "تعذر حفظ العرض. يرجى مراجعة الحقول.");
        setIsSubmitting(false);
        return;
      }

      const updated = await getPromotions();
      setPromotions(updated);
      setIsModalOpen(false);
      setEditingPromo(null);

      showToast({
        title: "تم الحفظ بنجاح",
        description: `تم حفظ كود الخصم "${res.promotion.code}" بنجاح وتحديثه في المحرك المركزي.`,
        type: "success",
      });
    } catch {
      setModalError("حدث خطأ غير متوقع أثناء الحفظ.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 pb-20 max-w-7xl mx-auto">
      {/* 1. Header Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-text-primary tracking-tight">
            إدارة أكواد الخصم والعروض الترويجية
          </h1>
          <p className="text-xs sm:text-sm text-text-secondary mt-1">
            إعداد كوبونات الخصم، تحديد الشرائح المستهدفة، وضع قيود الاستخدام، ومتابعة إحصائيات التوفير للعملاء.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <Button
            variant="outline"
            size="sm"
            onClick={handleResetPromotions}
            className="text-xs text-text-muted hover:text-text-primary gap-1.5"
            title="استعادة العروض الافتراضية للتجربة"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden md:inline">استعادة الافتراضي</span>
          </Button>

          <Button
            size="sm"
            onClick={() => handleOpenCreateModal("coupon")}
            className="bg-primary hover:bg-primary-hover text-white text-xs font-bold gap-1.5 shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>إنشاء كوبون جديد</span>
          </Button>
        </div>
      </div>

      {/* 2. KPI Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {/* Active Promotions */}
        <Card className="bg-surface border-border shadow-xs">
          <CardContent className="p-4 sm:p-5 flex items-center justify-between">
            <div>
              <span className="text-2xs text-text-muted font-bold block">العروض النشطة حالياً</span>
              <span className="text-2xl sm:text-3xl font-black text-text-primary mt-1 block">
                {stats.activeCount}
              </span>
              <span className="text-2xs text-success font-semibold mt-0.5 flex items-center gap-1">
                <Sparkles className="w-3 h-3" />
                <span>جاهزة ومتاحة للزبائن</span>
              </span>
            </div>
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-amber-500/10 text-primary flex items-center justify-center shrink-0">
              <Tag className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
          </CardContent>
        </Card>

        {/* Total Redemptions */}
        <Card className="bg-surface border-border shadow-xs">
          <CardContent className="p-4 sm:p-5 flex items-center justify-between">
            <div>
              <span className="text-2xs text-text-muted font-bold block">مرات استخدام الكوبونات</span>
              <span className="text-2xl sm:text-3xl font-black text-text-primary mt-1 block">
                {stats.totalRedemptions}
              </span>
              <span className="text-2xs text-text-muted mt-0.5 block">
                عملية شراء استفادت من الخصم
              </span>
            </div>
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-blue-500/10 text-blue-600 flex items-center justify-center shrink-0">
              <TrendingUp className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
          </CardContent>
        </Card>

        {/* Coupons vs Auto Promos */}
        <Card className="bg-surface border-border shadow-xs">
          <CardContent className="p-4 sm:p-5 flex items-center justify-between">
            <div>
              <span className="text-2xs text-text-muted font-bold block">أنواع العروض المسجلة</span>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-xl sm:text-2xl font-black text-text-primary">
                  {stats.couponsCount}
                </span>
                <span className="text-xs text-text-muted">كوبون</span>
                <span className="text-stone-300 dark:text-stone-700">/</span>
                <span className="text-xl sm:text-2xl font-black text-text-primary">
                  {stats.autoPromosCount}
                </span>
                <span className="text-xs text-text-muted">تلقائي</span>
              </div>
              <span className="text-2xs text-text-muted mt-0.5 block">تغطي كامل المنيو</span>
            </div>
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center shrink-0">
              <Layers className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
          </CardContent>
        </Card>

        {/* Expired / Alerts */}
        <Card className="bg-surface border-border shadow-xs">
          <CardContent className="p-4 sm:p-5 flex items-center justify-between">
            <div>
              <span className="text-2xs text-text-muted font-bold block">عروض منتهية الصلاحية</span>
              <span className="text-2xl sm:text-3xl font-black text-text-primary mt-1 block">
                {stats.expiredCount}
              </span>
              <span className="text-2xs text-amber-600 dark:text-amber-400 mt-0.5 flex items-center gap-1 font-medium">
                <Clock className="w-3 h-3" />
                <span>يمكن تمديدها أو تجديدها</span>
              </span>
            </div>
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-amber-500/10 text-amber-600 flex items-center justify-center shrink-0">
              <AlertTriangle className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 3. Main Content: Tabs & Filters */}
      <div className="space-y-4">
        {/* Navigation Tabs (Coupons vs Automatic Promotions) */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-surface p-2 rounded-2xl border border-border">
          <div className="flex items-center gap-1 p-1 bg-surface-secondary rounded-xl self-start">
            <button
              type="button"
              onClick={() => setActiveTab("coupons")}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                activeTab === "coupons"
                  ? "bg-surface text-primary shadow-xs border border-border/80"
                  : "text-text-secondary hover:text-text-primary"
              }`}
            >
              كوبونات الخصم (Promo Codes) ({promotions.filter((p) => p.kind !== "automatic_promotion").length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("promotions")}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                activeTab === "promotions"
                  ? "bg-surface text-primary shadow-xs border border-border/80"
                  : "text-text-secondary hover:text-text-primary"
              }`}
            >
              العروض التلقائية المباشرة ({promotions.filter((p) => p.kind === "automatic_promotion").length})
            </button>
          </div>

          <div className="text-2xs text-text-muted px-2">
            {activeTab === "coupons"
              ? "الكوبونات تتطلب من العميل إدخال الرمز في السلة أو صفحة الدفع لتطبيق الخصم."
              : "العروض التلقائية تطبق خصماً مباشراً على الأطباق المشمولة دون حاجة لإدخال كود."}
          </div>
        </div>

        {/* Filter Toolbar */}
        <Card className="bg-surface border-border shadow-xs">
          <CardContent className="p-3 sm:p-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
              {/* Live Search */}
              <div className="relative">
                <Search className="w-3.5 h-3.5 absolute right-3 top-3 text-text-muted" />
                <input
                  type="text"
                  placeholder="ابحث برمز الكوبون أو الاسم..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pr-8 pl-3 py-2 rounded-xl bg-surface-secondary border border-border text-text-primary outline-hidden focus:border-primary"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    className="absolute left-2.5 top-2.5 text-text-muted hover:text-text-primary"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Status Filter */}
              <div className="flex items-center gap-1.5">
                <span className="text-text-muted shrink-0">الحالة:</span>
                <select
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value as "all" | "active" | "inactive" | "expired")}
                  className="w-full p-2 rounded-xl bg-surface-secondary border border-border text-text-primary outline-hidden focus:border-primary font-medium"
                >
                  <option value="all">كافة الحالات</option>
                  <option value="active">نشطة وصالحة</option>
                  <option value="inactive">معطلة يدوياً</option>
                  <option value="expired">منتهية الصلاحية</option>
                </select>
              </div>

              {/* Discount Type Filter */}
              <div className="flex items-center gap-1.5">
                <span className="text-text-muted shrink-0">النوع:</span>
                <select
                  value={selectedType}
                  onChange={(e) => setSelectedType(e.target.value as "all" | "percentage" | "fixed_amount")}
                  className="w-full p-2 rounded-xl bg-surface-secondary border border-border text-text-primary outline-hidden focus:border-primary font-medium"
                >
                  <option value="all">كافة الأنواع</option>
                  <option value="percentage">نسبة مئوية (%)</option>
                  <option value="fixed_amount">مبلغ مالي ثابت (ج.م)</option>
                </select>
              </div>

              {/* Target Filter */}
              <div className="flex items-center gap-1.5">
                <span className="text-text-muted shrink-0">الهدف:</span>
                <select
                  value={selectedTarget}
                  onChange={(e) => setSelectedTarget(e.target.value as "all" | PromotionTarget)}
                  className="w-full p-2 rounded-xl bg-surface-secondary border border-border text-text-primary outline-hidden focus:border-primary font-medium"
                >
                  <option value="all">كافة النطاقات</option>
                  <option value="entire_order">كامل السلة (Entire Order)</option>
                  <option value="specific_categories">تصنيفات محددة</option>
                  <option value="specific_products">منتجات معينة</option>
                </select>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 4. Coupons & Promotions Display */}
      {isLoading ? (
        <div className="text-center py-16 text-text-muted">
          <div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full mx-auto mb-3" />
          <p className="text-xs">جاري تحميل باقة العروض والكوبونات...</p>
        </div>
      ) : filteredPromotions.length === 0 ? (
        <Card className="bg-surface border-border text-center py-12 px-4">
          <div className="w-12 h-12 rounded-2xl bg-surface-secondary text-text-muted flex items-center justify-center mx-auto mb-3">
            <Filter className="w-6 h-6" />
          </div>
          <h3 className="text-sm font-bold text-text-primary">لا توجد نتائج مطابقة</h3>
          <p className="text-xs text-text-muted mt-1 max-w-sm mx-auto">
            لم نجد أي كوبونات أو عروض تطابق فلاتر البحث الحالية. يمكنك تعديل كلمات البحث أو إضافة عرض جديد.
          </p>
          <Button
            size="sm"
            onClick={() => {
              setSearchQuery("");
              setSelectedStatus("all");
              setSelectedType("all");
              setSelectedTarget("all");
            }}
            variant="outline"
            className="mt-4 text-xs"
          >
            إعادة ضبط الفلاتر
          </Button>
        </Card>
      ) : activeTab === "coupons" ? (
        /* TABLE VIEW FOR COUPONS */
        <div className="space-y-4">
          {/* Desktop Table View */}
          <div className="hidden lg:block overflow-hidden rounded-2xl border border-border bg-surface shadow-xs">
            <table className="w-full text-right text-xs">
              <thead className="bg-surface-secondary/70 border-b border-border text-text-secondary font-bold">
                <tr>
                  <th className="p-3.5">كود الخصم (Code)</th>
                  <th className="p-3.5">اسم العرض والوصف</th>
                  <th className="p-3.5">قيمة الخصم</th>
                  <th className="p-3.5">النطاق والهدف</th>
                  <th className="p-3.5">القيود والصلاحية</th>
                  <th className="p-3.5">مرات الاستخدام</th>
                  <th className="p-3.5 text-center">الحالة</th>
                  <th className="p-3.5 text-left">إجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {filteredPromotions.map((promo) => {
                  const isExpired =
                    currentTime > 0 ? new Date(promo.endDate).getTime() < currentTime : false;
                  const isLimitReached = promo.usageLimit ? promo.usageCount >= promo.usageLimit : false;
                  const usagePercentage = promo.usageLimit
                    ? Math.min(100, Math.round((promo.usageCount / promo.usageLimit) * 100))
                    : 0;

                  return (
                    <tr
                      key={promo.id}
                      className="hover:bg-surface-secondary/40 transition-colors group"
                    >
                      {/* Code Badge */}
                      <td className="p-3.5 font-mono font-bold">
                        <div className="flex items-center gap-1.5">
                          <span className="px-2.5 py-1 rounded-lg bg-amber-500/10 text-primary border border-amber-500/20 text-xs tracking-wider">
                            {promo.code}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleCopyCode(promo.code)}
                            title="نسخ الكود"
                            className="p-1 rounded-md text-text-muted hover:text-text-primary hover:bg-surface-secondary cursor-pointer transition-colors"
                          >
                            {copiedCode === promo.code ? (
                              <Check className="w-3.5 h-3.5 text-success" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>
                      </td>

                      {/* Title & Description */}
                      <td className="p-3.5 max-w-xs">
                        <span className="font-bold text-text-primary block">{promo.title.ar}</span>
                        <span className="text-2xs text-text-muted line-clamp-1 mt-0.5">
                          {promo.description?.ar || promo.title.en}
                        </span>
                      </td>

                      {/* Discount Value */}
                      <td className="p-3.5 font-bold">
                        <div className="flex items-center gap-1 text-primary">
                          {promo.discountType === "percentage" ? (
                            <>
                              <Percent className="w-3.5 h-3.5" />
                              <span>خصم {promo.discountValue}%</span>
                            </>
                          ) : (
                            <>
                              <Tag className="w-3.5 h-3.5" />
                              <span>خصم {promo.discountValue} ج.م</span>
                            </>
                          )}
                        </div>
                        {promo.maxDiscountAmount && (
                          <span className="text-2xs text-text-muted block mt-0.5">
                            سقف: {promo.maxDiscountAmount} ج.م
                          </span>
                        )}
                      </td>

                      {/* Target */}
                      <td className="p-3.5">
                        {promo.targetType === "specific_categories" ? (
                          <Badge variant="outline" className="text-2xs font-normal">
                            تصنيفات ({promo.targetCategoryIds?.length || 0})
                          </Badge>
                        ) : promo.targetType === "specific_products" ? (
                          <Badge variant="outline" className="text-2xs font-normal">
                            منتجات ({promo.targetProductIds?.length || 0})
                          </Badge>
                        ) : (
                          <Badge variant="outline" className="text-2xs font-normal bg-stone-50 dark:bg-stone-900">
                            كامل السلة
                          </Badge>
                        )}
                        {!promo.allowStackingWithOtherDiscounts && (
                          <span className="text-3xs text-text-muted block mt-0.5">
                            لا يدمج مع خصومات أخرى
                          </span>
                        )}
                      </td>

                      {/* Rules & Expiry */}
                      <td className="p-3.5 text-2xs space-y-0.5">
                        <div className="flex items-center gap-1 text-text-secondary">
                          <Calendar className="w-3 h-3 text-text-muted" />
                          <span>ينتهي: {promo.endDate.split("T")[0]}</span>
                        </div>
                        {promo.minOrderAmount ? (
                          <span className="text-text-muted block">
                            حد أدنى: {promo.minOrderAmount} ج.م
                          </span>
                        ) : (
                          <span className="text-text-muted block">بدون حد أدنى</span>
                        )}
                      </td>

                      {/* Usage */}
                      <td className="p-3.5 text-2xs">
                        <div className="space-y-1">
                          <div className="flex items-center justify-between text-text-secondary font-mono">
                            <span>{promo.usageCount} مرة</span>
                            {promo.usageLimit && (
                              <span className="text-text-muted">/ {promo.usageLimit}</span>
                            )}
                          </div>
                          {promo.usageLimit && (
                            <div className="w-24 h-1.5 rounded-full bg-surface-secondary overflow-hidden">
                              <div
                                className={`h-full rounded-full ${
                                  usagePercentage >= 90 ? "bg-danger" : "bg-primary"
                                }`}
                                style={{ width: `${usagePercentage}%` }}
                              />
                            </div>
                          )}
                        </div>
                      </td>

                      {/* Status */}
                      <td className="p-3.5 text-center">
                        <button
                          type="button"
                          onClick={(e) => handleToggleStatus(promo.id, e)}
                          className="cursor-pointer inline-flex items-center"
                          title="انقر لتغيير حالة التفعيل"
                        >
                          {isExpired ? (
                            <Badge variant="outline" className="text-2xs text-danger border-danger/30">
                              منتهي الصلاحية
                            </Badge>
                          ) : isLimitReached ? (
                            <Badge variant="outline" className="text-2xs text-amber-600 border-amber-600/30">
                              استنفد الحد
                            </Badge>
                          ) : promo.isActive ? (
                            <Badge variant="success" className="text-2xs">
                              نشط
                            </Badge>
                          ) : (
                            <Badge variant="outline" className="text-2xs text-text-muted">
                              معطل
                            </Badge>
                          )}
                        </button>
                      </td>

                      {/* Actions */}
                      <td className="p-3.5 text-left">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => handleOpenEditModal(promo)}
                            title="تعديل الكوبون"
                            className="p-1.5 rounded-lg text-text-muted hover:text-text-primary hover:bg-surface-secondary transition-colors cursor-pointer"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDuplicate(promo)}
                            title="تكرار الكوبون"
                            className="p-1.5 rounded-lg text-text-muted hover:text-text-primary hover:bg-surface-secondary transition-colors cursor-pointer"
                          >
                            <CopyPlus className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setPromoToDelete(promo)}
                            title="حذف الكوبون"
                            className="p-1.5 rounded-lg text-danger/70 hover:text-danger hover:bg-danger/10 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Cards View */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:hidden gap-3">
            {filteredPromotions.map((promo) => {
              const isExpired =
                currentTime > 0 ? new Date(promo.endDate).getTime() < currentTime : false;

              return (
                <Card key={promo.id} className="p-4 space-y-3 bg-surface border-border">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono font-bold text-xs bg-amber-500/10 text-primary border border-amber-500/20 px-2.5 py-1 rounded-lg">
                        {promo.code}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopyCode(promo.code)}
                        className="p-1 text-text-muted hover:text-text-primary"
                      >
                        {copiedCode === promo.code ? (
                          <Check className="w-3.5 h-3.5 text-success" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleToggleStatus(promo.id)}
                      className="cursor-pointer"
                    >
                      {isExpired ? (
                        <Badge variant="outline" className="text-3xs text-danger">منتهي</Badge>
                      ) : promo.isActive ? (
                        <Badge variant="success" className="text-3xs">نشط</Badge>
                      ) : (
                        <Badge variant="outline" className="text-3xs text-text-muted">معطل</Badge>
                      )}
                    </button>
                  </div>

                  <div>
                    <h4 className="font-bold text-xs text-text-primary">{promo.title.ar}</h4>
                    <p className="text-2xs text-text-muted mt-0.5 line-clamp-2">
                      {promo.description?.ar || promo.title.en}
                    </p>
                  </div>

                  <div className="pt-2 border-t border-border flex items-center justify-between text-2xs text-text-secondary">
                    <span className="font-bold text-primary">
                      {promo.discountType === "percentage"
                        ? `خصم ${promo.discountValue}%`
                        : `خصم ${promo.discountValue} ج.م`}
                    </span>
                    <span>استخدم {promo.usageCount} مرة</span>
                  </div>

                  <div className="pt-2 border-t border-border/60 flex items-center justify-end gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleOpenEditModal(promo)}
                      className="h-8 text-2xs px-3"
                    >
                      تعديل
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleDuplicate(promo)}
                      className="h-8 text-2xs px-3"
                    >
                      تكرار
                    </Button>
                    <button
                      type="button"
                      onClick={() => setPromoToDelete(promo)}
                      className="p-2 text-danger hover:bg-danger/10 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      ) : (
        /* GRID CARDS VIEW FOR AUTOMATIC PROMOTIONS */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredPromotions.map((promo) => {
            const isExpired =
              currentTime > 0 ? new Date(promo.endDate).getTime() < currentTime : false;

            return (
              <Card
                key={promo.id}
                className="overflow-hidden bg-surface border-border flex flex-col justify-between shadow-xs hover:border-primary/50 transition-colors"
              >
                <div className="p-5 space-y-3">
                  <div className="flex items-start justify-between">
                    <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                      <Sparkles className="w-5 h-5" />
                    </div>
                    <button
                      type="button"
                      onClick={() => handleToggleStatus(promo.id)}
                      className="cursor-pointer"
                    >
                      {isExpired ? (
                        <Badge variant="outline" className="text-2xs text-danger">منتهي</Badge>
                      ) : promo.isActive ? (
                        <Badge variant="success" className="text-2xs">تلقائي نشط</Badge>
                      ) : (
                        <Badge variant="outline" className="text-2xs text-text-muted">معطل</Badge>
                      )}
                    </button>
                  </div>

                  <div>
                    <h3 className="font-bold text-sm text-text-primary">{promo.title.ar}</h3>
                    <p className="text-xs text-text-muted mt-1 leading-relaxed">
                      {promo.description?.ar || promo.title.en}
                    </p>
                  </div>

                  <div className="p-2.5 rounded-xl bg-surface-secondary/80 border border-border/60 space-y-1.5 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-text-muted">قيمة الخصم:</span>
                      <span className="font-bold text-primary">
                        {promo.discountType === "percentage"
                          ? `خصم ${promo.discountValue}%`
                          : `خصم ${promo.discountValue} ج.م`}
                      </span>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-text-muted">النطاق المشمول:</span>
                      <span className="font-medium text-text-primary">
                        {promo.targetType === "specific_categories"
                          ? "تصنيفات معينة"
                          : promo.targetType === "specific_products"
                          ? "أطباق محددة"
                          : "كامل الطلب"}
                      </span>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-text-muted">صالح حتى:</span>
                      <span className="font-medium text-text-secondary font-mono">
                        {promo.endDate.split("T")[0]}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="p-4 bg-surface-secondary/40 border-t border-border flex items-center justify-between">
                  <span className="text-2xs text-text-muted">
                    استخدم {promo.usageCount} مرة
                  </span>
                  <div className="flex items-center gap-1.5">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleOpenEditModal(promo)}
                      className="h-8 text-2xs px-2.5"
                    >
                      تعديل
                    </Button>
                    <button
                      type="button"
                      onClick={() => setPromoToDelete(promo)}
                      className="p-1.5 text-danger hover:bg-danger/10 rounded-lg transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* 5. ADD / EDIT PROMOTION MODAL */}
      {isModalOpen && editingPromo && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="relative w-full max-w-2xl bg-surface border border-border rounded-3xl shadow-xl overflow-hidden my-6">
            <div className="flex items-center justify-between p-5 border-b border-border bg-surface-secondary/40">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                  <Tag className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-black text-text-primary">
                    {editingPromo.id ? "تعديل بيانات العرض / الكوبون" : "إنشاء كوبون / عرض جديد"}
                  </h3>
                  <span className="text-2xs text-text-muted block">
                    قم بتعبئة بيانات الخصم والشروط وسيتم تطبيقها في المحرك المركزي مباشرة.
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-xl text-text-muted hover:text-text-primary hover:bg-surface-secondary cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveModal} className="p-5 sm:p-6 space-y-4 text-xs">
              {/* Modal Error Banner */}
              {modalError && (
                <div className="p-3 rounded-xl bg-danger/10 border border-danger/30 text-danger flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>{modalError}</span>
                </div>
              )}

              {/* 1. Kind Selector */}
              <div className="grid grid-cols-2 gap-2 p-1 bg-surface-secondary rounded-xl">
                <button
                  type="button"
                  onClick={() =>
                    setEditingPromo((p) => (p ? { ...p, kind: "coupon" } : null))
                  }
                  className={`py-2 rounded-lg font-bold text-center transition-all cursor-pointer ${
                    editingPromo.kind !== "automatic_promotion"
                      ? "bg-surface text-primary shadow-xs"
                      : "text-text-secondary hover:text-text-primary"
                  }`}
                >
                  كوبون خصم (برمز ترويجي)
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setEditingPromo((p) => (p ? { ...p, kind: "automatic_promotion" } : null))
                  }
                  className={`py-2 rounded-lg font-bold text-center transition-all cursor-pointer ${
                    editingPromo.kind === "automatic_promotion"
                      ? "bg-surface text-primary shadow-xs"
                      : "text-text-secondary hover:text-text-primary"
                  }`}
                >
                  عرض ترويجي تلقائي (مباشر)
                </button>
              </div>

              {/* 2. Titles with Instant Auto-Translate */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <label htmlFor={titleArId} className="font-bold text-text-primary block">
                      اسم العرض / الكوبون (بالعربية) *
                    </label>
                    <span className="text-[10px] text-amber-700 dark:text-amber-300 font-semibold bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/20">
                      يكفي العربي فقط ✨
                    </span>
                  </div>
                  <input
                    id={titleArId}
                    type="text"
                    required
                    placeholder="مثال: خصم افتتاح الفرع 20%"
                    value={editingPromo.title?.ar || ""}
                    onChange={(e) => {
                      const val = e.target.value;
                      const autoEn = translateArabicToEnglishSync(val);
                      setEditingPromo((p) =>
                        p
                          ? {
                              ...p,
                              title: { ar: val, en: autoEn },
                            }
                          : null
                      );
                    }}
                    className="w-full p-2.5 rounded-xl bg-surface-secondary border border-border focus:border-primary text-text-primary outline-hidden"
                  />
                </div>

                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <label htmlFor={titleEnId} className="font-bold text-text-secondary flex items-center gap-1.5">
                      <span>اسم العرض (مترجم تلقائياً)</span>
                      <span className="text-[9px] text-emerald-700 dark:text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded-full font-bold">
                        تلقائي ✨
                      </span>
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        const auto = translateArabicToEnglishSync(editingPromo.title?.ar || "");
                        setEditingPromo((p) =>
                          p ? { ...p, title: { ar: p.title?.ar || "", en: auto } } : null
                        );
                      }}
                      className="text-[10px] text-primary hover:underline font-bold"
                    >
                      إعادة الترجمة ↺
                    </button>
                  </div>
                  <input
                    id={titleEnId}
                    type="text"
                    dir="ltr"
                    placeholder="e.g. Grand Opening 20% OFF"
                    value={editingPromo.title?.en || ""}
                    onChange={(e) =>
                      setEditingPromo((p) =>
                        p
                          ? {
                              ...p,
                              title: { ar: p.title?.ar || "", en: e.target.value },
                            }
                          : null
                      )
                    }
                    className="w-full p-2.5 rounded-xl bg-surface-secondary/70 border border-border focus:border-primary text-text-primary outline-hidden font-sans"
                  />
                </div>
              </div>

              {/* 3. Code & Random Generator */}
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label htmlFor={codeId} className="font-bold text-text-primary">
                    كود الخصم (Coupon Code) *
                  </label>
                  <button
                    type="button"
                    onClick={handleGenerateCode}
                    className="text-2xs text-primary font-bold hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <Sparkles className="w-3 h-3" />
                    <span>توليد كود عشوائي</span>
                  </button>
                </div>
                <input
                  id={codeId}
                  type="text"
                  required
                  dir="ltr"
                  placeholder="SAVE20"
                  value={editingPromo.code || ""}
                  onChange={(e) =>
                    setEditingPromo((p) =>
                      p ? { ...p, code: e.target.value.toUpperCase().replace(/\s+/g, "") } : null
                    )
                  }
                  className="w-full p-2.5 rounded-xl bg-surface-secondary border border-border focus:border-primary text-text-primary outline-hidden font-mono font-bold tracking-wider uppercase text-left"
                />
              </div>

              {/* 4. Discount Type & Value */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div className="space-y-1">
                  <label className="font-bold text-text-primary block">نوع الخصم</label>
                  <select
                    value={editingPromo.discountType || "percentage"}
                    onChange={(e) =>
                      setEditingPromo((p) =>
                        p ? { ...p, discountType: e.target.value as DiscountType } : null
                      )
                    }
                    className="w-full p-2.5 rounded-xl bg-surface-secondary border border-border focus:border-primary text-text-primary outline-hidden font-medium"
                  >
                    <option value="percentage">نسبة مئوية (%)</option>
                    <option value="fixed_amount">مبلغ ثابت (ج.م)</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label htmlFor={discountValId} className="font-bold text-text-primary block">
                    قيمة الخصم ({editingPromo.discountType === "percentage" ? "%" : "جنيه"}) *
                  </label>
                  <input
                    id={discountValId}
                    type="number"
                    min="1"
                    max={editingPromo.discountType === "percentage" ? "100" : undefined}
                    required
                    value={editingPromo.discountValue || ""}
                    onChange={(e) =>
                      setEditingPromo((p) =>
                        p ? { ...p, discountValue: Number(e.target.value) } : null
                      )
                    }
                    className="w-full p-2.5 rounded-xl bg-surface-secondary border border-border focus:border-primary text-text-primary outline-hidden font-mono font-bold"
                  />
                </div>
              </div>

              {/* 5. Targeting Selector */}
              <div className="space-y-2 pt-2 border-t border-border/60">
                <label className="font-bold text-text-primary block">
                  نطاق تطبيق الخصم (Targeting)
                </label>

                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setEditingPromo((p) =>
                        p ? { ...p, targetType: "entire_order" } : null
                      )
                    }
                    className={`p-2.5 rounded-xl border text-center transition-all cursor-pointer ${
                      editingPromo.targetType === "entire_order"
                        ? "border-primary bg-primary/10 text-primary font-bold"
                        : "border-border bg-surface-secondary text-text-secondary hover:text-text-primary"
                    }`}
                  >
                    كامل السلة
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setEditingPromo((p) =>
                        p ? { ...p, targetType: "specific_categories" } : null
                      )
                    }
                    className={`p-2.5 rounded-xl border text-center transition-all cursor-pointer ${
                      editingPromo.targetType === "specific_categories"
                        ? "border-primary bg-primary/10 text-primary font-bold"
                        : "border-border bg-surface-secondary text-text-secondary hover:text-text-primary"
                    }`}
                  >
                    تصنيفات محددة
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setEditingPromo((p) =>
                        p ? { ...p, targetType: "specific_products" } : null
                      )
                    }
                    className={`p-2.5 rounded-xl border text-center transition-all cursor-pointer ${
                      editingPromo.targetType === "specific_products"
                        ? "border-primary bg-primary/10 text-primary font-bold"
                        : "border-border bg-surface-secondary text-text-secondary hover:text-text-primary"
                    }`}
                  >
                    منتجات معينة
                  </button>
                </div>

                {/* Sub-selectors for categories */}
                {editingPromo.targetType === "specific_categories" && (
                  <div className="p-3 rounded-xl bg-surface-secondary/70 border border-border space-y-2">
                    <span className="font-bold text-text-secondary block text-2xs">
                      اختر التصنيفات المشمولة بالعرض:
                    </span>
                    <div className="grid grid-cols-2 gap-2">
                      {initialCategories.map((cat) => {
                        const isSelected = editingPromo.targetCategoryIds?.includes(cat.id);
                        return (
                          <label
                            key={cat.id}
                            className={`flex items-center gap-2 p-2 rounded-lg border text-2xs cursor-pointer ${
                              isSelected
                                ? "bg-surface border-primary text-primary font-bold"
                                : "bg-surface/50 border-border text-text-secondary"
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={isSelected}
                              onChange={(e) => {
                                const current = editingPromo.targetCategoryIds || [];
                                const next = e.target.checked
                                  ? [...current, cat.id]
                                  : current.filter((id) => id !== cat.id);
                                setEditingPromo((p) =>
                                  p ? { ...p, targetCategoryIds: next } : null
                                );
                              }}
                              className="rounded accent-primary"
                            />
                            <span>{cat.name.ar}</span>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Sub-selectors for products */}
                {editingPromo.targetType === "specific_products" && (
                  <div className="p-3 rounded-xl bg-surface-secondary/70 border border-border space-y-2">
                    <span className="font-bold text-text-secondary block text-2xs">
                      اختر المنتجات المشمولة بالعرض:
                    </span>
                    <div className="max-h-40 overflow-y-auto space-y-1.5 pr-1">
                      {initialProducts.map((prod) => {
                        const isSelected = editingPromo.targetProductIds?.includes(prod.id);
                        return (
                          <label
                            key={prod.id}
                            className={`flex items-center justify-between p-2 rounded-lg border text-2xs cursor-pointer ${
                              isSelected
                                ? "bg-surface border-primary text-primary font-bold"
                                : "bg-surface/50 border-border text-text-secondary"
                            }`}
                          >
                            <div className="flex items-center gap-2">
                              <input
                                type="checkbox"
                                checked={isSelected}
                                onChange={(e) => {
                                  const current = editingPromo.targetProductIds || [];
                                  const next = e.target.checked
                                    ? [...current, prod.id]
                                    : current.filter((id) => id !== prod.id);
                                  setEditingPromo((p) =>
                                    p ? { ...p, targetProductIds: next } : null
                                  );
                                }}
                                className="rounded accent-primary"
                              />
                              <span>{prod.name.ar}</span>
                            </div>
                            <span className="font-mono text-text-muted">{prod.price} ج.م</span>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* 6. Rules & Limits */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-border/60">
                <div className="space-y-1">
                  <label htmlFor={minOrderId} className="font-bold text-text-secondary block">
                    الحد الأدنى لقيمة الطلب (ج.م)
                  </label>
                  <input
                    id={minOrderId}
                    type="number"
                    min="0"
                    placeholder="0 = بدون حد أدنى"
                    value={editingPromo.minOrderAmount ?? ""}
                    onChange={(e) =>
                      setEditingPromo((p) =>
                        p ? { ...p, minOrderAmount: Number(e.target.value) } : null
                      )
                    }
                    className="w-full p-2.5 rounded-xl bg-surface-secondary border border-border focus:border-primary text-text-primary outline-hidden font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <label htmlFor={maxDiscountId} className="font-bold text-text-secondary block">
                    الحد الأقصى للخصم (سقف الخصم بالجنيه)
                  </label>
                  <input
                    id={maxDiscountId}
                    type="number"
                    min="1"
                    placeholder="فارغ = بدون سقف"
                    value={editingPromo.maxDiscountAmount ?? ""}
                    onChange={(e) =>
                      setEditingPromo((p) =>
                        p
                          ? {
                              ...p,
                              maxDiscountAmount: e.target.value ? Number(e.target.value) : undefined,
                            }
                          : null
                      )
                    }
                    className="w-full p-2.5 rounded-xl bg-surface-secondary border border-border focus:border-primary text-text-primary outline-hidden font-mono"
                  />
                </div>
              </div>

              {/* 7. Dates */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label htmlFor={startDateId} className="font-bold text-text-secondary block">
                    تاريخ بداية الصلاحية *
                  </label>
                  <input
                    id={startDateId}
                    type="date"
                    required
                    value={editingPromo.startDate || ""}
                    onChange={(e) =>
                      setEditingPromo((p) => (p ? { ...p, startDate: e.target.value } : null))
                    }
                    className="w-full p-2.5 rounded-xl bg-surface-secondary border border-border focus:border-primary text-text-primary outline-hidden font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <label htmlFor={endDateId} className="font-bold text-text-secondary block">
                    تاريخ انتهاء الصلاحية *
                  </label>
                  <input
                    id={endDateId}
                    type="date"
                    required
                    value={editingPromo.endDate || ""}
                    onChange={(e) =>
                      setEditingPromo((p) => (p ? { ...p, endDate: e.target.value } : null))
                    }
                    className="w-full p-2.5 rounded-xl bg-surface-secondary border border-border focus:border-primary text-text-primary outline-hidden font-mono"
                  />
                </div>
              </div>

              {/* 8. Usage Limits & Stacking */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-border/60">
                <div className="space-y-1">
                  <label htmlFor={usageLimitId} className="font-bold text-text-secondary block">
                    إجمالي مرات الاستخدام المسموحة
                  </label>
                  <input
                    id={usageLimitId}
                    type="number"
                    min="1"
                    placeholder="مثال: 500"
                    value={editingPromo.usageLimit ?? ""}
                    onChange={(e) =>
                      setEditingPromo((p) =>
                        p
                          ? {
                              ...p,
                              usageLimit: e.target.value ? Number(e.target.value) : undefined,
                            }
                          : null
                      )
                    }
                    className="w-full p-2.5 rounded-xl bg-surface-secondary border border-border focus:border-primary text-text-primary outline-hidden font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <label htmlFor={perCustomerId} className="font-bold text-text-secondary block">
                    الحد الأقصى لكل عميل
                  </label>
                  <input
                    id={perCustomerId}
                    type="number"
                    min="1"
                    value={editingPromo.perCustomerLimit ?? 1}
                    onChange={(e) =>
                      setEditingPromo((p) =>
                        p ? { ...p, perCustomerLimit: Number(e.target.value) } : null
                      )
                    }
                    className="w-full p-2.5 rounded-xl bg-surface-secondary border border-border focus:border-primary text-text-primary outline-hidden font-mono"
                  />
                </div>
              </div>

              {/* 9. Description */}
              <div className="space-y-1">
                <label htmlFor={descArId} className="font-bold text-text-secondary block">
                  وصف شروط العرض (يظهر للعميل)
                </label>
                <textarea
                  id={descArId}
                  rows={2}
                  placeholder="مثال: خصم خاص ساري عند طلب طبق رئيسي ومقبلات."
                  value={editingPromo.description?.ar || ""}
                  onChange={(e) =>
                    setEditingPromo((p) =>
                      p
                        ? {
                            ...p,
                            description: { ar: e.target.value, en: p.description?.en || "" },
                          }
                        : null
                    )
                  }
                  className="w-full p-2.5 rounded-xl bg-surface-secondary border border-border focus:border-primary text-text-primary outline-hidden"
                />
              </div>

              {/* 10. Toggles (Stacking & Active) */}
              <div className="p-3 rounded-2xl bg-surface-secondary/50 border border-border space-y-3">
                <label className="flex items-center justify-between cursor-pointer">
                  <div>
                    <span className="font-bold text-text-primary block">
                      السماح بدمج الخصم مع عناصر مخفضة مسبقاً (Stacking)
                    </span>
                    <span className="text-2xs text-text-muted">
                      إذا تم التعطيل، فلن يتم تطبيق الخصم على الأطباق التي تحمل سعراً ترويجياً مسبقاً.
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={editingPromo.allowStackingWithOtherDiscounts || false}
                    onChange={(e) =>
                      setEditingPromo((p) =>
                        p ? { ...p, allowStackingWithOtherDiscounts: e.target.checked } : null
                      )
                    }
                    className="w-4 h-4 accent-primary"
                  />
                </label>

                <div className="pt-2 border-t border-border/60">
                  <label className="flex items-center justify-between cursor-pointer">
                    <div>
                      <span className="font-bold text-text-primary block">تفعيل العرض فور الحفظ</span>
                      <span className="text-2xs text-text-muted">
                        عند التفعيل يصبح العرض متاحاً فوراً لزبائن المنيو والسلة.
                      </span>
                    </div>
                    <input
                      type="checkbox"
                      checked={editingPromo.isActive !== false}
                      onChange={(e) =>
                        setEditingPromo((p) =>
                          p ? { ...p, isActive: e.target.checked } : null
                        )
                      }
                      className="w-4 h-4 accent-primary"
                    />
                  </label>
                </div>
              </div>

              {/* Modal Buttons */}
              <div className="pt-4 border-t border-border flex items-center justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsModalOpen(false)}
                  className="text-xs"
                >
                  إلغاء
                </Button>
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="bg-primary hover:bg-primary-hover text-white text-xs font-bold px-6 shadow-sm"
                >
                  {isSubmitting ? "جاري الحفظ..." : "حفظ الكوبون في المحرك"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 6. DELETE CONFIRMATION DIALOG */}
      {promoToDelete && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-surface border border-border rounded-2xl p-6 space-y-4 shadow-xl">
            <div className="w-10 h-10 rounded-xl bg-danger/10 text-danger flex items-center justify-center">
              <Trash2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-text-primary">
                تأكيد حذف كود الخصم: {promoToDelete.code}
              </h3>
              <p className="text-xs text-text-muted mt-1 leading-relaxed">
                هل أنت متأكد من رغبتك في حذف هذا العرض نهائياً؟ لن يتمكن العملاء من استخدامه بعد الآن.
              </p>
            </div>
            <div className="pt-2 flex items-center justify-end gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPromoToDelete(null)}
                className="text-xs"
              >
                تراجع
              </Button>
              <Button
                size="sm"
                onClick={handleConfirmDelete}
                className="bg-danger hover:bg-danger/90 text-white text-xs font-bold"
              >
                تأكيد الحذف
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
