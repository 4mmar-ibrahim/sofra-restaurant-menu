"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import {
  Flame,
  Plus,
  Edit2,
  Trash2,
  Eye,
  EyeOff,
  Upload,
  X,
  Tag,
} from "lucide-react";
import type { MenuItem } from "@/types";
import {
  getAllProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  toggleProductAvailability,
  toggleProductVisibility,
} from "@/lib/services/product-service";
import { getAllCategories, createCategory } from "@/lib/services/category-service";
import { saveCategories } from "@/lib/supabase/catalog";
import { useWebpUpload } from "@/lib/use-webp-upload";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { useToast } from "@/components/ui/toast";
import { formatCurrency } from "@/lib/utils";

export const OFFERS_CATEGORY_ID = "cat-offers";

export function AdminOffersView() {
  const { showToast } = useToast();
  const { convertUpload, isConvertingImage } = useWebpUpload();
  const [offers, setOffers] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState<MenuItem | null>(null);

  const [nameAr, setNameAr] = useState("");
  const [descriptionAr, setDescriptionAr] = useState("");
  const [price, setPrice] = useState("");
  const [originalPrice, setOriginalPrice] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [isAvailable, setIsAvailable] = useState(true);

  async function ensureOffersCategory() {
    const cats = await getAllCategories();
    const existing = cats.find(
      (c) => c.id === OFFERS_CATEGORY_ID || c.name.ar.trim() === "العروض"
    );
    if (existing) return existing.id;

    try {
      await saveCategories([
        {
          id: OFFERS_CATEGORY_ID,
          restaurantId: "default",
          name: { ar: "العروض", en: "Offers" },
          description: { ar: "أقوى العروض والخصومات المتاحة الآن", en: "Latest special offers and deals" },
          icon: "Flame",
          orderIndex: 0,
          isActive: true,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      ]);
      return OFFERS_CATEGORY_ID;
    } catch {
      const created = await createCategory({
        name: { ar: "العروض", en: "Offers" },
        description: { ar: "أقوى العروض والخصومات المتاحة الآن", en: "Latest special offers and deals" },
        icon: "Flame",
        orderIndex: 0,
        isActive: true,
      });
      return created.id;
    }
  }

  async function loadOffers() {
    try {
      const [cats, products] = await Promise.all([getAllCategories(), getAllProducts()]);
      const offerCatIds = new Set(
        cats
          .filter((c) => c.id === OFFERS_CATEGORY_ID || c.name.ar.trim() === "العروض")
          .map((c) => c.id)
      );
      setOffers(products.filter((p) => offerCatIds.has(p.categoryId)));
    } catch {
      showToast({ title: "تعذّر تحميل العروض", type: "error" });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadOffers();
  }, []);

  function openNew() {
    setEditing(null);
    setNameAr("");
    setDescriptionAr("");
    setPrice("");
    setOriginalPrice("");
    setImageUrl("");
    setIsAvailable(true);
    setModalOpen(true);
  }

  function openEdit(offer: MenuItem) {
    setEditing(offer);
    setNameAr(offer.name.ar);
    setDescriptionAr(offer.description?.ar || "");
    setPrice(String(offer.price));
    setOriginalPrice(offer.originalPrice ? String(offer.originalPrice) : "");
    setImageUrl(offer.imageUrl || "");
    setIsAvailable(offer.isAvailable);
    setModalOpen(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    const numPrice = Number(price);
    const numOrig = originalPrice.trim() ? Number(originalPrice) : undefined;

    if (!nameAr.trim() || !Number.isFinite(numPrice) || numPrice <= 0) {
      showToast({ title: "أدخل اسم العرض وسعر العرض بشكل صحيح", type: "warning" });
      return;
    }
    if (numOrig !== undefined && (!Number.isFinite(numOrig) || numOrig <= numPrice)) {
      showToast({ title: "السعر قبل الخصم يجب أن يكون أكبر من سعر العرض", type: "warning" });
      return;
    }

    setSaving(true);
    try {
      const categoryId = await ensureOffersCategory();
      if (editing) {
        await updateProduct(editing.id, {
          categoryId,
          name: { ar: nameAr.trim(), en: nameAr.trim() },
          description: { ar: descriptionAr.trim(), en: "" },
          price: numPrice,
          originalPrice: numOrig,
          imageUrl: imageUrl.trim() || undefined,
          isAvailable,
          isVisible: true,
          isFeatured: true,
        });
        showToast({ title: "تم تحديث العرض بنجاح", type: "success" });
      } else {
        await createProduct({
          categoryId,
          name: { ar: nameAr.trim(), en: nameAr.trim() },
          description: { ar: descriptionAr.trim(), en: "" },
          price: numPrice,
          originalPrice: numOrig,
          imageUrl: imageUrl.trim() || undefined,
          isAvailable,
          isVisible: true,
          isFeatured: true,
          orderIndex: offers.length + 1,
        });
        showToast({ title: "تم نشر العرض في قسم العروض بالمنيو!", type: "success" });
      }
      setModalOpen(false);
      await loadOffers();
    } catch {
      showToast({ title: "تعذّر حفظ العرض، حاول مرة أخرى", type: "error" });
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(offer: MenuItem) {
    if (!window.confirm(`هل تريد حذف العرض "${offer.name.ar}"؟`)) return;
    try {
      await deleteProduct(offer.id);
      setOffers((prev) => prev.filter((item) => item.id !== offer.id));
      showToast({ title: "تم حذف العرض", type: "info" });
    } catch {
      showToast({ title: "تعذّر حذف العرض", type: "error" });
    }
  }

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-4">
        <div>
          <h1 className="flex items-center gap-2 text-2xl sm:text-3xl font-black text-text-primary">
            <Flame className="w-7 h-7 text-rose-500" />
            <span>إدارة قسم العروض</span>
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-text-secondary">
            أضف وعدّل العروض والباقات الخاصة لتظهر فورًا في أول قسم بالمنيو للعملاء
          </p>
        </div>
        <Button type="button" onClick={openNew} className="gap-2 rounded-xl font-bold">
          <Plus className="w-4 h-4" />
          <span>إضافة عرض جديد</span>
        </Button>
      </div>

      {loading ? (
        <div className="py-16 text-center text-xs font-bold text-text-muted">
          جاري تحميل العروض...
        </div>
      ) : offers.length === 0 ? (
        <EmptyState
          icon={<Tag className="w-8 h-8 text-primary" />}
          title="لا توجد عروض منشورة بعد"
          description="أضف أول عرض الآن وسيظهر تلقائيًا في أول شريط الأقسام بالموقع مع شارة خصم مميزة."
          action={
            <Button type="button" onClick={openNew} className="gap-2 rounded-xl font-bold">
              <Plus className="w-4 h-4" />
              <span>إنشاء أول عرض</span>
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {offers.map((offer) => {
            const discountPct =
              offer.originalPrice && offer.originalPrice > offer.price
                ? Math.round(((offer.originalPrice - offer.price) / offer.originalPrice) * 100)
                : 0;
            return (
              <Card key={offer.id} className="overflow-hidden border-border/80 bg-surface shadow-xs flex flex-col">
                <div className="relative aspect-[16/10] w-full bg-surface-secondary">
                  {offer.imageUrl ? (
                    <Image unoptimized src={offer.imageUrl} alt={offer.name.ar} fill className="object-cover" />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-text-muted">
                      <Flame className="w-10 h-10 text-rose-500/40" />
                    </div>
                  )}
                  <div className="absolute top-2 start-2 flex gap-1.5">
                    <Badge variant="danger" className="font-black">
                      {discountPct > 0 ? `خصم ${discountPct}%` : "عرض خاص"}
                    </Badge>
                    {offer.isVisible === false && <Badge variant="default">مخفي</Badge>}
                  </div>
                </div>

                <CardContent className="flex flex-1 flex-col gap-3 p-4">
                  <div className="space-y-1">
                    <h3 className="font-black text-base text-text-primary">{offer.name.ar}</h3>
                    {offer.description?.ar && (
                      <p className="text-xs text-text-secondary line-clamp-2">{offer.description.ar}</p>
                    )}
                  </div>

                  <div className="mt-auto flex items-baseline gap-2 border-t border-border/60 pt-3">
                    <span className="font-mono text-lg font-black text-primary">
                      {formatCurrency(offer.price)}
                    </span>
                    {offer.originalPrice && offer.originalPrice > offer.price && (
                      <span className="font-mono text-xs text-text-muted line-through">
                        {formatCurrency(offer.originalPrice)}
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-4 gap-1.5">
                    <Button type="button" size="sm" variant="outline" onClick={() => openEdit(offer)} className="col-span-2 gap-1 rounded-xl text-xs font-bold">
                      <Edit2 className="w-3.5 h-3.5" />
                      <span>تعديل</span>
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={async () => {
                        await toggleProductVisibility(offer.id);
                        await loadOffers();
                      }}
                      title={offer.isVisible === false ? "إظهار العرض" : "إخفاء العرض"}
                      className="rounded-xl"
                    >
                      {offer.isVisible === false ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => void handleDelete(offer)}
                      title="حذف العرض"
                      className="rounded-xl text-danger hover:bg-danger-subtle/40"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      await toggleProductAvailability(offer.id);
                      await loadOffers();
                    }}
                    className={`w-full rounded-xl py-1.5 text-[11px] font-bold cursor-pointer ${
                      offer.isAvailable
                        ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                        : "bg-amber-500/15 text-amber-700 dark:text-amber-300"
                    }`}
                  >
                    {offer.isAvailable ? "متاح للطلب الآن" : "منتهي مؤقتًا (اضغط للتفعيل)"}
                  </button>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Create / Edit Offer Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-3xl border border-border bg-surface p-5 sm:p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <h2 className="text-lg font-black text-text-primary">
                {editing ? "تعديل العرض" : "إضافة عرض جديد"}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-xl p-1.5 text-text-muted hover:bg-surface-secondary"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-text-primary">اسم العرض *</label>
                <Input
                  required
                  placeholder="مثال: عرض العيلة — فرخة شيش + نص كفتة + رز بسمتي"
                  value={nameAr}
                  onChange={(e) => setNameAr(e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-text-primary">وصف العرض (مكونات العرض)</label>
                <Textarea
                  rows={3}
                  placeholder="اكتب كل ما يشمله العرض بالتفصيل..."
                  value={descriptionAr}
                  onChange={(e) => setDescriptionAr(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-text-primary">سعر العرض (ج.م) *</label>
                  <Input
                    required
                    type="number"
                    min="1"
                    step="0.01"
                    placeholder="299"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-text-primary">السعر قبل الخصم (اختياري)</label>
                  <Input
                    type="number"
                    min="1"
                    step="0.01"
                    placeholder="390"
                    value={originalPrice}
                    onChange={(e) => setOriginalPrice(e.target.value)}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-text-primary">صورة العرض</label>
                <div className="flex flex-wrap items-center gap-2">
                  <Input
                    placeholder="رابط الصورة https://..."
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    className="flex-1 min-w-[180px]"
                  />
                  <label className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-border bg-surface-secondary px-3 text-xs font-bold text-text-primary hover:bg-surface-hover">
                    <Upload className="w-3.5 h-3.5 text-primary" />
                    <span>{isConvertingImage ? "جاري التحويل..." : "رفع صورة"}</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="sr-only"
                      onChange={async (e) => {
                        const webp = await convertUpload(e.currentTarget, 900);
                        if (webp) setImageUrl(webp);
                      }}
                    />
                  </label>
                </div>
                {imageUrl && (
                  <div className="relative h-32 w-full overflow-hidden rounded-2xl border border-border bg-surface-secondary">
                    <Image unoptimized src={imageUrl} alt="معاينة" fill className="object-cover" />
                  </div>
                )}
              </div>

              <label className="flex items-center gap-2 text-xs font-bold text-text-primary cursor-pointer">
                <input
                  type="checkbox"
                  checked={isAvailable}
                  onChange={(e) => setIsAvailable(e.target.checked)}
                  className="size-4 accent-primary"
                />
                <span>متاح للطلب الآن</span>
              </label>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-border">
                <Button type="button" variant="outline" onClick={() => setModalOpen(false)} className="rounded-xl">
                  إلغاء
                </Button>
                <Button type="submit" isLoading={saving} className="rounded-xl font-bold px-6">
                  {editing ? "حفظ التعديل" : "نشر العرض"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
