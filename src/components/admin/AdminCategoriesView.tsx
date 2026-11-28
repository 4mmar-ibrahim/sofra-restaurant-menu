"use client";

import React, { useState, useEffect, useMemo, useTransition } from "react";
import Image from "next/image";
import {
  Plus,
  Edit2,
  Trash2,
  Search,
  X,
  Eye,
  EyeOff,
  ArrowUp,
  ArrowDown,
  Layers,
  UtensilsCrossed,
  Image as ImageIcon,
  AlertTriangle,
  RotateCcw,
  Sparkles,
  Upload,
} from "lucide-react";
import type { Category, CategoryFormData } from "@/types";
import {
  getAllCategories,
  createCategory,
  updateCategory,
  deleteCategory,
  toggleCategoryVisibility,
  reorderCategories,
  getCategoryProductsCount,
  canDeleteCategory,
} from "@/lib/services/category-service";
import {
  translateArabicToEnglishSync,
  translateArabicToEnglish,
} from "@/lib/services/auto-translate";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Modal } from "@/components/ui/modal";
import { EmptyState } from "@/components/ui/empty-state";
import { useToast } from "@/components/ui/toast";

const IMAGE_PRESETS = [
  {
    name: "مقبلات وشوربات",
    url: "https://images.unsplash.com/photo-1541518763669-27fef04b14ea?auto=format&fit=crop&w=600&q=80",
  },
  {
    name: "مشاوي ولحوم",
    url: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=600&q=80",
  },
  {
    name: "حلويات ومخبوزات",
    url: "https://images.unsplash.com/photo-1579954115563-e72bf1381629?auto=format&fit=crop&w=600&q=80",
  },
  {
    name: "مشروبات وعصائر",
    url: "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=600&q=80",
  },
  {
    name: "أطباق أرز وبرياني",
    url: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=600&q=80",
  },
  {
    name: "سلطات ومقبلات خضراء",
    url: "https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=600&q=80",
  },
];

interface FormErrors {
  nameAr?: string;
  nameEn?: string;
  orderIndex?: string;
}

export function AdminCategoriesView() {
  const { showToast } = useToast();
  const [, startTransition] = useTransition();

  // State
  const [categories, setCategories] = useState<Category[]>([]);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [visibilityFilter, setVisibilityFilter] = useState<"all" | "active" | "hidden">("all");

  // Modal State for Add / Edit
  const [isFormOpen, setIsFormOpen] = useState<boolean>(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  // Form Fields
  const [formData, setFormData] = useState<CategoryFormData>({
    nameAr: "",
    nameEn: "",
    descriptionAr: "",
    descriptionEn: "",
    imageUrl: IMAGE_PRESETS[0].url,
    orderIndex: 1,
    isActive: true,
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const fileInputRef = React.useRef<HTMLInputElement | null>(null);

  // Upload Category Cover Image from device
  const handleCatImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      showToast({
        title: "حجم الملف كبير",
        description: "يرجى اختيار صورة بحجم أقل من 5 ميجابايت.",
        type: "error",
      });
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const base64 = event.target?.result as string;
      setFormData((prev) => ({ ...prev, imageUrl: base64 }));
      showToast({
        title: "تم رفع صورة القسم",
        description: "تم تحميل الصورة بنجاح.",
        type: "success",
      });
    };
    reader.readAsDataURL(file);
  };

  // Delete Confirmation State
  const [categoryToDelete, setCategoryToDelete] = useState<Category | null>(null);
  const [isDeleting, setIsDeleting] = useState<boolean>(false);

  // Load categories on client mount
  useEffect(() => {
    let isMounted = true;
    getAllCategories().then((data) => {
      if (isMounted) setCategories(data);
    });
    return () => {
      isMounted = false;
    };
  }, []);

  // Filtered Categories
  const filteredCategories = useMemo(() => {
    return categories.filter((cat) => {
      // Visibility Filter
      if (visibilityFilter === "active" && !cat.isActive) return false;
      if (visibilityFilter === "hidden" && cat.isActive) return false;

      // Search Query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchesAr = cat.name.ar.toLowerCase().includes(q);
        const matchesEn = cat.name.en.toLowerCase().includes(q);
        const matchesDesc =
          (cat.description?.ar || "").toLowerCase().includes(q) ||
          (cat.description?.en || "").toLowerCase().includes(q);
        if (!matchesAr && !matchesEn && !matchesDesc) return false;
      }

      return true;
    });
  }, [categories, visibilityFilter, searchQuery]);

  // Open Form for Adding New
  const handleOpenAddModal = () => {
    const nextOrder = categories.length > 0 ? Math.max(...categories.map((c) => c.orderIndex)) + 1 : 1;
    setEditingCategory(null);
    setFormData({
      nameAr: "",
      nameEn: "",
      descriptionAr: "",
      descriptionEn: "",
      imageUrl: IMAGE_PRESETS[0].url,
      orderIndex: nextOrder,
      isActive: true,
    });
    setErrors({});
    setIsFormOpen(true);
  };

  // Open Form for Editing Existing
  const handleOpenEditModal = (cat: Category) => {
    setEditingCategory(cat);
    setFormData({
      nameAr: cat.name.ar,
      nameEn: cat.name.en,
      descriptionAr: cat.description?.ar || "",
      descriptionEn: cat.description?.en || "",
      imageUrl: cat.imageUrl || IMAGE_PRESETS[0].url,
      orderIndex: cat.orderIndex,
      isActive: cat.isActive,
    });
    setErrors({});
    setIsFormOpen(true);
  };

  // Validate Form
  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.nameAr.trim()) {
      newErrors.nameAr = "اسم القسم بالعربية مطلوب.";
    } else if (formData.nameAr.trim().length < 2) {
      newErrors.nameAr = "يجب أن يتكون الاسم من حرفين على الأقل.";
    }

    // Auto-resolve English name if not entered
    const resolvedNameEn = formData.nameEn.trim() || translateArabicToEnglishSync(formData.nameAr);
    if (!formData.nameEn.trim() && resolvedNameEn) {
      setFormData((p) => ({ ...p, nameEn: resolvedNameEn }));
    }

    if (formData.orderIndex <= 0 || isNaN(formData.orderIndex)) {
      newErrors.orderIndex = "ترتيب العرض يجب أن يكون رقماً موجباً.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle Form Submission (Create or Update)
  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsSubmitting(true);
    try {
      const finalNameEn = formData.nameEn.trim() || translateArabicToEnglishSync(formData.nameAr);
      const finalDescEn = formData.descriptionEn.trim() || translateArabicToEnglishSync(formData.descriptionAr);

      if (editingCategory) {
        // Update
        const updated = await updateCategory(editingCategory.id, {
          name: { ar: formData.nameAr.trim(), en: finalNameEn },
          description: { ar: formData.descriptionAr.trim(), en: finalDescEn },
          imageUrl: formData.imageUrl,
          orderIndex: Number(formData.orderIndex),
          isActive: formData.isActive,
        });

        startTransition(() => {
          setCategories((prev) =>
            prev.map((c) => (c.id === editingCategory.id ? updated : c)).sort((a, b) => a.orderIndex - b.orderIndex)
          );
        });

        showToast({
          title: "تم تعديل القسم بنجاح",
          description: `تم حفظ تعديلات قسم "${updated.name.ar}".`,
          type: "success",
        });
      } else {
        // Create
        const created = await createCategory({
          name: { ar: formData.nameAr.trim(), en: finalNameEn },
          description: { ar: formData.descriptionAr.trim(), en: finalDescEn },
          imageUrl: formData.imageUrl,
          orderIndex: Number(formData.orderIndex),
          isActive: formData.isActive,
        });

        startTransition(() => {
          setCategories((prev) => [...prev, created].sort((a, b) => a.orderIndex - b.orderIndex));
        });

        showToast({
          title: "تم إنشاء القسم الجديد",
          description: `تم إضافة قسم "${created.name.ar}" إلى قائمة الطعام.`,
          type: "success",
        });
      }

      setIsFormOpen(false);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "حدث خطأ أثناء حفظ القسم.";
      showToast({
        title: "خطأ في العملية",
        description: msg,
        type: "error",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle Visibility Toggle
  const handleToggleVisibility = async (cat: Category) => {
    try {
      const updated = await toggleCategoryVisibility(cat.id);
      startTransition(() => {
        setCategories((prev) => prev.map((c) => (c.id === cat.id ? updated : c)));
      });

      showToast({
        title: updated.isActive ? "تم تفعيل ظهور القسم" : "تم إخفاء القسم",
        description: updated.isActive
          ? `أصبح قسم "${cat.name.ar}" متاحاً الآن في منيو الزبائن.`
          : `تم إخفاء قسم "${cat.name.ar}" من منيو الزبائن مؤقتاً.`,
        type: "info",
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "تعذر تعديل ظهور القسم.";
      showToast({
        title: "خطأ",
        description: msg,
        type: "error",
      });
    }
  };

  // Handle Quick Reorder (Move Up / Down)
  const handleMoveOrder = async (index: number, direction: "up" | "down") => {
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= categories.length) return;

    const reordered = [...categories];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(targetIndex, 0, moved);

    const orderedIds = reordered.map((c) => c.id);
    try {
      const result = await reorderCategories(orderedIds);
      startTransition(() => {
        setCategories(result);
      });
      showToast({
        title: "تم تحديث ترتيب الأقسام",
        description: `تم تعديل موضع قسم "${moved.name.ar}" بنجاح.`,
        type: "success",
      });
    } catch {
      showToast({
        title: "خطأ في الترتيب",
        description: "تعذر حفظ الترتيب الجديد للأقسام.",
        type: "error",
      });
    }
  };

  // Handle Category Deletion with Safety Validation
  const handleConfirmDelete = async () => {
    if (!categoryToDelete) return;

    const safety = canDeleteCategory(categoryToDelete.id);
    if (!safety.allowed) {
      showToast({
        title: "ممنوع الحذف",
        description: safety.reason,
        type: "error",
      });
      setCategoryToDelete(null);
      return;
    }

    setIsDeleting(true);
    try {
      await deleteCategory(categoryToDelete.id);
      startTransition(() => {
        setCategories((prev) => prev.filter((c) => c.id !== categoryToDelete.id));
      });

      showToast({
        title: "تم حذف القسم",
        description: `تم حذف قسم "${categoryToDelete.name.ar}" نهائياً من النظام.`,
        type: "info",
      });
      setCategoryToDelete(null);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "تعذر حذف القسم.";
      showToast({
        title: "فشل الحذف",
        description: msg,
        type: "error",
      });
    } finally {
      setIsDeleting(false);
    }
  };

  // Check product safety for the selected delete target
  const deleteSafetyInfo = categoryToDelete ? canDeleteCategory(categoryToDelete.id) : null;

  return (
    <div className="space-y-6 pb-16">
      {/* Header and Add Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-text-primary tracking-tight">
            إدارة تصنيفات وأقسام المنيو
          </h1>
          <p className="text-xs sm:text-sm text-text-secondary mt-1">
            إضافة وتعديل أقسام قائمة الطعام، وضبط ترتيب العرض، والتحكم في ظهورها للزبائن
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="primary"
            onClick={handleOpenAddModal}
            className="rounded-xl font-bold gap-1.5 px-4 shadow-2xs"
          >
            <Plus className="w-4 h-4" />
            <span>إضافة قسم جديد</span>
          </Button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <Card className="border-border/80 bg-surface shadow-xs">
        <CardContent className="p-4 sm:p-5">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
            {/* Search Input */}
            <div className="md:col-span-8 relative">
              <Search className="w-4 h-4 text-text-muted absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="ابحث بالاسم العربي، الإنجليزي، أو الوصف..."
                className="w-full pl-9 pr-10 py-2.5 text-xs rounded-xl bg-surface-secondary/60 border border-border focus:border-primary focus:bg-surface text-text-primary outline-hidden transition-all placeholder:text-text-muted"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-primary p-0.5"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Visibility Filter Dropdown */}
            <div className="md:col-span-3">
              <select
                value={visibilityFilter}
                onChange={(e) =>
                  setVisibilityFilter(e.target.value as "all" | "active" | "hidden")
                }
                className="w-full py-2.5 px-3 text-xs rounded-xl bg-surface-secondary/60 border border-border focus:border-primary text-text-primary outline-hidden cursor-pointer"
              >
                <option value="all">كافة الأقسام ({categories.length})</option>
                <option value="active">الأقسام النشطة فقط ({categories.filter((c) => c.isActive).length})</option>
                <option value="hidden">الأقسام المخفية ({categories.filter((c) => !c.isActive).length})</option>
              </select>
            </div>

            {/* Reset Button */}
            <div className="md:col-span-1 flex items-center">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  setSearchQuery("");
                  setVisibilityFilter("all");
                }}
                className="w-full rounded-xl text-xs font-bold text-text-muted hover:text-primary hover:bg-surface-secondary"
                title="إعادة تعيين الفلاتر"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Categories Content */}
      {filteredCategories.length === 0 ? (
        <EmptyState
          icon={<Layers className="w-8 h-8 text-text-muted" />}
          title="لا توجد أقسام مطابقة"
          description={
            searchQuery || visibilityFilter !== "all"
              ? "لم يتم العثور على أقسام تطابق البحث أو الفلترة المحددة. جرب تعديل مصطلحات البحث."
              : "لم تتم إضافة أي أقسام إلى قائمة الطعام بعد. اضغط على زر 'إضافة قسم جديد' للبدء."
          }
          action={
            searchQuery || visibilityFilter !== "all" ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setSearchQuery("");
                  setVisibilityFilter("all");
                }}
                className="rounded-xl font-bold"
              >
                مسح التصفية
              </Button>
            ) : (
              <Button
                type="button"
                variant="primary"
                size="sm"
                onClick={handleOpenAddModal}
                className="rounded-xl font-bold gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>إضافة أول قسم للمنيو</span>
              </Button>
            )
          }
        />
      ) : (
        <div className="space-y-4">
          {/* Desktop Table View (md and above) */}
          <Card className="hidden lg:block border-border/80 bg-surface shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-right min-w-[680px]">
                <thead className="bg-surface-secondary/70 text-text-muted border-b border-border uppercase text-2xs font-bold">
                  <tr>
                    <th className="py-3.5 px-4 text-center">الترتيب</th>
                    <th className="py-3.5 px-4">الصورة</th>
                    <th className="py-3.5 px-4">اسم القسم</th>
                    <th className="py-3.5 px-4">الوصف</th>
                    <th className="py-3.5 px-4 text-center">المنتجات التابعة</th>
                    <th className="py-3.5 px-4">حالة الظهور</th>
                    <th className="py-3.5 px-4 text-center">الإجراءات</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {filteredCategories.map((cat, index) => {
                    const productCount = getCategoryProductsCount(cat.id);

                    return (
                      <tr
                        key={cat.id}
                        className="hover:bg-surface-secondary/40 transition-colors group"
                      >
                        {/* Reorder and Rank */}
                        <td className="py-3 px-4 text-center">
                          <div className="flex items-center justify-center gap-1">
                            <span className="font-mono font-bold text-text-muted w-6 text-center">
                              #{cat.orderIndex}
                            </span>
                            <div className="flex flex-col gap-0.5">
                              <button
                                type="button"
                                disabled={index === 0}
                                onClick={() => handleMoveOrder(index, "up")}
                                className="p-0.5 rounded text-text-muted hover:text-primary hover:bg-surface-secondary disabled:opacity-20 cursor-pointer"
                                title="تحريك للأعلى"
                              >
                                <ArrowUp className="w-3 h-3" />
                              </button>
                              <button
                                type="button"
                                disabled={index === categories.length - 1}
                                onClick={() => handleMoveOrder(index, "down")}
                                className="p-0.5 rounded text-text-muted hover:text-primary hover:bg-surface-secondary disabled:opacity-20 cursor-pointer"
                                title="تحريك للأسفل"
                              >
                                <ArrowDown className="w-3 h-3" />
                              </button>
                            </div>
                          </div>
                        </td>

                        {/* Image Thumbnail */}
                        <td className="py-3 px-4">
                          <div className="relative w-12 h-12 rounded-xl overflow-hidden bg-surface-secondary border border-border shrink-0">
                            {cat.imageUrl ? (
                              <Image
                                src={cat.imageUrl}
                                alt={cat.name.ar}
                                fill
                                sizes="48px"
                                className="object-cover"
                              />
                            ) : (
                              <UtensilsCrossed className="w-5 h-5 text-text-muted m-auto" />
                            )}
                          </div>
                        </td>

                        {/* Name (Arabic & English) */}
                        <td className="py-3 px-4">
                          <span className="font-bold text-text-primary text-xs block">
                            {cat.name.ar}
                          </span>
                          <span className="font-mono text-2xs text-text-muted block mt-0.5">
                            {cat.name.en}
                          </span>
                        </td>

                        {/* Description */}
                        <td className="py-3 px-4 max-w-xs text-text-secondary">
                          <p className="text-2xs truncate">
                            {cat.description?.ar || "لا يوجد وصف مدخل"}
                          </p>
                        </td>

                        {/* Products Count */}
                        <td className="py-3 px-4 text-center">
                          <span className="inline-flex items-center gap-1 font-mono font-bold text-xs px-2 py-0.5 rounded-lg bg-surface-secondary text-text-primary border border-border">
                            <span>{productCount}</span>
                            <span className="text-2xs text-text-muted font-normal">أطباق</span>
                          </span>
                        </td>

                        {/* Visibility Toggle */}
                        <td className="py-3 px-4">
                          <button
                            type="button"
                            onClick={() => handleToggleVisibility(cat)}
                            className="inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            <Badge variant={cat.isActive ? "success" : "outline"}>
                              {cat.isActive ? "ظاهر للزبائن" : "مخفي مؤقتاً"}
                            </Badge>
                          </button>
                        </td>

                        {/* Actions */}
                        <td className="py-3 px-4 text-center">
                          <div className="flex items-center justify-center gap-1.5">
                            {/* Toggle Quick Action */}
                            <button
                              type="button"
                              onClick={() => handleToggleVisibility(cat)}
                              className="p-1.5 rounded-lg text-text-secondary hover:text-text-primary hover:bg-surface-secondary transition-colors cursor-pointer"
                              title={cat.isActive ? "إخفاء القسم" : "إظهار القسم"}
                            >
                              {cat.isActive ? (
                                <EyeOff className="w-3.5 h-3.5" />
                              ) : (
                                <Eye className="w-3.5 h-3.5" />
                              )}
                            </button>

                            {/* Edit Button */}
                            <button
                              type="button"
                              onClick={() => handleOpenEditModal(cat)}
                              className="p-1.5 rounded-lg text-text-secondary hover:text-primary hover:bg-surface-secondary transition-colors cursor-pointer"
                              title="تعديل بيانات القسم"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>

                            {/* Delete Button */}
                            <button
                              type="button"
                              onClick={() => setCategoryToDelete(cat)}
                              className="p-1.5 rounded-lg text-text-muted hover:text-danger hover:bg-danger-subtle/40 transition-colors cursor-pointer"
                              title="حذف القسم"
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
          </Card>

          {/* Mobile Card List (under md) */}
          <div className="lg:hidden space-y-3">
            {filteredCategories.map((cat, index) => {
              const productCount = getCategoryProductsCount(cat.id);

              return (
                <Card
                  key={cat.id}
                  className="p-4 border-border/80 bg-surface shadow-xs space-y-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="relative w-12 h-12 rounded-xl overflow-hidden bg-surface-secondary border border-border shrink-0">
                        {cat.imageUrl ? (
                          <Image
                            src={cat.imageUrl}
                            alt={cat.name.ar}
                            fill
                            sizes="48px"
                            className="object-cover"
                          />
                        ) : (
                          <UtensilsCrossed className="w-5 h-5 text-text-muted m-auto" />
                        )}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-2xs text-text-muted">
                            #{cat.orderIndex}
                          </span>
                          <h4 className="font-bold text-xs text-text-primary">
                            {cat.name.ar}
                          </h4>
                        </div>
                        <span className="font-mono text-2xs text-text-muted block">
                          {cat.name.en}
                        </span>
                      </div>
                    </div>

                    <Badge variant={cat.isActive ? "success" : "outline"} className="text-2xs">
                      {cat.isActive ? "ظاهر" : "مخفي"}
                    </Badge>
                  </div>

                  {cat.description?.ar && (
                    <p className="text-2xs text-text-secondary leading-relaxed line-clamp-2">
                      {cat.description.ar}
                    </p>
                  )}

                  <div className="flex items-center justify-between text-2xs pt-2 border-t border-border/50">
                    <span className="text-text-muted">
                      المنتجات المرتبطة: <b className="text-text-primary">{productCount}</b>
                    </span>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={index === 0}
                        onClick={() => handleMoveOrder(index, "up")}
                        className="p-1 rounded border border-border text-text-muted disabled:opacity-20"
                        title="أعلى"
                      >
                        <ArrowUp className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        disabled={index === categories.length - 1}
                        onClick={() => handleMoveOrder(index, "down")}
                        className="p-1 rounded border border-border text-text-muted disabled:opacity-20"
                        title="أسفل"
                      >
                        <ArrowDown className="w-3 h-3" />
                      </button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => handleOpenEditModal(cat)}
                        className="h-7 text-2xs px-2.5 rounded-lg"
                      >
                        تعديل
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setCategoryToDelete(cat)}
                        className="h-7 text-2xs px-2 text-danger hover:bg-danger-subtle/30"
                      >
                        حذف
                      </Button>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {/* Add / Edit Category Modal */}
      <Modal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        title={editingCategory ? `تعديل قسم: ${editingCategory.name.ar}` : "إضافة قسم جديد للمنيو"}
        size="lg"
        footer={
          <div className="flex items-center justify-end gap-2 w-full">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsFormOpen(false)}
              disabled={isSubmitting}
            >
              إلغاء
            </Button>
            <Button
              type="button"
              variant="primary"
              size="sm"
              isLoading={isSubmitting}
              onClick={handleSubmitForm}
              className="font-bold"
            >
              {editingCategory ? "حفظ التعديلات" : "إضافة القسم"}
            </Button>
          </div>
        }
      >
        <form onSubmit={handleSubmitForm} className="space-y-4 text-xs text-right">
          {/* Bilingual Names with Instant Auto-Translate */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <label htmlFor="catNameAr" className="font-bold text-text-primary block">
                  اسم القسم (بالعربية) <span className="text-danger">*</span>
                </label>
                <span className="text-[10px] text-amber-700 dark:text-amber-300 font-semibold bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/20">
                  يكفي العربي فقط ✨
                </span>
              </div>
              <input
                id="catNameAr"
                type="text"
                value={formData.nameAr}
                onChange={(e) => {
                  const val = e.target.value;
                  const autoEn = translateArabicToEnglishSync(val);
                  setFormData((p) => ({ ...p, nameAr: val, nameEn: autoEn }));
                }}
                onBlur={(e) => {
                  if (e.target.value.trim()) {
                    translateArabicToEnglish(e.target.value).then((res) => {
                      if (res) setFormData((p) => ({ ...p, nameEn: res }));
                    });
                  }
                }}
                placeholder="مثال: طواجن ومشاوي بلدية"
                className={`w-full p-2.5 rounded-xl bg-surface-secondary border text-text-primary outline-hidden ${
                  errors.nameAr ? "border-danger focus:border-danger" : "border-border focus:border-primary"
                }`}
              />
              {errors.nameAr && <span className="text-2xs text-danger block">{errors.nameAr}</span>}
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <label htmlFor="catNameEn" className="font-bold text-text-secondary flex items-center gap-1.5">
                  <span>اسم القسم (مترجم تلقائياً)</span>
                  <span className="text-[9px] text-emerald-700 dark:text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded-full font-bold">
                    تلقائي ✨
                  </span>
                </label>
                <button
                  type="button"
                  onClick={() => {
                    const auto = translateArabicToEnglishSync(formData.nameAr);
                    setFormData((p) => ({ ...p, nameEn: auto }));
                  }}
                  className="text-[10px] text-primary hover:underline font-bold"
                  title="إعادة الترجمة من الاسم العربي"
                >
                  إعادة الترجمة ↺
                </button>
              </div>
              <input
                id="catNameEn"
                type="text"
                value={formData.nameEn}
                onChange={(e) => setFormData((p) => ({ ...p, nameEn: e.target.value }))}
                placeholder="Tajins & Baladi Grills"
                dir="ltr"
                className="w-full p-2.5 rounded-xl bg-surface-secondary/70 border border-border focus:border-primary text-text-primary outline-hidden font-sans"
              />
            </div>
          </div>

          {/* Bilingual Description with Instant Auto-Translate */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label htmlFor="catDescAr" className="font-bold text-text-secondary block">
                الوصف التعريفي (بالعربية)
              </label>
              <textarea
                id="catDescAr"
                rows={2}
                value={formData.descriptionAr}
                onChange={(e) => {
                  const val = e.target.value;
                  const autoEn = translateArabicToEnglishSync(val);
                  setFormData((p) => ({ ...p, descriptionAr: val, descriptionEn: autoEn }));
                }}
                onBlur={(e) => {
                  if (e.target.value.trim()) {
                    translateArabicToEnglish(e.target.value).then((res) => {
                      if (res) setFormData((p) => ({ ...p, descriptionEn: res }));
                    });
                  }
                }}
                placeholder="نبذة مختصرة عن الأصناف التابعة لهذا القسم..."
                className="w-full p-2.5 rounded-xl bg-surface-secondary border border-border focus:border-primary text-text-primary outline-hidden"
              />
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <label htmlFor="catDescEn" className="font-bold text-text-secondary flex items-center gap-1.5">
                  <span>الوصف (مترجم تلقائياً)</span>
                  <span className="text-[9px] text-emerald-700 dark:text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded-full font-bold">
                    تلقائي ✨
                  </span>
                </label>
                <button
                  type="button"
                  onClick={() => {
                    const auto = translateArabicToEnglishSync(formData.descriptionAr);
                    setFormData((p) => ({ ...p, descriptionEn: auto }));
                  }}
                  className="text-[10px] text-primary hover:underline font-bold"
                >
                  إعادة الترجمة ↺
                </button>
              </div>
              <textarea
                id="catDescEn"
                rows={2}
                value={formData.descriptionEn}
                onChange={(e) => setFormData((p) => ({ ...p, descriptionEn: e.target.value }))}
                placeholder="Short description of this category..."
                dir="ltr"
                className="w-full p-2.5 rounded-xl bg-surface-secondary/70 border border-border focus:border-primary text-text-primary outline-hidden font-sans"
              />
            </div>
          </div>

          {/* Image Upload & URL Selection */}
          <div className="space-y-3 pt-2 border-t border-border/60">
            <div className="flex items-center justify-between">
              <label htmlFor="catImageUrl" className="font-bold text-text-primary block text-xs">
                صورة الغلاف للقسم
              </label>
              <span className="text-2xs text-text-muted font-normal">
                رفع من جهازك أو وضع رابط أو اختيار سريع
              </span>
            </div>

            {/* Hidden native file input */}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleCatImageUpload}
              className="hidden"
            />

            <div className="p-3 rounded-2xl bg-surface-secondary/60 border border-border space-y-2.5">
              <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                <div className="relative w-14 h-14 rounded-xl overflow-hidden bg-surface border-2 border-border shadow-2xs shrink-0 flex items-center justify-center">
                  {formData.imageUrl ? (
                    <Image
                      src={formData.imageUrl}
                      alt="معاينة"
                      fill
                      sizes="56px"
                      className="object-cover"
                    />
                  ) : (
                    <ImageIcon className="w-6 h-6 text-text-muted m-auto" />
                  )}
                </div>

                <div className="flex-1 w-full space-y-2">
                  <div className="flex items-center gap-2">
                    <Button
                      type="button"
                      variant="primary"
                      size="sm"
                      onClick={() => fileInputRef.current?.click()}
                      className="rounded-xl font-bold gap-1.5 text-xs px-3 shadow-2xs cursor-pointer"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>رفع صورة من جهازك</span>
                    </Button>

                    {formData.imageUrl && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setFormData((p) => ({ ...p, imageUrl: "" }));
                          if (fileInputRef.current) fileInputRef.current.value = "";
                        }}
                        className="rounded-xl font-bold gap-1 text-xs text-text-muted hover:text-danger cursor-pointer"
                        title="حذف الصورة"
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>إزالة</span>
                      </Button>
                    )}
                  </div>

                  <input
                    id="catImageUrl"
                    type="url"
                    value={formData.imageUrl}
                    onChange={(e) => setFormData((p) => ({ ...p, imageUrl: e.target.value }))}
                    placeholder="أو الصق رابط الصورة المباشر هنا (https://...)"
                    dir="ltr"
                    className="w-full p-2.5 rounded-xl bg-surface border border-border focus:border-primary text-text-primary text-2xs outline-hidden font-mono shadow-2xs"
                  />
                </div>
              </div>

              {/* Quick Image Presets */}
              <div className="pt-2 border-t border-border/40">
                <span className="text-2xs text-text-muted font-medium flex items-center gap-1 mb-1.5">
                  <Sparkles className="w-3 h-3 text-primary" />
                  <span>نماذج صور سريعة:</span>
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {IMAGE_PRESETS.map((preset, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setFormData((p) => ({ ...p, imageUrl: preset.url }))}
                      className={`px-2.5 py-1 rounded-xl text-2xs border transition-all cursor-pointer ${
                        formData.imageUrl === preset.url
                          ? "bg-primary text-white border-primary font-bold shadow-2xs"
                          : "bg-surface text-text-secondary border-border hover:bg-surface-secondary"
                      }`}
                    >
                      {preset.name}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Display Order & Visibility Toggle */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-border/60 items-center">
            <div className="space-y-1">
              <label htmlFor="catOrderIndex" className="font-bold text-text-primary block">
                ترتيب الظهور في القائمة
              </label>
              <input
                id="catOrderIndex"
                type="number"
                min={1}
                value={formData.orderIndex}
                onChange={(e) => setFormData((p) => ({ ...p, orderIndex: Number(e.target.value) }))}
                className="w-full p-2.5 rounded-xl bg-surface-secondary border border-border focus:border-primary text-text-primary outline-hidden font-mono"
              />
              {errors.orderIndex && (
                <span className="text-2xs text-danger block">{errors.orderIndex}</span>
              )}
            </div>

            <div className="space-y-1 pt-4 sm:pt-0">
              <label className="font-bold text-text-primary block">حالة التفعيل والظهور</label>
              <label className="flex items-center gap-2 p-2.5 rounded-xl bg-surface-secondary/70 border border-border cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.isActive}
                  onChange={(e) => setFormData((p) => ({ ...p, isActive: e.target.checked }))}
                  className="rounded text-primary focus:ring-primary w-4 h-4 cursor-pointer"
                />
                <span className="text-xs font-bold text-text-primary">
                  تفعيل ظهور هذا القسم للزبائن في المنيو
                </span>
              </label>
            </div>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal with Strict Safety Check */}
      {categoryToDelete && (
        <Modal
          isOpen={!!categoryToDelete}
          onClose={() => setCategoryToDelete(null)}
          title={`حذف قسم: ${categoryToDelete.name.ar}`}
          size="sm"
          footer={
            <div className="flex items-center justify-end gap-2 w-full">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setCategoryToDelete(null)}
                disabled={isDeleting}
              >
                تراجع
              </Button>
              {deleteSafetyInfo?.allowed ? (
                <Button
                  type="button"
                  variant="danger"
                  size="sm"
                  isLoading={isDeleting}
                  onClick={handleConfirmDelete}
                  className="font-bold"
                >
                  تأكيد الحذف
                </Button>
              ) : (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setCategoryToDelete(null)}
                >
                  حسناً، فهمت
                </Button>
              )}
            </div>
          }
        >
          <div className="space-y-3 text-xs text-right">
            {deleteSafetyInfo && !deleteSafetyInfo.allowed ? (
              <div className="p-3.5 rounded-xl bg-danger-subtle/50 border border-danger/20 text-danger space-y-2">
                <div className="flex items-center gap-2 font-bold text-sm">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>لا يمكن حذف هذا القسم حالياً!</span>
                </div>
                <p className="text-2xs text-text-primary leading-relaxed">
                  {deleteSafetyInfo.reason}
                </p>
                <div className="text-2xs font-bold pt-1 border-t border-danger/20">
                  يرجى التوجه إلى شاشة المنتجات وتعديل قسم الأطباق التابعة أو حذفها أولاً لتتمكن من حذف هذا القسم بأمان.
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-danger font-bold">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>تأكيد الحذف النهائي</span>
                </div>
                <p className="text-text-secondary leading-relaxed">
                  هل أنت متأكد من رغبتك في حذف قسم &quot;{categoryToDelete.name.ar}&quot;؟ لن يظهر هذا القسم بعد الآن في منيو الزبائن أو لوحة الإدارة.
                </p>
              </div>
            )}
          </div>
        </Modal>
      )}
    </div>
  );
}
