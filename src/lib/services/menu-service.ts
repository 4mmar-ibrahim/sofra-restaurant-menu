import { getActiveCategories, getCategoryById as getCategoryFromService } from "./category-service";
import {
  getCustomerMenuProducts,
  getProductById as getProductFromService,
} from "./product-service";
import type { MenuCategory, MenuItem } from "@/types";

/**
 * Service for querying categories and menu products.
 * Abstracted to easily swap with Supabase or API in future phases.
 */
export async function getCategories(): Promise<MenuCategory[]> {
  return getActiveCategories();
}

export async function getCategoryById(id: string): Promise<MenuCategory | undefined> {
  return getCategoryFromService(id);
}

export async function getProducts(categoryId?: string): Promise<MenuItem[]> {
  return getCustomerMenuProducts(categoryId);
}

export async function getProductById(id: string): Promise<MenuItem | undefined> {
  return getProductFromService(id);
}

export async function getFeaturedProducts(): Promise<MenuItem[]> {
  const products = await getCustomerMenuProducts();
  return products.filter((p) => p.isFeatured && p.isAvailable);
}
