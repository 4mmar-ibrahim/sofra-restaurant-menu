import { connection } from "next/server";
import { readCatalog } from "@/lib/supabase/catalog";

export async function getInitialMenu() {
  await connection();
  try {
    const signal = AbortSignal.timeout(2500);
    const [categories, products] = await Promise.all([
      readCatalog("categories", signal),
      readCatalog("products", signal),
    ]);
    if (!categories || !products) return;

    const activeCategories = categories.filter((category) => category.isActive).sort((a, b) => a.orderIndex - b.orderIndex);
    const activeIds = new Set(activeCategories.map((category) => category.id));
    return {
      categories: activeCategories,
      products: products.filter((product) => product.isVisible !== false && activeIds.has(product.categoryId))
        .sort((a, b) => a.orderIndex - b.orderIndex),
    };
  } catch {
    return undefined;
  }
}
