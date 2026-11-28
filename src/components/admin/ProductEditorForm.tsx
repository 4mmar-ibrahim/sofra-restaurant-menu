"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Save,
  Plus,
  Trash2,
  Image as ImageIcon,
  CheckCircle2,
  Clock,
  Flame,
  Star,
  Sparkles,
  UtensilsCrossed,
  Eye,
  Check,
  Upload,
} from "lucide-react";
import type {
  MenuItem,
  Category,
  MenuItemVariant,
  MenuItemModifier,
  MenuItemModifierOption,
} from "@/types";
import { createProduct, updateProduct } from "@/lib/services/product-service";
import {
  translateArabicToEnglish,
} from "@/lib/services/auto-translate";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/components/ui/toast";
import { formatCurrency } from "@/lib/utils";

const SAMPLE_IMAGE_PRESETS = [
  {
    name: "مشاوي مشكلة فاخرة",
    url: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=800&q=80",
  },
  {
    name: "حمص باللحم والصنوبر",
    url: "https://images.unsplash.com/photo-1541518763669-27fef04b14ea?auto=format&fit=crop&w=800&q=80",
  },
  {
    name: "كبسة لحم حائلي",
    url: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=800&q=80",
  },
  {
    name: "فتوش وسلطة شامية",
    url: "https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=800&q=80",
  },
  {
    name: "كنافة نابلسية بالجبن",
    url: "https://images.unsplash.com/photo-1579954115563-e72bf1381629?auto=format&fit=crop&w=800&q=80",
  },
  {
    name: "عصير برتقال ورمان طازج",
    url: "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=800&q=80",
  },
];

const ALLERGEN_OPTIONS = [
  "غلوتين (قمح)",
  "مكسرات",
  "سمسم",
  "مشتقات حليب",
  "بيض",
  "صويا",
  "فول سوداني",
  "مأكولات بحرية",
];

interface ProductEditorFormProps {
  initialProduct?: MenuItem;
  categories: Category[];
  isEditing?: boolean;
}

export function ProductEditorForm({
  initialProduct,
  categories,
  isEditing = false,
}: ProductEditorFormProps) {
  const router = useRouter();
  const { showToast } = useToast();

  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  // Form Fields State
  const [nameAr, setNameAr] = useState<string>(initialProduct?.name.ar || "");
  const [descriptionAr, setDescriptionAr] = useState<string>(
    initialProduct?.description?.ar || ""
  );
  const [categoryId, setCategoryId] = useState<string>(
    initialProduct?.categoryId || categories[0]?.id || ""
  );
  const [price, setPrice] = useState<number | string>(initialProduct?.price ?? 45);
  const [originalPrice, setOriginalPrice] = useState<number | string>(
    initialProduct?.originalPrice ?? ""
  );
  const [imageUrl, setImageUrl] = useState<string>(
    initialProduct?.imageUrl ?? ""
  );
  const [galleryInput, setGalleryInput] = useState<string>("");
  const [galleryImages, setGalleryImages] = useState<string[]>(
    initialProduct?.galleryImages || []
  );

  const fileInputRef = React.useRef<HTMLInputElement | null>(null);
  const galleryFileInputRef = React.useRef<HTMLInputElement | null>(null);

  // Upload Main Image from device (converts to base64 Data URL)
  const handleMainImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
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
      setImageUrl(base64);
      showToast({
        title: "تم رفع صورة الطبق",
        description: "تم تحميل الصورة بنجاح وتحديث المعاينة الفورية.",
        type: "success",
      });
    };
    reader.readAsDataURL(file);
  };

  // Upload Additional Gallery Image from device
  const handleGalleryImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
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
      setGalleryImages((prev) => [...prev, base64]);
      showToast({
        title: "تمت إضافة صورة للمعرض",
        description: "أضيفت الصورة بنجاح إلى صور المعرض الإضافية للطبق.",
        type: "success",
      });
    };
    reader.readAsDataURL(file);
  };

  // Configuration & Status
  const [isAvailable, setIsAvailable] = useState<boolean>(
    initialProduct?.isAvailable ?? true
  );
  const [isVisible, setIsVisible] = useState<boolean>(
    initialProduct?.isVisible ?? true
  );
  const [isFeatured, setIsFeatured] = useState<boolean>(
    initialProduct?.isFeatured ?? false
  );
  const [isBestSeller, setIsBestSeller] = useState<boolean>(
    initialProduct?.isBestSeller ?? false
  );
  const [isNew, setIsNew] = useState<boolean>(initialProduct?.isNew ?? false);
  const [prepTimeMinutes, setPrepTimeMinutes] = useState<number | string>(
    initialProduct?.prepTimeMinutes ?? 20
  );
  const [calories, setCalories] = useState<number | string>(
    initialProduct?.calories ?? 450
  );
  const [allergens, setAllergens] = useState<string[]>(
    initialProduct?.allergens || []
  );

  // Variants (Sizes & Price Points)
  const [variants, setVariants] = useState<MenuItemVariant[]>(
    initialProduct?.variants ? JSON.parse(JSON.stringify(initialProduct.variants)) : []
  );

  // Add-on Groups & Modifiers
  const [modifiers, setModifiers] = useState<MenuItemModifier[]>(
    initialProduct?.modifiers ? JSON.parse(JSON.stringify(initialProduct.modifiers)) : []
  );

  // Validation Errors
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Toggle Allergen Tag
  const toggleAllergen = (item: string) => {
    setAllergens((prev) =>
      prev.includes(item) ? prev.filter((a) => a !== item) : [...prev, item]
    );
  };

  // Add Gallery Image URL
  const handleAddGalleryImage = () => {
    if (galleryInput.trim()) {
      setGalleryImages((prev) => [...prev, galleryInput.trim()]);
      setGalleryInput("");
    }
  };

  const handleRemoveGalleryImage = (index: number) => {
    setGalleryImages((prev) => prev.filter((_, idx) => idx !== index));
  };

  // Variant Helpers
  const handleAddVariant = () => {
    const newVariant: MenuItemVariant = {
      id: `var-${Date.now()}`,
      name: { ar: "حجم جديد", en: "New Size" },
      price: Number(price) || 0,
      isDefault: variants.length === 0,
    };
    setVariants((prev) => [...prev, newVariant]);
  };

  const handleRemoveVariant = (id: string) => {
    setVariants((prev) => prev.filter((v) => v.id !== id));
  };

  const handleUpdateVariant = (id: string, updates: Partial<MenuItemVariant>) => {
    setVariants((prev) =>
      prev.map((v) => {
        if (v.id === id) {
          return { ...v, ...updates };
        }
        // If this one becomes default, others lose default
        if (updates.isDefault) {
          return { ...v, isDefault: false };
        }
        return v;
      })
    );
  };

  // Modifier Group Helpers
  const handleAddModifierGroup = () => {
    const newGroup: MenuItemModifier = {
      id: `mod-${Date.now()}`,
      name: { ar: "مجموعة إضافات جديدة", en: "New Add-on Group" },
      required: false,
      minSelections: 0,
      maxSelections: 1,
      options: [
        {
          id: `opt-${Date.now()}-1`,
          name: { ar: "خيار أول", en: "First Option" },
          price: 0,
          isDefault: true,
        },
      ],
    };
    setModifiers((prev) => [...prev, newGroup]);
  };

  const handleRemoveModifierGroup = (groupId: string) => {
    setModifiers((prev) => prev.filter((g) => g.id !== groupId));
  };

  const handleUpdateModifierGroup = (
    groupId: string,
    updates: Partial<MenuItemModifier>
  ) => {
    setModifiers((prev) =>
      prev.map((g) => (g.id === groupId ? { ...g, ...updates } : g))
    );
  };

  const handleAddModifierOption = (groupId: string) => {
    const newOpt: MenuItemModifierOption = {
      id: `opt-${Date.now()}`,
      name: { ar: "إضافة إضافية", en: "Extra Add-on" },
      price: 5,
    };
    setModifiers((prev) =>
      prev.map((g) => {
        if (g.id === groupId) {
          return { ...g, options: [...g.options, newOpt] };
        }
        return g;
      })
    );
  };

  const handleRemoveModifierOption = (groupId: string, optionId: string) => {
    setModifiers((prev) =>
      prev.map((g) => {
        if (g.id === groupId) {
          return { ...g, options: g.options.filter((o) => o.id !== optionId) };
        }
        return g;
      })
    );
  };

  const handleUpdateModifierOption = (
    groupId: string,
    optionId: string,
    updates: Partial<MenuItemModifierOption>
  ) => {
    setModifiers((prev) =>
      prev.map((g) => {
        if (g.id === groupId) {
          return {
            ...g,
            options: g.options.map((o) => (o.id === optionId ? { ...o, ...updates } : o)),
          };
        }
        return g;
      })
    );
  };

  // Comprehensive Form Validation
  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!nameAr.trim()) {
      newErrors.nameAr = "اسم الصنف بالعربية مطلوب.";
    } else if (nameAr.trim().length < 2) {
      newErrors.nameAr = "يجب أن يتكون الاسم من حرفين على الأقل.";
    }

    if (!categories.some((category) => category.id === categoryId)) {
      newErrors.categoryId = "يرجى تحديد قسم الصنف.";
    }

    const numericPrice = Number(price);
    if (isNaN(numericPrice) || numericPrice < 0) {
      newErrors.price = "السعر يجب أن يكون رقماً غير سالب (0 أو أكثر).";
    }

    if (originalPrice !== "") {
      const numOrig = Number(originalPrice);
      if (isNaN(numOrig) || numOrig < 0) {
        newErrors.originalPrice = "السعر الأصلي يجب ألا يكون سالباً.";
      }
    }

    // Check Variants
    variants.forEach((v, idx) => {
      if (!v.name.ar.trim()) {
        newErrors[`variant_${idx}_nameAr`] = `اسم الحجم #${idx + 1} بالعربية مطلوب.`;
      }
      if (isNaN(v.price) || v.price < 0) {
        newErrors[`variant_${idx}_price`] = `سعر الحجم #${idx + 1} يجب ألا يكون سالباً.`;
      }
    });

    // Check Modifier Groups Rules
    modifiers.forEach((g, gIdx) => {
      if (!g.name.ar.trim()) {
        newErrors[`modGroup_${gIdx}_name`] = `اسم مجموعة الإضافات #${gIdx + 1} مطلوب.`;
      }
      const min = g.minSelections ?? 0;
      const max = g.maxSelections ?? 1;

      if (min < 0) {
        newErrors[`modGroup_${gIdx}_min`] = "الحد الأدنى لا يمكن أن يكون سالباً.";
      }
      if (max < min) {
        newErrors[`modGroup_${gIdx}_max`] = "الحد الأقصى يجب أن يكون مساوياً أو أكبر من الحد الأدنى.";
      }
      if (min > g.options.length) {
        newErrors[`modGroup_${gIdx}_min`] = `الحد الأدنى (${min}) أكبر من عدد الخيارات المتاحة (${g.options.length}).`;
      }

      g.options.forEach((opt, oIdx) => {
        if (!opt.name.ar.trim()) {
          newErrors[`modGroup_${gIdx}_opt_${oIdx}_name`] = "اسم الخيار مطلوب.";
        }
        if (isNaN(opt.price) || opt.price < 0) {
          newErrors[`modGroup_${gIdx}_opt_${oIdx}_price`] = "سعر الخيار لا يمكن أن يكون سالباً.";
        }
      });
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle Form Submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      showToast({
        title: "خطأ في المدخلات",
        description: "يرجى مراجعة الحقول المشار إليها وتصحيح الأخطاء قبل الحفظ.",
        type: "error",
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const translatedName = async (name: { ar: string; en: string }) => ({
        ar: name.ar.trim(),
        en: await translateArabicToEnglish(name.ar),
      });
      const [finalEnName, finalEnDesc, translatedVariants, translatedModifiers] = await Promise.all([
        translateArabicToEnglish(nameAr),
        translateArabicToEnglish(descriptionAr),
        Promise.all(variants.map(async (variant) => ({ ...variant, name: await translatedName(variant.name) }))),
        Promise.all(modifiers.map(async (group) => ({
          ...group,
          name: await translatedName(group.name),
          options: await Promise.all(group.options.map(async (option) => ({ ...option, name: await translatedName(option.name) }))),
        }))),
      ]);

      const productPayload: Omit<MenuItem, "id"> = {
        categoryId,
        name: { ar: nameAr.trim(), en: finalEnName },
        description: { ar: descriptionAr.trim(), en: finalEnDesc },
        price: Number(price),
        originalPrice: originalPrice !== "" ? Number(originalPrice) : undefined,
        imageUrl: imageUrl.trim() || undefined,
        galleryImages: galleryImages.filter((img) => img.trim().length > 0),
        variants: translatedVariants.length > 0 ? translatedVariants : undefined,
        modifiers: translatedModifiers.length > 0 ? translatedModifiers : undefined,
        isAvailable,
        isVisible,
        isFeatured,
        isBestSeller,
        isNew,
        prepTimeMinutes: prepTimeMinutes !== "" ? Number(prepTimeMinutes) : 20,
        calories: calories !== "" ? Number(calories) : undefined,
        allergens: allergens.length > 0 ? allergens : undefined,
        orderIndex: initialProduct?.orderIndex || 1,
      };

      if (isEditing && initialProduct) {
        await updateProduct(initialProduct.id, productPayload);
        showToast({
          title: "تم حفظ التعديلات",
          description: `تم تحديث بيانات طبق "${nameAr}" بنجاح في المنيو.`,
          type: "success",
        });
      } else {
        await createProduct(productPayload);
        showToast({
          title: "تمت إضافة الصنف",
          description: `تم إدراج طبق "${nameAr}" بنجاح في قائمة الطعام.`,
          type: "success",
        });
      }

      router.push("/admin/products");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "حدث خطأ أثناء حفظ الصنف.";
      showToast({
        title: "فشل الحفظ",
        description: msg,
        type: "error",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Selected Category Info for Preview
  const selectedCatObj = categories.find((c) => c.id === categoryId);

  return (
    <form onSubmit={handleSubmit} className="mx-auto max-w-7xl space-y-4 pb-6">
      <header className="space-y-2">
        <Link
          href="/admin/products"
          className="inline-flex min-h-10 items-center gap-2 rounded-lg text-sm font-semibold text-text-secondary hover:text-primary"
        >
          <ArrowRight className="size-4" aria-hidden="true" />
          الأصناف
        </Link>
        <h1 className="break-words text-2xl font-black text-text-primary sm:text-3xl">
          {isEditing ? `تعديل ${initialProduct?.name.ar}` : "إضافة صنف جديد"}
        </h1>
      </header>

      <div className="sticky top-14 z-20 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-xl border border-border bg-surface px-3 py-2 shadow-xs lg:top-16 sm:px-4">
        <nav aria-label="أقسام بيانات الصنف" className="order-2 flex w-full gap-3 overflow-x-auto text-xs font-semibold text-text-secondary sm:order-0 sm:w-auto">
          {[
            { href: "#product-details", label: "البيانات والأسعار" },
            { href: "#product-images", label: "الصور" },
            { href: "#product-availability", label: "التوفر" },
            { href: "#product-options", label: "الأحجام والإضافات" },
            { href: "#product-preview", label: "المعاينة" },
          ].map(({ href, label }) => (
            <a key={href} href={href} className="inline-flex min-h-8 shrink-0 items-center rounded-md hover:text-primary focus-visible:text-primary">{label}</a>
          ))}
        </nav>
        <div className="flex w-full items-center gap-2 sm:ms-auto sm:w-auto">
          <Button type="button" variant="outline" onClick={() => router.push("/admin/products")} disabled={isSubmitting} className="min-h-11 rounded-lg">
            إلغاء
          </Button>
          <Button type="submit" variant="primary" isLoading={isSubmitting} className="min-h-11 flex-1 gap-2 rounded-lg px-4 font-bold sm:flex-none">
            <Save className="size-4" aria-hidden="true" />
            {isEditing ? "حفظ التغييرات" : "إضافة الصنف"}
          </Button>
        </div>
      </div>

      <div className="grid min-w-0 grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(17rem,21rem)]">
        <div className="min-w-0 space-y-5">
          <Card id="product-details" className="scroll-mt-44 border-border bg-surface shadow-xs">
            <CardHeader className="border-b border-border px-4 py-4 sm:px-6">
              <CardTitle className="flex items-center gap-2 text-base">
                <UtensilsCrossed className="size-4 text-primary" aria-hidden="true" />
                البيانات والأسعار
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 p-4 text-sm sm:p-6">
              <div className="space-y-1.5">
                <label htmlFor="prodNameAr" className="block font-bold text-text-primary">
                  اسم الصنف <span className="text-danger">*</span>
                </label>
                <input
                  id="prodNameAr"
                  type="text"
                  value={nameAr}
                  onChange={(e) => setNameAr(e.target.value)}
                  aria-required="true"
                  aria-invalid={Boolean(errors.nameAr)}
                  aria-describedby={errors.nameAr ? "product-name-error" : undefined}
                  placeholder="مثال: ريش ضأن مشوية على الفحم"
                  className={`min-h-11 w-full rounded-lg border bg-surface-secondary px-3 text-text-primary placeholder:text-text-muted ${errors.nameAr ? "border-danger" : "border-border"}`}
                />
                {errors.nameAr && <p id="product-name-error" className="text-xs text-danger">{errors.nameAr}</p>}
              </div>

              <div className="space-y-1.5">
                <label htmlFor="prodDescAr" className="block font-bold text-text-primary">
                  الوصف والمكونات <span className="text-xs font-normal text-text-secondary">(اختياري)</span>
                </label>
                <textarea
                  id="prodDescAr"
                  rows={3}
                  value={descriptionAr}
                  onChange={(e) => setDescriptionAr(e.target.value)}
                  placeholder="اكتب وصف الصنف ومكوناته"
                  className="min-h-20 w-full resize-y rounded-lg border border-border bg-surface-secondary px-3 py-2 text-text-primary placeholder:text-text-muted"
                />
              </div>

              {/* Category, Base Price & Original Price */}
              <div className="grid grid-cols-2 gap-3 border-t border-border pt-4 sm:grid-cols-3 sm:gap-4">
                <div className="col-span-2 min-w-0 space-y-1.5 sm:col-span-1">
                  <label htmlFor="prodCatId" className="font-bold text-text-primary block">
                    القسم التابع له <span className="text-danger">*</span>
                  </label>
                  <select
                    id="prodCatId"
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    className="w-full p-2.5 rounded-xl bg-surface-secondary border border-border focus:border-primary text-text-primary outline-hidden cursor-pointer"
                  >
                    <option value="" disabled>اختار تصنيف</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name.ar}
                      </option>
                    ))}
                  </select>
                  {errors.categoryId && <p className="text-xs text-danger">{errors.categoryId}</p>}
                  {!categories.length && <Link href="/admin/categories" className="text-xs font-semibold text-primary underline">أضف تصنيف من صفحة التصنيفات</Link>}
                </div>

                <div className="space-y-1">
                  <label htmlFor="prodBasePrice" className="font-bold text-text-primary block">
                    السعر الأساسي (ج.م) <span className="text-danger">*</span>
                  </label>
                  <input
                    id="prodBasePrice"
                    type="number"
                    min={0}
                    step="0.5"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className={`w-full p-2.5 rounded-xl bg-surface-secondary border text-text-primary font-mono outline-hidden ${
                      errors.price ? "border-danger focus:border-danger" : "border-border focus:border-primary"
                    }`}
                  />
                  {errors.price && <span className="text-2xs text-danger block">{errors.price}</span>}
                </div>

                <div className="space-y-1">
                  <label htmlFor="prodOrigPrice" className="font-bold text-text-secondary block">
                    السعر قبل الخصم (اختياري)
                  </label>
                  <input
                    id="prodOrigPrice"
                    type="number"
                    min={0}
                    step="0.5"
                    value={originalPrice}
                    onChange={(e) => setOriginalPrice(e.target.value)}
                    placeholder="مثال: 55.00"
                    className="w-full p-2.5 rounded-xl bg-surface-secondary border border-border focus:border-primary text-text-primary font-mono outline-hidden"
                  />
                  {errors.originalPrice && (
                    <span className="text-2xs text-danger block">{errors.originalPrice}</span>
                  )}
                </div>
              </div>

            </CardContent>
          </Card>

          <Card id="product-images" className="scroll-mt-44 border-border bg-surface shadow-xs">
            <CardHeader className="border-b border-border px-4 py-4 sm:px-6">
              <CardTitle className="flex items-center gap-2 text-base">
                <ImageIcon className="size-4 text-primary" aria-hidden="true" />
                صور الصنف
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 p-4 text-sm sm:p-6">
              {/* Main Image (Upload from device or enter URL) */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label htmlFor="prodImageUrl" className="font-bold text-text-primary block text-xs">
                    الصورة الرئيسية
                  </label>

                </div>

                {/* Hidden native file input for main image */}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleMainImageUpload}
                  className="hidden"
                />

                <div className="p-3.5 rounded-2xl bg-surface-secondary/60 border border-border space-y-3">
                  <div className="grid grid-cols-[minmax(0,1fr)] items-center gap-3 sm:grid-cols-[6rem_minmax(0,1fr)]">
                    {/* Live Thumbnail Preview */}
                    <div className="relative size-20 sm:size-24 rounded-xl overflow-hidden bg-surface border-2 border-border shadow-2xs shrink-0 flex items-center justify-center">
                      {imageUrl ? (
                        <Image
                          unoptimized
                          src={imageUrl}
                          alt="صورة الصنف"
                          fill
                          sizes="96px"
                          className="object-cover"
                        />
                      ) : (
                        <div className="flex flex-col items-center justify-center text-text-muted">
                          <ImageIcon className="w-6 h-6 stroke-[1.5]" />
                          <span className="text-[9px] mt-0.5">بدون صورة</span>
                        </div>
                      )}
                    </div>

                    {/* Dual Action Controls: Upload Button + Remove */}
                    <div className="min-w-0 space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <Button
                          type="button"
                          variant="primary"
                          size="sm"
                          onClick={() => fileInputRef.current?.click()}
                          className="min-h-11 rounded-xl font-bold gap-1.5 text-xs px-3.5 shadow-2xs cursor-pointer"
                        >
                          <Upload className="w-3.5 h-3.5" />
                          <span>رفع صورة من جهازك</span>
                        </Button>

                        {imageUrl && (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              setImageUrl("");
                              if (fileInputRef.current) fileInputRef.current.value = "";
                            }}
                            className="min-h-11 rounded-xl font-bold gap-1 text-xs text-text-secondary hover:text-danger hover:border-danger/30 cursor-pointer"
                            title="إزالة الصورة"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>إزالة الصورة</span>
                          </Button>
                        )}
                      </div>

                      {/* Direct URL Input */}
                      <div className="relative">
                        <input
                          id="prodImageUrl"
                          type="url"
                          value={imageUrl.startsWith("data:") ? "" : imageUrl}
                          onChange={(e) => setImageUrl(e.target.value)}
                          placeholder="https://"
                          aria-label="رابط صورة الصنف"
                          dir="ltr"
                          className="w-full p-2.5 rounded-xl bg-surface border border-border focus:border-primary text-text-primary text-xs outline-hidden shadow-2xs font-mono"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Quick Presets */}
                  <div className="pt-2 border-t border-border/40">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-2xs text-text-muted font-medium flex items-center gap-1">
                        <Sparkles className="w-3 h-3 text-primary" />
                        <span>نماذج صور سريعة:</span>
                      </span>
                      {SAMPLE_IMAGE_PRESETS.map((preset, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setImageUrl(preset.url)}
                          className={`px-2.5 py-1 rounded-xl text-2xs border transition-all cursor-pointer ${
                            imageUrl === preset.url
                              ? "bg-primary text-white border-primary font-bold shadow-2xs"
                              : "bg-surface text-text-secondary border-border hover:bg-surface-secondary hover:text-text-primary"
                          }`}
                        >
                          {preset.name}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Additional Gallery Images */}
              <div className="space-y-2 pt-3 border-t border-border/60">
                <div className="flex items-center justify-between">
                  <label className="font-bold text-text-primary block text-xs">
                    صور إضافية
                  </label>
                  <span className="text-2xs text-text-muted">
                    صور إضافية تظهر في نافذة تفاصيل الطبق للعميل
                  </span>
                </div>

                {/* Hidden file input for gallery */}
                <input
                  ref={galleryFileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleGalleryImageUpload}
                  className="hidden"
                />

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => galleryFileInputRef.current?.click()}
                    className="rounded-xl font-bold gap-1.5 text-xs whitespace-nowrap cursor-pointer shrink-0"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>رفع صورة إضافية</span>
                  </Button>

                  <div className="flex min-w-0 flex-1 items-center gap-2">
                    <input
                      type="url"
                      value={galleryInput}
                      onChange={(e) => setGalleryInput(e.target.value)}
                      placeholder="أو أدخل رابط صورة إضافية (https://...)"
                      dir="ltr"
                      className="min-w-0 flex-1 p-2.5 rounded-xl bg-surface-secondary border border-border focus:border-primary text-text-primary text-2xs outline-hidden"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={handleAddGalleryImage}
                      className="rounded-xl font-bold gap-1 text-xs shrink-0 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>إضافة رابط</span>
                    </Button>
                  </div>
                </div>

                {galleryImages.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-2">
                    {galleryImages.map((img, idx) => (
                      <div
                        key={idx}
                        className="relative w-16 h-16 rounded-xl overflow-hidden border border-border group"
                      >
                        <Image unoptimized src={img} alt={`صورة ${idx + 1}`} fill sizes="64px" className="object-cover" />
                        <button
                          type="button"
                          onClick={() => handleRemoveGalleryImage(idx)}
                          className="absolute bottom-0 end-0 grid size-8 place-items-center rounded-ss-lg bg-black/75 text-white cursor-pointer"
                          aria-label={`حذف الصورة ${idx + 1}`}
                          title="حذف الصورة"
                        >
                          <Trash2 className="w-4 h-4 text-danger" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          <Card id="product-availability" className="scroll-mt-44 border-border bg-surface shadow-xs">
            <CardHeader className="p-5 border-b border-border">
              <CardTitle className="text-sm font-bold text-text-primary flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-primary" />
                <span>إعدادات التوافر، الظهور، والسعرات</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-5 sm:p-6 space-y-4 text-xs text-right">
              {/* Toggles Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="flex items-center gap-2.5 p-3 rounded-xl bg-surface-secondary/70 border border-border cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isAvailable}
                    onChange={(e) => setIsAvailable(e.target.checked)}
                    className="w-4 h-4 rounded text-primary focus:ring-primary cursor-pointer"
                  />
                  <div>
                    <span className="font-bold text-text-primary block">متوفر للطلب المباشر</span>
                    <span className="text-2xs text-text-muted">إذا تم إلغاؤه يظهر الصنف كـ &quot;نفد من المخزون&quot;</span>
                  </div>
                </label>

                <label className="flex items-center gap-2.5 p-3 rounded-xl bg-surface-secondary/70 border border-border cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isVisible}
                    onChange={(e) => setIsVisible(e.target.checked)}
                    className="w-4 h-4 rounded text-primary focus:ring-primary cursor-pointer"
                  />
                  <div>
                    <span className="font-bold text-text-primary block">ظاهر في منيو الزبائن</span>
                    <span className="text-2xs text-text-muted">إذا تم إلغاؤه يُحجب الصنف كلياً عن العرض</span>
                  </div>
                </label>

                <label className="flex items-center gap-2.5 p-3 rounded-xl bg-surface-secondary/70 border border-border cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isFeatured}
                    onChange={(e) => setIsFeatured(e.target.checked)}
                    className="w-4 h-4 rounded text-primary focus:ring-primary cursor-pointer"
                  />
                  <div>
                    <span className="font-bold text-text-primary flex items-center gap-1.5">
                      <Star className="w-3.5 h-3.5 text-primary" />
                      <span>صنف مميز</span>
                    </span>
                    <span className="text-2xs text-text-muted">يبرز في واجهة المتجر والبانرات الترويجية</span>
                  </div>
                </label>

                <label className="flex items-center gap-2.5 p-3 rounded-xl bg-surface-secondary/70 border border-border cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isBestSeller}
                    onChange={(e) => setIsBestSeller(e.target.checked)}
                    className="w-4 h-4 rounded text-primary focus:ring-primary cursor-pointer"
                  />
                  <div>
                    <span className="font-bold text-text-primary flex items-center gap-1.5">
                      <Flame className="w-3.5 h-3.5 text-amber-500" />
                      <span>الأكثر مبيعًا</span>
                    </span>
                    <span className="text-2xs text-text-muted">يُدرج مع شارة الأطباق الأكثر طلباً</span>
                  </div>
                </label>

                <label className="flex items-center gap-2.5 p-3 rounded-xl bg-surface-secondary/70 border border-border cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isNew}
                    onChange={(e) => setIsNew(e.target.checked)}
                    className="w-4 h-4 rounded text-primary focus:ring-primary cursor-pointer"
                  />
                  <div>
                    <span className="font-bold text-text-primary flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-emerald-500" />
                      <span>صنف جديد</span>
                    </span>
                    <span className="text-2xs text-text-muted">إظهار شارة جديد لجذب انتباه الزبائن</span>
                  </div>
                </label>
              </div>

              {/* Prep Time & Calories */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-border/60">
                <div className="space-y-1">
                  <label htmlFor="prodPrepTime" className="font-bold text-text-primary flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-primary" />
                    <span>وقت التحضير التقديري (بالدقائق)</span>
                  </label>
                  <input
                    id="prodPrepTime"
                    type="number"
                    min={1}
                    value={prepTimeMinutes}
                    onChange={(e) => setPrepTimeMinutes(e.target.value)}
                    placeholder="مثال: 20"
                    className="w-full p-2.5 rounded-xl bg-surface-secondary border border-border focus:border-primary text-text-primary font-mono outline-hidden"
                  />
                </div>

                <div className="space-y-1">
                  <label htmlFor="prodCalories" className="font-bold text-text-primary flex items-center gap-1.5">
                    <Flame className="w-3.5 h-3.5 text-primary" />
                    <span>السعرات الحرارية التقريبية</span>
                  </label>
                  <input
                    id="prodCalories"
                    type="number"
                    min={0}
                    value={calories}
                    onChange={(e) => setCalories(e.target.value)}
                    placeholder="مثال: 450"
                    className="w-full p-2.5 rounded-xl bg-surface-secondary border border-border focus:border-primary text-text-primary font-mono outline-hidden"
                  />
                </div>
              </div>

              {/* Allergens Selector */}
              <div className="space-y-2 pt-2 border-t border-border/60">
                <label className="font-bold text-text-primary block">
                  مسببات الحساسية (Allergens)
                </label>
                <div className="flex flex-wrap gap-2">
                  {ALLERGEN_OPTIONS.map((alg) => {
                    const selected = allergens.includes(alg);
                    return (
                      <button
                        key={alg}
                        type="button"
                        onClick={() => toggleAllergen(alg)}
                        className={`px-3 py-1.5 rounded-xl text-2xs font-bold border transition-colors cursor-pointer flex items-center gap-1.5 ${
                          selected
                            ? "bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-300 dark:border-amber-700"
                            : "bg-surface-secondary text-text-muted border-border hover:bg-surface"
                        }`}
                      >
                        {selected && <Check className="w-3 h-3 text-amber-600" />}
                        <span>{alg}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card id="product-options" className="scroll-mt-44 border-border bg-surface shadow-xs">
            <CardHeader className="p-5 border-b border-border flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-sm font-bold text-text-primary">
                  أحجام الصنف
                </CardTitle>
                <p className="text-xs text-text-muted mt-0.5">
                  أضف أحجاماً مختلفة للطبق (صغير، وسط، عائلي) مع تسعير مستقل لكل حجم
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleAddVariant}
                className="rounded-xl font-bold gap-1"
              >
                <Plus className="w-3.5 h-3.5 text-primary" />
                <span>إضافة حجم</span>
              </Button>
            </CardHeader>
            <CardContent className="p-5 space-y-3">
              {variants.length === 0 ? (
                <div className="p-4 rounded-xl border border-dashed border-border text-center text-text-muted text-xs">
                  لا توجد أحجام مخصصة مضافة حالياً. سيتم استخدام السعر الأساسي للطبق ({formatCurrency(Number(price) || 0)}).
                </div>
              ) : (
                <div className="space-y-3">
                  {variants.map((v) => (
                    <div
                      key={v.id}
                      className="p-3.5 rounded-xl bg-surface-secondary/50 border border-border space-y-3"
                    >
                      <div className="grid grid-cols-1 items-end gap-3 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_auto]">
                        <div className="space-y-1">
                          <label className="text-2xs font-bold text-text-secondary block">
                            اسم الحجم (عربي) *
                          </label>
                          <input
                            type="text"
                            value={v.name.ar}
                            onChange={(e) =>
                              handleUpdateVariant(v.id, {
                                name: { ...v.name, ar: e.target.value },
                              })
                            }
                            placeholder="مثال: حجم قياسي"
                            className="w-full p-2 rounded-lg bg-surface border border-border text-xs text-text-primary outline-hidden"
                          />
                        </div>


                        <div className="space-y-1">
                          <label className="text-2xs font-bold text-text-secondary block">
                            السعر (ج.م) *
                          </label>
                          <input
                            type="number"
                            min={0}
                            step="0.5"
                            value={v.price}
                            onChange={(e) =>
                              handleUpdateVariant(v.id, { price: Number(e.target.value) })
                            }
                            className="w-full p-2 rounded-lg bg-surface border border-border text-xs text-text-primary font-mono outline-hidden"
                          />
                        </div>

                        <div className="flex items-center justify-between pt-4 sm:pt-3">
                          <label className="flex items-center gap-1.5 text-2xs font-bold text-text-secondary cursor-pointer">
                            <input
                              type="radio"
                              name="defaultVariant"
                              checked={v.isDefault ?? false}
                              onChange={() => handleUpdateVariant(v.id, { isDefault: true })}
                              className="text-primary"
                            />
                            <span>افتراضي</span>
                          </label>

                          <button
                            type="button"
                            onClick={() => handleRemoveVariant(v.id)}
                            className="p-1.5 rounded-lg text-text-muted hover:text-danger hover:bg-danger-subtle/30 cursor-pointer"
                            title="حذف هذا الحجم"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* SECTION 4: Add-on Groups & Modifiers */}
          <Card className="border-border/80 bg-surface shadow-xs">
            <CardHeader className="p-5 border-b border-border flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-sm font-bold text-text-primary">
                  مجموعات الإضافات والخيارات (Add-ons & Modifiers)
                </CardTitle>
                <p className="text-xs text-text-muted mt-0.5">
                  تحديد اختيارات الصوصات، الإضافات، أو درجات الاستواء وقواعد الاختيار
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleAddModifierGroup}
                className="rounded-xl font-bold gap-1"
              >
                <Plus className="w-3.5 h-3.5 text-primary" />
                <span>إضافة مجموعة</span>
              </Button>
            </CardHeader>
            <CardContent className="p-5 space-y-4">
              {modifiers.length === 0 ? (
                <div className="p-4 rounded-xl border border-dashed border-border text-center text-text-muted text-xs">
                  لا توجد مجموعات إضافات مخصصة لهذا الصنف.
                </div>
              ) : (
                <div className="space-y-4">
                  {modifiers.map((group) => (
                    <div
                      key={group.id}
                      className="p-4 rounded-2xl bg-surface-secondary/40 border border-border space-y-3"
                    >
                      {/* Group Header & Name */}
                      <div className="flex items-center justify-between gap-3 border-b border-border/60 pb-3">
                        <div className="min-w-0 flex-1">
                          <input
                            type="text"
                            value={group.name.ar}
                            onChange={(e) =>
                              handleUpdateModifierGroup(group.id, {
                                name: { ...group.name, ar: e.target.value },
                              })
                            }
                            placeholder="اسم المجموعة (عربي) مثل: نوع الخبز"
                            className="p-2 rounded-lg bg-surface border border-border text-xs text-text-primary font-bold outline-hidden"
                          />
                        </div>

                        <button
                          type="button"
                          onClick={() => handleRemoveModifierGroup(group.id)}
                          className="p-2 rounded-lg text-text-muted hover:text-danger hover:bg-danger-subtle/30 cursor-pointer shrink-0"
                          title="حذف هذه المجموعة"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      {/* Group Rules: Required, Min, Max */}
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-2xs">
                        <label className="flex items-center gap-2 p-2 rounded-lg bg-surface border border-border cursor-pointer">
                          <input
                            type="checkbox"
                            checked={group.required}
                            onChange={(e) =>
                              handleUpdateModifierGroup(group.id, {
                                required: e.target.checked,
                                minSelections: e.target.checked ? Math.max(1, group.minSelections || 1) : 0,
                              })
                            }
                            className="rounded text-primary"
                          />
                          <span className="font-bold text-text-primary">إجباري اختيار صنف</span>
                        </label>

                        <div className="flex items-center gap-2">
                          <label className="font-bold text-text-secondary whitespace-nowrap">
                            الحد الأدنى:
                          </label>
                          <input
                            type="number"
                            min={0}
                            value={group.minSelections ?? 0}
                            onChange={(e) =>
                              handleUpdateModifierGroup(group.id, {
                                minSelections: Number(e.target.value),
                              })
                            }
                            className="w-16 p-1.5 rounded-lg bg-surface border border-border text-text-primary font-mono text-center outline-hidden"
                          />
                        </div>

                        <div className="flex items-center gap-2">
                          <label className="font-bold text-text-secondary whitespace-nowrap">
                            الحد الأقصى:
                          </label>
                          <input
                            type="number"
                            min={1}
                            value={group.maxSelections ?? 1}
                            onChange={(e) =>
                              handleUpdateModifierGroup(group.id, {
                                maxSelections: Number(e.target.value),
                              })
                            }
                            className="w-16 p-1.5 rounded-lg bg-surface border border-border text-text-primary font-mono text-center outline-hidden"
                          />
                        </div>
                      </div>

                      {/* Options List */}
                      <div className="space-y-2 pt-2 border-t border-border/50">
                        <div className="flex items-center justify-between text-2xs font-bold text-text-secondary">
                          <span>الخيارات المندرجة تحت هذه المجموعة ({group.options.length}):</span>
                          <button
                            type="button"
                            onClick={() => handleAddModifierOption(group.id)}
                            className="text-primary hover:underline flex items-center gap-1 cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                            <span>إضافة خيار</span>
                          </button>
                        </div>

                        <div className="space-y-1.5">
                          {group.options.map((opt) => (
                            <div
                              key={opt.id}
                              className="flex items-center gap-2 bg-surface p-2 rounded-xl border border-border/60"
                            >
                              <input
                                type="text"
                                value={opt.name.ar}
                                onChange={(e) =>
                                  handleUpdateModifierOption(group.id, opt.id, {
                                    name: { ...opt.name, ar: e.target.value },
                                  })
                                }
                                placeholder="اسم الخيار (عربي)"
                                className="flex-1 p-1.5 text-xs rounded-lg border border-border text-text-primary outline-hidden"
                              />


                              <div className="flex items-center gap-1">
                                <span className="text-2xs text-text-muted">+</span>
                                <input
                                  type="number"
                                  min={0}
                                  step="0.5"
                                  value={opt.price}
                                  onChange={(e) =>
                                    handleUpdateModifierOption(group.id, opt.id, {
                                      price: Number(e.target.value),
                                    })
                                  }
                                  className="w-16 p-1.5 text-xs rounded-lg border border-border text-text-primary font-mono text-center outline-hidden"
                                  title="السعر الإضافي"
                                />
                                <span className="text-2xs text-text-muted">ج.م</span>
                              </div>

                              <button
                                type="button"
                                onClick={() => handleRemoveModifierOption(group.id, opt.id)}
                                className="p-1 text-text-muted hover:text-danger cursor-pointer"
                                title="حذف الخيار"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Sticky Live Customer Preview Card (4 cols) */}
        <aside id="product-preview" className="min-w-0 scroll-mt-44 space-y-4 xl:sticky xl:top-32" aria-label="معاينة الصنف">
          <Card className="border-border/80 bg-surface shadow-xs overflow-hidden">
            <CardHeader className="p-4 border-b border-border flex flex-row items-center justify-between">
              <CardTitle className="text-xs font-bold text-text-primary flex items-center gap-1.5">
                <Eye className="w-3.5 h-3.5 text-primary" />
                <span>معاينة الصنف</span>
              </CardTitle>

            </CardHeader>
            <CardContent className="p-4 space-y-3">
              {/* Product Preview Card */}
              <div className="rounded-2xl border border-border overflow-hidden bg-surface shadow-subtle group">
                {/* Image */}
                <div className="relative aspect-video w-full bg-surface-secondary overflow-hidden">
                  {imageUrl ? (
                    <Image
                      unoptimized
                      src={imageUrl}
                      alt={nameAr || "معاينة"}
                      fill
                      sizes="350px"
                      className="object-cover"
                    />
                  ) : (
                    <UtensilsCrossed className="absolute inset-0 m-auto size-8 text-text-muted" />
                  )}

                  {/* Overlays */}
                  <div className="absolute top-2 right-2 flex flex-col gap-1 items-end">
                    {!isVisible ? (
                      <Badge variant="outline" className="text-2xs bg-stone-900/80 text-white border-0">
                        مخفي
                      </Badge>
                    ) : !isAvailable ? (
                      <Badge variant="warning" className="text-2xs">
                        نفد من المخزون
                      </Badge>
                    ) : (
                      <Badge variant="success" className="text-2xs">
                        متوفر
                      </Badge>
                    )}
                  </div>

                  <div className="absolute top-2 left-2 flex items-center gap-1">
                    {isBestSeller && (
                      <span className="p-1 rounded-md bg-stone-900/80 text-amber-400" title="الأكثر مبيعاً">
                        <Flame className="w-3.5 h-3.5" />
                      </span>
                    )}
                    {isFeatured && (
                      <span className="p-1 rounded-md bg-stone-900/80 text-primary" title="مميز">
                        <Star className="w-3.5 h-3.5" />
                      </span>
                    )}
                  </div>
                </div>

                {/* Details */}
                <div className="p-3.5 space-y-2 text-right">
                  <div className="flex items-center justify-between text-2xs text-text-muted">
                    <span className="font-bold text-primary">
                      {selectedCatObj?.name.ar ?? ""}
                    </span>
                    {calories ? <span>{calories} سعرة</span> : null}
                  </div>

                  <h3 className="font-black text-sm text-text-primary leading-tight">
                    {nameAr || "اسم الطبق الجديد"}
                  </h3>

                  <p className="text-2xs text-text-secondary line-clamp-2 leading-relaxed">
                    {descriptionAr || "وصف الطبق سيظهر هنا…"}
                  </p>

                  {/* Variants Pills Preview */}
                  {variants.length > 0 && (
                    <div className="flex flex-wrap gap-1 pt-1">
                      {variants.map((v) => (
                        <span
                          key={v.id}
                          className={`px-2 py-0.5 rounded-md text-2xs font-mono font-bold border ${
                            v.isDefault ? "bg-primary/10 text-primary border-primary/30" : "bg-surface-secondary text-text-muted border-border"
                          }`}
                        >
                          {v.name.ar} ({formatCurrency(v.price)})
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Price & CTA */}
                  <div className="pt-2 flex items-center justify-between border-t border-border/60">
                    <div className="flex items-baseline gap-1 font-mono">
                      <span className="font-black text-base text-primary">
                        {formatCurrency(Number(price) || 0)}
                      </span>
                      {originalPrice && Number(originalPrice) > Number(price) && (
                        <span className="text-2xs text-text-muted line-through">
                          {formatCurrency(Number(originalPrice))}
                        </span>
                      )}
                    </div>

                    <span className="text-2xs text-text-muted font-bold flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      <span>{prepTimeMinutes || 20} دقيقة</span>
                    </span>
                  </div>
                </div>
              </div>

            </CardContent>
          </Card>
        </aside>
      </div>
    </form>
  );
}
