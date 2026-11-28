export interface CategoryName {
  ar: string;
  en: string;
}

export interface CategoryDescription {
  ar?: string;
  en?: string;
}

export interface Category {
  id: string;
  restaurantId: string;
  name: CategoryName;
  description?: CategoryDescription;
  icon?: string;
  imageUrl?: string;
  itemsCount?: number;
  orderIndex: number;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface CategoryFormData {
  nameAr: string;
  nameEn: string;
  descriptionAr: string;
  descriptionEn: string;
  imageUrl: string;
  orderIndex: number;
  isActive: boolean;
}

export interface CreateCategoryInput {
  name: CategoryName;
  description?: CategoryDescription;
  imageUrl?: string;
  icon?: string;
  orderIndex?: number;
  isActive?: boolean;
}

export interface UpdateCategoryInput {
  name?: Partial<CategoryName>;
  description?: Partial<CategoryDescription>;
  imageUrl?: string;
  icon?: string;
  orderIndex?: number;
  isActive?: boolean;
}
