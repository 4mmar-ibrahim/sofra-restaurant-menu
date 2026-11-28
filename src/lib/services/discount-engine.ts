import { readSharedList, removeCatalogItem, saveSharedPromotion } from "@/lib/supabase/catalog";
import type {
  Promotion,
  CouponValidationResult,
  DiscountType,
  PromotionTarget,
} from "@/types/promotion";
import type { CartItem } from "@/types/order";
import { initialPromotions } from "@/data/defaults/promotions";
import { logActivity } from "@/lib/services/activity-log-service";

const STORAGE_KEY = "sofra_restaurant_promotions_v4";

/**
 * In-memory copy of promotions for synchronous/client reactivity.
 */
let inMemoryPromotions: Promotion[] = [...initialPromotions];

/**
 * Retrieves all promotions from localStorage or fallback in-memory mock.
 */
export async function getPromotions(): Promise<Promotion[]> {
  const shared = await readSharedList<Promotion>("promotions").catch(() => undefined);
  if (shared) { inMemoryPromotions = shared; return shared; }
  if (typeof window === "undefined") {
    return inMemoryPromotions;
  }

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        // Sanitize any legacy SAR references from stored promotions
        inMemoryPromotions = parsed.map((p: Promotion) => {
          const sanitized = { ...p };
          if (sanitized.title?.ar) {
            sanitized.title.ar = sanitized.title.ar.replace(/ر\.س\.?|ريال|SAR/g, "ج.م");
          }
          if (sanitized.description?.ar) {
            sanitized.description.ar = sanitized.description.ar.replace(/ر\.س\.?|ريال|SAR/g, "ج.م");
          }
          if (sanitized.badgeText?.ar) {
            sanitized.badgeText.ar = sanitized.badgeText.ar.replace(/ر\.س\.?|ريال|SAR/g, "ج.م");
          }
          return sanitized;
        });
        return inMemoryPromotions;
      }
    }
  } catch {
    // Ignore storage parse error
  }

  inMemoryPromotions = [...initialPromotions];
  return inMemoryPromotions;
}

/**
 * Helper to persist promotions list to localStorage and memory.
 */
function persistPromotions(list: Promotion[]) {
  inMemoryPromotions = list;
  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    } catch {
      // Storage quota or private mode error
    }
  }
}

/**
 * Toggles a promotion's active status.
 */
export async function togglePromotionStatus(
  id: string
): Promise<{ success: boolean; isActive: boolean }> {
  const list = await getPromotions();
  const index = list.findIndex((p) => p.id === id);
  if (index === -1) {
    return { success: false, isActive: false };
  }

  const updatedItem = {
    ...list[index],
    isActive: !list[index].isActive,
    updatedAt: new Date().toISOString(),
  };

  const updatedList = [...list];
  updatedList[index] = updatedItem;
  await saveSharedPromotion(updatedItem);
  persistPromotions(updatedList);

  return { success: true, isActive: updatedItem.isActive };
}

/**
 * Deletes a promotion.
 */
export async function deletePromotion(
  id: string
): Promise<{ success: boolean; error?: string }> {
  const list = await getPromotions();
  const filtered = list.filter((p) => p.id !== id);

  if (filtered.length === list.length) {
    return { success: false, error: "العرض أو الكوبون غير موجود" };
  }

  await removeCatalogItem("promotions", id);
  persistPromotions(filtered);
  return { success: true };
}

/**
 * Increments usage count when an order is finalized.
 */
export async function recordPromotionUsage(code: string): Promise<void> {
  const cleanCode = code.trim().toUpperCase();
  const list = await getPromotions();
  const index = list.findIndex((p) => p.code.toUpperCase() === cleanCode);
  if (index === -1) return;

  const current = list[index];
  const updatedList = [...list];
  updatedList[index] = {
    ...current,
    usageCount: current.usageCount + 1,
    updatedAt: new Date().toISOString(),
  };
  persistPromotions(updatedList);
}

/**
 * Validates and saves (create or update) a promotion/coupon.
 */
export async function savePromotion(
  data: Partial<Promotion> & { id?: string }
): Promise<{ success: boolean; promotion?: Promotion; error?: string }> {
  const list = await getPromotions();
  const isEditing = Boolean(data.id);
  const now = new Date();

  // 1. Title validation
  if (!data.title?.ar?.trim()) {
    return { success: false, error: "اسم الكوبون / العرض بالعربية مطلوب." };
  }

  // 2. Code validation
  const cleanCode = (data.code || "").trim().toUpperCase();
  if (!cleanCode) {
    return { success: false, error: "كود الكوبون مطلوب ويجب ألا يكون فارغاً." };
  }

  if (cleanCode.length < 3 || cleanCode.length > 20) {
    return {
      success: false,
      error: "كود الخصم يجب أن يتراوح بين 3 و 20 حرفاً أو رقماً.",
    };
  }

  // Check code uniqueness
  const duplicate = list.find(
    (p) => p.code.toUpperCase() === cleanCode && p.id !== data.id
  );
  if (duplicate) {
    return {
      success: false,
      error: `كود الخصم "${cleanCode}" مستخدم بالفعل في عرض آخر. يرجى اختيار كود فريد.`,
    };
  }

  // 3. Discount value validation
  const discountVal = Number(data.discountValue);
  if (isNaN(discountVal) || discountVal <= 0) {
    return { success: false, error: "قيمة الخصم يجب أن تكون رقماً موجباً أكبر من الصفر." };
  }

  if (data.discountType === "percentage" && discountVal > 100) {
    return { success: false, error: "نسبة الخصم لا يمكن أن تتجاوز 100%." };
  }

  // 4. Date validation
  if (!data.startDate || !data.endDate) {
    return { success: false, error: "تاريخ بداية ونهاية صلاحية العرض مطلوبان." };
  }

  const start = new Date(data.startDate);
  const end = new Date(data.endDate);
  if (isNaN(start.getTime()) || isNaN(end.getTime())) {
    return { success: false, error: "صيغة التواريخ غير صحيحة." };
  }

  if (end <= start) {
    return {
      success: false,
      error: "تاريخ انتهاء العرض يجب أن يكون بعد تاريخ البداية.",
    };
  }

  // 5. Min order & Max discount validation
  const minOrder = data.minOrderAmount ? Number(data.minOrderAmount) : 0;
  const maxDiscount = data.maxDiscountAmount ? Number(data.maxDiscountAmount) : undefined;

  if (minOrder < 0) {
    return { success: false, error: "الحد الأدنى لقيمة الطلب لا يمكن أن يكون سالباً." };
  }

  if (maxDiscount !== undefined && maxDiscount <= 0) {
    return { success: false, error: "سقف الخصم الأقصى يجب أن يكون أكبر من الصفر." };
  }

  // 6. Targeting validation
  const targetType: PromotionTarget = data.targetType || "entire_order";
  if (targetType === "specific_categories") {
    if (!data.targetCategoryIds || data.targetCategoryIds.length === 0) {
      return {
        success: false,
        error: "يرجى تحديد تصنيف واحد على الأقل مشمول بالعرض.",
      };
    }
  }

  if (targetType === "specific_products") {
    if (!data.targetProductIds || data.targetProductIds.length === 0) {
      return {
        success: false,
        error: "يرجى تحديد منتج واحد على الأقل مشمول بالعرض.",
      };
    }
  }

  // Build finalized promotion object
  const finalizedPromo: Promotion = {
    id: data.id || `promo-${Date.now()}`,
    code: cleanCode,
    kind: data.kind || "coupon",
    title: {
      ar: data.title.ar.trim(),
      en: data.title.en?.trim() || data.title.ar.trim(),
    },
    description: {
      ar: data.description?.ar?.trim() || "",
      en: data.description?.en?.trim() || "",
    },
    discountType: (data.discountType as DiscountType) || "percentage",
    discountValue: discountVal,
    targetType,
    targetCategoryIds: data.targetCategoryIds || [],
    targetProductIds: data.targetProductIds || [],
    minOrderAmount: minOrder || undefined,
    maxDiscountAmount: maxDiscount,
    startDate: start.toISOString(),
    endDate: end.toISOString(),
    usageLimit: data.usageLimit ? Number(data.usageLimit) : undefined,
    usageCount: data.usageCount ? Number(data.usageCount) : 0,
    perCustomerLimit: data.perCustomerLimit ? Number(data.perCustomerLimit) : 1,
    isActive: data.isActive !== undefined ? data.isActive : true,
    allowStackingWithOtherDiscounts: Boolean(data.allowStackingWithOtherDiscounts),
    badgeText: data.badgeText || {
      ar: data.discountType === "percentage" ? `خصم ${discountVal}%` : `وفر ${discountVal} ج.م`,
      en: data.discountType === "percentage" ? `${discountVal}% OFF` : `${discountVal} EGP OFF`,
    },
    createdAt: data.createdAt || now.toISOString(),
    updatedAt: now.toISOString(),
  };

  let updatedList: Promotion[];
  if (isEditing) {
    updatedList = list.map((p) => (p.id === finalizedPromo.id ? finalizedPromo : p));
  } else {
    updatedList = [finalizedPromo, ...list];
  }

  await saveSharedPromotion(finalizedPromo);
  persistPromotions(updatedList);

  logActivity({
    action: "promotion_created",
    module: "promotions",
    details: `${isEditing ? "تعديل" : "إنشاء"} كود الخصم (${finalizedPromo.code}) بقيمة ${finalizedPromo.discountValue}${finalizedPromo.discountType === "percentage" ? "%" : " ج.م"}`,
    newValue: `code: ${finalizedPromo.code}, value: ${finalizedPromo.discountValue}, type: ${finalizedPromo.discountType}`,
    userName: "المالك / المدير",
    role: "owner",
  });

  return { success: true, promotion: finalizedPromo };
}

/**
 * Resets promotions to default mock data.
 */
export async function resetPromotions(): Promise<Promotion[]> {
  inMemoryPromotions = [...initialPromotions];
  if (typeof window !== "undefined") {
    localStorage.removeItem(STORAGE_KEY);
  }
  return inMemoryPromotions;
}

/**
 * =========================================================================
 * CORE DISCOUNT ENGINE
 * Validates a coupon code against current cart items with strict business rules:
 * - Code existence and Active state
 * - Date validity (startDate <= now <= endDate)
 * - Global usage limit (usageCount < usageLimit)
 * - Targeting (Entire order, Specific categories, Specific products)
 * - Non-stacking rule (cannot discount items already having item-level discounts
 *   unless allowStackingWithOtherDiscounts is true)
 * - Minimum order value constraint against eligible subtotal
 * - Cap at maxDiscountAmount
 * =========================================================================
 */
export function validateAndCalculateCouponDiscount(
  code: string,
  items: CartItem[],
  allPromotions: Promotion[] = inMemoryPromotions
): CouponValidationResult {
  const cleanCode = code.trim().toUpperCase();

  if (!cleanCode) {
    return {
      isValid: false,
      message: "يرجى إدخال رمز الكوبون.",
      discountAmount: 0,
      eligibleSubtotal: 0,
      ineligibleItemsCount: 0,
    };
  }

  // 1. Find coupon
  const promo = allPromotions.find((p) => p.code.toUpperCase() === cleanCode);
  if (!promo) {
    return {
      isValid: false,
      message: `رمز الكوبون "${cleanCode}" غير صالح أو غير موجود.`,
      discountAmount: 0,
      eligibleSubtotal: 0,
      ineligibleItemsCount: 0,
    };
  }

  // 2. Active status check
  if (!promo.isActive) {
    return {
      isValid: false,
      message: `كوبون الخصم "${promo.code}" غير مفعل حالياً.`,
      promotion: promo,
      discountAmount: 0,
      eligibleSubtotal: 0,
      ineligibleItemsCount: 0,
    };
  }

  // 3. Date validity check
  const now = new Date();
  const start = new Date(promo.startDate);
  const end = new Date(promo.endDate);

  if (now < start) {
    return {
      isValid: false,
      message: `يبدأ سريان هذا الكوبون في ${start.toLocaleDateString("ar-EG")}.`,
      promotion: promo,
      discountAmount: 0,
      eligibleSubtotal: 0,
      ineligibleItemsCount: 0,
    };
  }

  if (now > end) {
    return {
      isValid: false,
      message: `انتهت صلاحية كوبون الخصم "${promo.code}" بتاريخ ${end.toLocaleDateString("ar-EG")}.`,
      promotion: promo,
      discountAmount: 0,
      eligibleSubtotal: 0,
      ineligibleItemsCount: 0,
    };
  }

  // 4. Global Usage Limit Check
  if (promo.usageLimit && promo.usageCount >= promo.usageLimit) {
    return {
      isValid: false,
      message: "تم استنفاد الحد الأقصى لاستخدام هذا الكوبون بالكامل.",
      promotion: promo,
      discountAmount: 0,
      eligibleSubtotal: 0,
      ineligibleItemsCount: 0,
    };
  }

  // 5. Empty Cart Check
  if (!items || items.length === 0) {
    return {
      isValid: false,
      message: "سلة الطلبات فارغة حالياً.",
      promotion: promo,
      discountAmount: 0,
      eligibleSubtotal: 0,
      ineligibleItemsCount: 0,
    };
  }

  // 6. Targeting and Non-Stacking Filter
  let eligibleSubtotal = 0;
  let ineligibleItemsCount = 0;

  for (const cartItem of items) {
    const item = cartItem.item;
    const isCategoryTargeted =
      !promo.targetCategoryIds ||
      promo.targetCategoryIds.length === 0 ||
      promo.targetCategoryIds.includes(item.categoryId);

    const isProductTargeted =
      !promo.targetProductIds ||
      promo.targetProductIds.length === 0 ||
      promo.targetProductIds.includes(item.id) ||
      promo.targetProductIds.includes(cartItem.itemId);

    let isItemTargetMatch = true;
    if (promo.targetType === "specific_categories") {
      isItemTargetMatch = isCategoryTargeted;
    } else if (promo.targetType === "specific_products") {
      isItemTargetMatch = isProductTargeted;
    }

    // Check non-stacking rule:
    // If item has an originalPrice higher than price, it already has an item-level discount.
    const hasExistingDiscount =
      typeof item.originalPrice === "number" && item.originalPrice > item.price;
    const isStackingAllowed = Boolean(promo.allowStackingWithOtherDiscounts);

    if (isItemTargetMatch) {
      if (!hasExistingDiscount || isStackingAllowed) {
        eligibleSubtotal += cartItem.itemTotal;
      } else {
        ineligibleItemsCount += cartItem.quantity;
      }
    } else {
      ineligibleItemsCount += cartItem.quantity;
    }
  }

  if (eligibleSubtotal <= 0) {
    if (ineligibleItemsCount > 0 && !promo.allowStackingWithOtherDiscounts) {
      return {
        isValid: false,
        message:
          "عناصر السلة تحتوي بالفعل على عروض وخصومات مسبقة لا يمكن دمج هذا الكوبون معها.",
        promotion: promo,
        discountAmount: 0,
        eligibleSubtotal: 0,
        ineligibleItemsCount,
      };
    }

    return {
      isValid: false,
      message: "هذا الكوبون غير متاح على المنتجات المحددة في سلتك حالياً.",
      promotion: promo,
      discountAmount: 0,
      eligibleSubtotal: 0,
      ineligibleItemsCount,
    };
  }

  // 7. Minimum Order Value Check against eligible subtotal
  if (promo.minOrderAmount && eligibleSubtotal < promo.minOrderAmount) {
    return {
      isValid: false,
      message: `الحد الأدنى لتفعيل هذا الكوبون هو ${promo.minOrderAmount} ج.م من المنتجات المشمولة بالعرض (المتوفر حالياً: ${eligibleSubtotal.toFixed(2)} ج.م).`,
      promotion: promo,
      discountAmount: 0,
      eligibleSubtotal,
      ineligibleItemsCount,
    };
  }

  // 8. Calculate Discount Value
  let rawDiscount = 0;
  if (promo.discountType === "percentage") {
    rawDiscount = (eligibleSubtotal * promo.discountValue) / 100;
  } else if (promo.discountType === "fixed_amount") {
    rawDiscount = Math.min(promo.discountValue, eligibleSubtotal);
  } else if (promo.discountType === "free_delivery") {
    rawDiscount = 0; // free delivery handling
  }

  // Apply maximum discount cap if specified
  if (promo.maxDiscountAmount && promo.maxDiscountAmount > 0) {
    rawDiscount = Math.min(rawDiscount, promo.maxDiscountAmount);
  }

  const finalDiscount = Number(Math.max(0, rawDiscount).toFixed(2));

  return {
    isValid: true,
    message: `تم تطبيق كوبون "${promo.code}" بنجاح! وفرت ${finalDiscount} ج.م`,
    promotion: promo,
    discountAmount: finalDiscount,
    eligibleSubtotal: Number(eligibleSubtotal.toFixed(2)),
    ineligibleItemsCount,
  };
}

/**
 * Finds all active automatic promotions running right now that apply to cart items.
 */
export function getActiveAutomaticPromotions(
  items: CartItem[],
  allPromotions: Promotion[] = inMemoryPromotions
): { promotion: Promotion; discountAmount: number }[] {
  if (!items || items.length === 0) return [];

  const now = new Date();
  const automaticPromos = allPromotions.filter(
    (p) =>
      p.kind === "automatic_promotion" &&
      p.isActive &&
      now >= new Date(p.startDate) &&
      now <= new Date(p.endDate)
  );

  const results: { promotion: Promotion; discountAmount: number }[] = [];

  for (const promo of automaticPromos) {
    const val = validateAndCalculateCouponDiscount(promo.code, items, allPromotions);
    if (val.isValid && val.discountAmount > 0) {
      results.push({
        promotion: promo,
        discountAmount: val.discountAmount,
      });
    }
  }

  return results;
}
