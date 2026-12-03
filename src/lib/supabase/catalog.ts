import { getSupabaseBrowserClient, supabase } from "./client";
import type { Category, DiningTable, MenuItem, Promotion } from "@/types";

export function catalogClient() {
  return typeof window === "undefined" ? supabase : getSupabaseBrowserClient();
}

export async function readCatalog(table: "categories", serverSignal?: AbortSignal): Promise<Category[] | undefined>;
export async function readCatalog(table: "products", serverSignal?: AbortSignal): Promise<MenuItem[] | undefined>;
export async function readCatalog(table: "categories" | "products", serverSignal?: AbortSignal) {
  if (typeof window === "undefined" && !serverSignal) return undefined;
  const client = catalogClient();
  if (!client) return undefined;
  const query = client.from(table).select("*");
  const { data, error } = await (serverSignal ? query.abortSignal(serverSignal) : query);
  if (error) throw new Error("تعذّر تحميل بيانات المنيو.");
  return data.map((row) => {
    if (row.menu_data) {
      return table === "products"
        ? { ...row.menu_data, isAvailable: row.is_available ?? row.menu_data.isAvailable ?? true }
        : row.menu_data;
    }
    const common = {
      id: row.id,
      name: { ar: row.name_ar, en: row.name_en },
      description: { ar: row.description_ar, en: row.description_en },
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
    return table === "categories"
      ? { ...common, restaurantId: "rest-001", icon: row.icon, orderIndex: row.sort_order ?? 0, isActive: row.is_active ?? true }
      : { ...common, categoryId: row.category_id ?? "", price: Number(row.base_price), imageUrl: row.image_url, isAvailable: row.is_available ?? true, isVisible: row.is_visible, isFeatured: row.is_featured, prepTimeMinutes: row.preparation_time_minutes, calories: row.calories, orderIndex: 0 };
  });
}

export async function saveCategories(items: Category[], preserveExisting = false) {
  const client = catalogClient();
  if (!client) return;
  const { error } = await client.from("categories").upsert(items.map((item) => ({
    id: item.id, slug: item.id, name_ar: item.name.ar, name_en: item.name.en,
    description_ar: item.description?.ar, description_en: item.description?.en,
    sort_order: item.orderIndex, is_active: item.isActive, icon: item.icon,
    updated_at: item.updatedAt, menu_data: item,
  })), { onConflict: "id", ignoreDuplicates: preserveExisting });
  if (error) throw new Error("تعذّر حفظ التصنيفات في قاعدة البيانات.");
}

export async function saveProduct(item: MenuItem, preserveExisting = false) {
  const client = catalogClient();
  if (!client) return;
  const { error } = await client.from("products").upsert({
    id: item.id, slug: item.id, category_id: item.categoryId, name_ar: item.name.ar,
    name_en: item.name.en, description_ar: item.description?.ar, description_en: item.description?.en,
    base_price: item.price, is_available: item.isAvailable, is_visible: item.isVisible ?? true,
    is_featured: item.isFeatured ?? false, updated_at: item.updatedAt, menu_data: item,
  }, { onConflict: "id", ignoreDuplicates: preserveExisting });
  if (error) throw new Error("تعذّر حفظ الصنف في قاعدة البيانات.");
}

export async function removeCatalogItem(table: "categories" | "products" | "promotions" | "restaurant_tables", id: string) {
  const client = catalogClient();
  if (!client) return;
  const { error } = await client.from(table).delete().eq("id", id);
  if (error) throw new Error("تعذّر الحذف من قاعدة البيانات.");
}

type SettingsColumn = "general_config" | "theme_config" | "receipt_config";

export async function readSetting<T>(column: SettingsColumn): Promise<T | undefined> {
  const client = catalogClient();
  if (!client) return undefined;
  const { data, error } = await client.from("restaurant_settings").select(column).eq("id", "default").maybeSingle();
  if (error) throw new Error("تعذّر تحميل إعدادات المطعم.");
  return ((data as Partial<Record<SettingsColumn, T>> | null)?.[column] ?? undefined);
}

export async function saveSetting(column: SettingsColumn, value: object) {
  const client = catalogClient();
  if (!client) return;
  const { error } = await client.from("restaurant_settings").upsert({ id: "default", [column]: value });
  if (error) throw new Error("تعذّر حفظ إعدادات المطعم.");
}


// Import records created before cloud storage was enabled, without replacing server records.
export async function importLegacyCatalog() {
  const client = getSupabaseBrowserClient();
  if (!client) return;
  const marker = "sofra_catalog_imported_v1";
  if (localStorage.getItem(marker)) return;
  const read = <T,>(key: string): T[] => {
    try {
      const value = JSON.parse(localStorage.getItem(key) ?? "[]");
      return Array.isArray(value) ? value : [];
    } catch {
      return [];
    }
  };
  const categories = read<Category>("sofra_categories_v2");
  const products = read<MenuItem>("sofra_products_v2");
  if (categories.length) await saveCategories(categories, true);
  if (products.length) {
    const savedCategories = await readCatalog("categories");
    const ids = new Set(savedCategories?.map(({ id }) => id));
    for (const product of products) {
      if (ids.has(product.categoryId)) await saveProduct(product, true);
    }
  }
  localStorage.setItem(marker, "1");
}

export async function readSharedList<T>(table: "promotions" | "restaurant_tables"): Promise<T[] | undefined> {
  if (typeof window === "undefined") return undefined;
  const client = catalogClient();
  if (!client) return undefined;
  const { data, error } = await client.from(table).select("menu_data").not("menu_data", "is", null);
  if (error) throw new Error("تعذّر تحميل بيانات المطعم.");
  return data.map((item) => item.menu_data as T);
}

export async function saveSharedPromotion(promotion: Promotion) {
  const client = catalogClient();
  if (!client) return;
  const { error } = await client.from("promotions").upsert({
    id: promotion.id, code: promotion.code, title_ar: promotion.title.ar, title_en: promotion.title.en,
    discount_type: promotion.discountType, discount_value: promotion.discountValue, is_active: promotion.isActive,
    start_date: promotion.startDate, end_date: promotion.endDate, menu_data: promotion,
  });
  if (error) throw new Error("تعذّر حفظ العرض في قاعدة البيانات.");
}

export async function saveSharedTable(table: DiningTable) {
  const client = catalogClient();
  if (!client) return;
  const { error } = await client.from("restaurant_tables").upsert({
    id: table.id, table_number: table.tableNumber, status: table.status, capacity: table.capacity,
    menu_data: { ...table, notes: undefined, currentOrderId: undefined },
  });
  if (error) throw new Error("تعذّر حفظ الطاولة في قاعدة البيانات.");
}
