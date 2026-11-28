import type { MenuCategory } from "@/types";

export interface MenuCategoryWithImage extends MenuCategory {
  imageUrl?: string;
  itemsCount?: number;
}

export const initialCategories: MenuCategoryWithImage[] = [];
