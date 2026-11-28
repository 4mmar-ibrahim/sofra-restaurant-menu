import { readCatalog, removeCatalogItem, saveProduct } from "@/lib/supabase/catalog";
import { initialProducts } from "@/data/defaults/products";
import type { MenuItem } from "@/types";
import { logActivity } from "@/lib/services/activity-log-service";

const PRODUCTS_STORAGE_KEY = "sofra_products_v2";

/**
 * Normalizes a product item ensuring isVisible and createdAt exist.
 */
function normalizeProduct(p: MenuItem): MenuItem {
  return {
    ...p,
    isVisible: p.isVisible ?? true,
    isAvailable: p.isAvailable ?? true,
    createdAt: p.createdAt || "2026-03-20T10:00:00Z",
    updatedAt: p.updatedAt || "2026-03-20T10:00:00Z",
  };
}

/**
 * Gets all products from localStorage if on client, or initial initialProducts.
 */
export async function getAllProducts(): Promise<MenuItem[]> {
  const cloud = await readCatalog("products");
  if (cloud) return cloud.sort((a, b) => a.orderIndex - b.orderIndex);
  if (typeof window === "undefined") {
    return initialProducts.map(normalizeProduct);
  }

  try {
    const stored = localStorage.getItem(PRODUCTS_STORAGE_KEY);
    if (stored) {
      const parsed: MenuItem[] = JSON.parse(stored);
      return parsed.map(normalizeProduct);
    }
  } catch {
    // fallback to memory
  }

  return initialProducts.map(normalizeProduct);
}

/**
 * Gets products for customer menu (filters out hidden products).
 */
export async function getCustomerMenuProducts(categoryId?: string): Promise<MenuItem[]> {
  const all = await getAllProducts();
  const visible = all.filter((p) => p.isVisible !== false);

  if (categoryId) {
    return visible.filter((p) => p.categoryId === categoryId);
  }
  return visible;
}

export async function getProductById(id: string): Promise<MenuItem | undefined> {
  const all = await getAllProducts();
  return all.find((p) => p.id === id);
}

/**
 * Persists products list.
 */
function persistProducts(list: MenuItem[]) {
  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(PRODUCTS_STORAGE_KEY, JSON.stringify(list));
      window.dispatchEvent(new Event("sofra-products-updated"));
      window.dispatchEvent(new Event("sofra-branding-updated"));
    } catch {
      // ignore
    }
  }
}

/**
 * Creates a new product.
 */
export async function createProduct(product: Omit<MenuItem, "id">): Promise<MenuItem> {
  const all = await getAllProducts();
  const now = new Date().toISOString();

  const newProduct: MenuItem = {
    ...product,
    id: `prod-${Date.now()}`,
    isVisible: product.isVisible ?? true,
    isAvailable: product.isAvailable ?? true,
    orderIndex: product.orderIndex || (all.length > 0 ? Math.max(...all.map((p) => p.orderIndex)) + 1 : 1),
    createdAt: now,
    updatedAt: now,
  };

  await saveProduct(newProduct);
  const updatedList = [newProduct, ...all];
  persistProducts(updatedList);

  logActivity({
    action: "menu_item_created",
    module: "products",
    details: `إضافة طبق جديد (${newProduct.name.ar} / ${newProduct.name.en}) بسعر ${newProduct.price} ج.م`,
    newValue: `id: ${newProduct.id}, name: ${newProduct.name.ar}, price: ${newProduct.price}`,
    userName: "مدير المطعم",
    role: "manager",
  });

  return newProduct;
}

/**
 * Updates an existing product.
 */
export async function updateProduct(id: string, updates: Partial<MenuItem>): Promise<MenuItem> {
  const all = await getAllProducts();
  const idx = all.findIndex((p) => p.id === id);

  if (idx === -1) {
    throw new Error(`المنتج بالمعرف ${id} غير موجود.`);
  }

  const existing = all[idx];
  const updated: MenuItem = {
    ...existing,
    ...updates,
    updatedAt: new Date().toISOString(),
  };

  await saveProduct(updated);
  all[idx] = updated;
  persistProducts(all);

  logActivity({
    action: "menu_item_updated",
    module: "products",
    details: `تعديل الصنف (${updated.name.ar}) وتحديث تفاصيل السعر والمواصفات`,
    previousValue: `price: ${existing.price}`,
    newValue: `price: ${updated.price}`,
    userName: "مدير المطعم",
    role: "manager",
  });

  return updated;
}

/**
 * Duplicates a product creating an exact clone with a new ID and '(نسخة)' in name.
 */
export async function duplicateProduct(id: string): Promise<MenuItem> {
  const all = await getAllProducts();
  const target = all.find((p) => p.id === id);

  if (!target) {
    throw new Error(`المنتج بالمعرف ${id} غير موجود.`);
  }

  const now = new Date().toISOString();
  const cloned: MenuItem = {
    ...JSON.parse(JSON.stringify(target)),
    id: `prod-${Date.now()}`,
    name: {
      ar: `${target.name.ar} (نسخة)`,
      en: `${target.name.en} (Copy)`,
    },
    orderIndex: target.orderIndex + 1,
    createdAt: now,
    updatedAt: now,
  };

  await saveProduct(cloned);
  const updatedList = [...all, cloned];
  persistProducts(updatedList);
  return cloned;
}

/**
 * Deletes a product.
 */
export async function deleteProduct(id: string): Promise<boolean> {
  const all = await getAllProducts();
  const target = all.find((p) => p.id === id);
  const filtered = all.filter((p) => p.id !== id);
  await removeCatalogItem("products", id);
  persistProducts(filtered);

  if (target) {
    logActivity({
      action: "menu_item_updated",
      module: "products",
      details: `حذف الصنف (${target.name.ar}) نهائياً من قائمة الطعام`,
      previousValue: `name: ${target.name.ar}, price: ${target.price}`,
      userName: "مدير المطعم",
      role: "manager",
    });
  }

  return true;
}

/**
 * Toggles product availability (Available <-> Out of Stock).
 */
export async function toggleProductAvailability(id: string): Promise<MenuItem> {
  const all = await getAllProducts();
  const item = all.find((p) => p.id === id);
  if (!item) {
    throw new Error(`المنتج بالمعرف ${id} غير موجود.`);
  }

  return updateProduct(id, { isAvailable: !item.isAvailable });
}

/**
 * Toggles product visibility in customer menu (Visible <-> Hidden).
 */
export async function toggleProductVisibility(id: string): Promise<MenuItem> {
  const all = await getAllProducts();
  const item = all.find((p) => p.id === id);
  if (!item) {
    throw new Error(`المنتج بالمعرف ${id} غير موجود.`);
  }

  const currentVisibility = item.isVisible ?? true;
  return updateProduct(id, { isVisible: !currentVisibility });
}
