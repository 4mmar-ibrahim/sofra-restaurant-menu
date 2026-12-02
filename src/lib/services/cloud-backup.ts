import { getSupabaseBrowserClient } from "@/lib/supabase/client";

const tables = ["categories", "products", "restaurant_tables", "promotions", "orders", "restaurant_settings", "activity_logs", "customer_notes"] as const;
const localKeys = [
  "sofra_general_settings_v2", "sofra_restaurant_active_theme_v2", "sofra_receipt_financial_settings_v2",
  "sofra_restaurant_customer_notes_v1", "sofra_admin_users_v2", "sofra_activity_logs_v2",
  "sofra_products_v2", "sofra_categories_v2", "sofra_restaurant_promotions_v4", "sofra_restaurant_tables_v2",
  "sofra_placed_orders_v1", "sofra_order_overrides", "sofra_last_placed_order", "sofra_orders_zustand_v1",
] as const;

type Snapshot = Record<(typeof tables)[number], unknown[]>;
export interface CloudBackup {
  format: "sofra-app-backup-v1";
  createdAt: string;
  database: Snapshot;
  browser: Record<string, string>;
}

function client() {
  const result = getSupabaseBrowserClient();
  if (!result) throw new Error("اتصال Supabase مطلوب لإدارة النسخ الاحتياطي.");
  return result;
}

function asBackup(value: unknown): CloudBackup {
  if (!value || typeof value !== "object") throw new Error("ملف النسخة الاحتياطية غير صالح.");
  const backup = value as Partial<CloudBackup>;
  if (backup.format !== "sofra-app-backup-v1" || typeof backup.createdAt !== "string" || !Number.isFinite(Date.parse(backup.createdAt)) || !backup.database ||
      !tables.every((table) => Array.isArray(backup.database?.[table])) ||
      !backup.browser || typeof backup.browser !== "object") {
    throw new Error("الملف لا يحتوي على كل جداول نسخة سفرة الاحتياطية.");
  }
  return backup as CloudBackup;
}

const imageFields = new Set(["imageUrl", "logoUrl", "coverUrl", "browserIconUrl", "image_url", "galleryImages"]);
async function embedImages(value: unknown, images: Map<string, Promise<string>>, imageField = false): Promise<unknown> {
  if (typeof value === "string" && imageField && /^(https?:\/\/|\/[^/])/.test(value)) {
    let pending = images.get(value);
    if (!pending) {
      pending = (async () => {
        const response = await fetch(value, { signal: AbortSignal.timeout(12000) });
        const image = await response.blob();
        if (!response.ok || !image.type.startsWith("image/")) throw new Error("تعذّر تنزيل إحدى الصور المرتبطة. استبدل الصورة بصورة مرفوعة من الجهاز.");
        return new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result));
          reader.onerror = reject;
          reader.readAsDataURL(image);
        });
      })().catch(() => { throw new Error("تعذّر تضمين إحدى الصور المرتبطة. استبدلها بصورة من الجهاز وحاول مرة أخرى."); });
      images.set(value, pending);
    }
    return pending;
  }
  if (Array.isArray(value)) return Promise.all(value.map((entry) => embedImages(entry, images, imageField)));
  if (value && typeof value === "object") {
    const entries = await Promise.all(Object.entries(value).map(async ([key, entry]) => [key, await embedImages(entry, images, imageFields.has(key))]));
    return Object.fromEntries(entries);
  }
  return value;
}

export async function createCloudBackup(): Promise<CloudBackup> {
  const { data, error } = await client().rpc("sofra_export_data");
  if (error) throw new Error("تعذّر قراءة النسخة من Supabase.");
  const images = new Map<string, Promise<string>>();
  const browser: Record<string, string> = {};
  for (const key of localKeys) {
    const raw = localStorage.getItem(key);
    if (raw === null) continue;
    let value: unknown;
    try { value = JSON.parse(raw); } catch { browser[key] = raw; continue; }
    browser[key] = JSON.stringify(await embedImages(value, images));
  }
  return asBackup({
    format: "sofra-app-backup-v1",
    createdAt: new Date().toISOString(),
    database: await embedImages(data, images),
    browser,
  });
}

export function downloadCloudBackup(backup: CloudBackup) {
  const url = URL.createObjectURL(new Blob([JSON.stringify(backup)], { type: "application/json" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `sofra-backup-${backup.createdAt.slice(0, 10)}.json`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export async function readCloudBackup(file: File) {
  return asBackup(JSON.parse(await file.text()));
}

async function replace(snapshot: Snapshot, browser: Record<string, string>) {
  const { error } = await client().rpc("sofra_replace_data", { snapshot, confirmation: "REPLACE SOFRA DATA" });
  if (error) throw new Error("تعذّر تنفيذ العملية في قاعدة البيانات.");
  // The database transaction is already committed. Report any local quota issue separately.
  let browserRestored = true;
  try {
    for (const key of localKeys) {
      localStorage.removeItem(key);
      if (typeof browser[key] === "string") localStorage.setItem(key, browser[key]);
    }
    localStorage.setItem("sofra_catalog_imported_v1", "1");
  } catch { browserRestored = false; }
  return { browserRestored };
}

export async function restoreCloudBackup(backup: CloudBackup) {
  const valid = asBackup(backup);
  return replace(valid.database, valid.browser);
}

export async function wipeCloudData() {
  const empty: Snapshot = { categories: [], products: [], restaurant_tables: [], promotions: [], orders: [], restaurant_settings: [], activity_logs: [], customer_notes: [] };
  return replace(empty, {});
}
