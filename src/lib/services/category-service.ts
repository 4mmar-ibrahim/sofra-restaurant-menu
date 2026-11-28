import { getAllProducts } from "./product-service";
import { readCatalog, removeCatalogItem, saveCategories } from "@/lib/supabase/catalog";
import { initialCategories } from "@/data/defaults/categories";
import { initialProducts } from "@/data/defaults/products";
import { logActivity } from "@/lib/services/activity-log-service";
import type {
  Category,
  CreateCategoryInput,
  UpdateCategoryInput,
} from "@/types";

const STORAGE_KEY = "sofra_categories_v2";

/**
 * Gets all categories from localStorage if present on client, or initial initialCategories.
 */
export async function getAllCategories(): Promise<Category[]> {
  const cloud = await readCatalog("categories");
  if (cloud) return cloud.sort((a, b) => a.orderIndex - b.orderIndex);
  if (typeof window === "undefined") {
    return [...initialCategories].sort((a, b) => a.orderIndex - b.orderIndex);
  }

  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed: Category[] = JSON.parse(stored);
      return parsed.sort((a, b) => a.orderIndex - b.orderIndex);
    }
  } catch {
    // fallback to memory
  }

  return [...initialCategories].sort((a, b) => a.orderIndex - b.orderIndex);
}

/**
 * Gets active categories for customer-facing menu.
 */
export async function getActiveCategories(): Promise<Category[]> {
  const all = await getAllCategories();
  return all.filter((c) => c.isActive);
}

export async function getCategoryById(id: string): Promise<Category | undefined> {
  const all = await getAllCategories();
  return all.find((c) => c.id === id);
}

/**
 * Calculates live products count for a category.
 */
export function getCategoryProductsCount(categoryId: string): number {
  if (typeof window !== "undefined") {
    try {
      const storedProducts = localStorage.getItem("sofra_products_v2") || localStorage.getItem("sofra_products_v1");
      if (storedProducts) {
        const products = JSON.parse(storedProducts);
        return products.filter(
          (p: { categoryId?: string }) => p.categoryId === categoryId
        ).length;
      }
    } catch {
      // ignore
    }
  }
  return initialProducts.filter((p) => p.categoryId === categoryId).length;
}

/**
 * Verifies if a category can be safely deleted.
 */
export function canDeleteCategory(categoryId: string): {
  allowed: boolean;
  productCount: number;
  reason?: string;
} {
  const count = getCategoryProductsCount(categoryId);
  if (count > 0) {
    return {
      allowed: false,
      productCount: count,
      reason: `لا يمكن حذف هذا القسم لأنه مرتبط حالياً بـ (${count}) منتج في قائمة الطعام. يرجى نقل أو حذف المنتجات التابعة أولاً.`,
    };
  }
  return {
    allowed: true,
    productCount: 0,
  };
}

/**
 * Saves categories list to localStorage and memory.
 */
function persistCategories(categories: Category[]) {
  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(categories));
      window.dispatchEvent(new Event("sofra-categories-updated"));
      window.dispatchEvent(new Event("sofra-branding-updated"));
    } catch {
      // ignore
    }
  }
}

/**
 * Creates a new category.
 */
export async function createCategory(input: CreateCategoryInput): Promise<Category> {
  const all = await getAllCategories();
  const nextOrderIndex =
    input.orderIndex ?? (all.length > 0 ? Math.max(...all.map((c) => c.orderIndex)) + 1 : 1);

  const newCat: Category = {
    id: `cat-${Date.now()}`,
    restaurantId: "rest-001",
    name: {
      ar: input.name.ar.trim(),
      en: input.name.en.trim(),
    },
    description: {
      ar: input.description?.ar?.trim() || "",
      en: input.description?.en?.trim() || "",
    },
    imageUrl:
      input.imageUrl?.trim() ||
      "https://images.unsplash.com/photo-1541518763669-27fef04b14ea?auto=format&fit=crop&w=600&q=80",
    icon: input.icon || "Utensils",
    orderIndex: nextOrderIndex,
    isActive: input.isActive ?? true,
    itemsCount: 0,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  const updatedList = [...all, newCat];
  await saveCategories([newCat]);
  persistCategories(updatedList);

  logActivity({
    action: "category_updated",
    module: "categories",
    details: `إضافة قسم جديد للمنيو (${newCat.name.ar} / ${newCat.name.en})`,
    newValue: `id: ${newCat.id}, name: ${newCat.name.ar}`,
    userName: "مدير المطعم",
    role: "manager",
  });

  return newCat;
}

/**
 * Updates an existing category.
 */
export async function updateCategory(
  id: string,
  input: UpdateCategoryInput
): Promise<Category> {
  const all = await getAllCategories();
  const idx = all.findIndex((c) => c.id === id);

  if (idx === -1) {
    throw new Error(`القسم بالمعرف ${id} غير موجود.`);
  }

  const existing = all[idx];
  const updated: Category = {
    ...existing,
    name: {
      ar: input.name?.ar !== undefined ? input.name.ar.trim() : existing.name.ar,
      en: input.name?.en !== undefined ? input.name.en.trim() : existing.name.en,
    },
    description: {
      ar:
        input.description?.ar !== undefined
          ? input.description.ar.trim()
          : existing.description?.ar || "",
      en:
        input.description?.en !== undefined
          ? input.description.en.trim()
          : existing.description?.en || "",
    },
    imageUrl: input.imageUrl !== undefined ? input.imageUrl.trim() : existing.imageUrl,
    icon: input.icon !== undefined ? input.icon : existing.icon,
    orderIndex: input.orderIndex !== undefined ? input.orderIndex : existing.orderIndex,
    isActive: input.isActive !== undefined ? input.isActive : existing.isActive,
    updatedAt: new Date().toISOString(),
  };

  await saveCategories([updated]);
  all[idx] = updated;
  persistCategories(all);

  logActivity({
    action: "category_updated",
    module: "categories",
    details: `تحديث بيانات قسم (${updated.name.ar}) وتعديل ترتيب العرض والحالة`,
    previousValue: `name: ${existing.name.ar}`,
    newValue: `name: ${updated.name.ar}`,
    userName: "مدير المطعم",
    role: "manager",
  });

  return updated;
}

/**
 * Toggles category visibility on or off.
 */
export async function toggleCategoryVisibility(id: string): Promise<Category> {
  const all = await getAllCategories();
  const cat = all.find((c) => c.id === id);
  if (!cat) {
    throw new Error(`القسم بالمعرف ${id} غير موجود.`);
  }

  return updateCategory(id, { isActive: !cat.isActive });
}

/**
 * Reorders categories based on array of IDs in sequence.
 */
export async function reorderCategories(orderedIds: string[]): Promise<Category[]> {
  const all = await getAllCategories();
  const map = new Map(all.map((c) => [c.id, c]));

  const updated: Category[] = [];
  orderedIds.forEach((id, idx) => {
    const item = map.get(id);
    if (item) {
      updated.push({
        ...item,
        orderIndex: idx + 1,
        updatedAt: new Date().toISOString(),
      });
      map.delete(id);
    }
  });

  // Append any remainder
  map.forEach((item) => {
    updated.push({
      ...item,
      orderIndex: updated.length + 1,
    });
  });

  if (updated.length) await saveCategories(updated);
  persistCategories(updated);
  return updated.sort((a, b) => a.orderIndex - b.orderIndex);
}

/**
 * Deletes a category if it has 0 associated products.
 */
export async function deleteCategory(id: string): Promise<boolean> {
  if ((await getAllProducts()).some((item) => item.categoryId === id)) {
    throw new Error("انقل الأصناف المرتبطة إلى تصنيف آخر قبل الحذف.");
  }

  const all = await getAllCategories();
  const filtered = all.filter((c) => c.id !== id);
  await removeCatalogItem("categories", id);
  persistCategories(filtered);
  return true;
}
