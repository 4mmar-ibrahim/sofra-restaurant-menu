export interface MenuItemVariant {
  id: string;
  name: {
    ar: string;
    en: string;
  };
  price: number;
  originalPrice?: number;
  isDefault?: boolean;
}

export interface MenuItemModifierOption {
  id: string;
  name: {
    ar: string;
    en: string;
  };
  price: number;
  isDefault?: boolean;
}

export interface MenuItemModifier {
  id: string;
  name: {
    ar: string;
    en: string;
  };
  required: boolean;
  minSelections?: number;
  maxSelections?: number;
  options: MenuItemModifierOption[];
}

export interface MenuItem {
  id: string;
  categoryId: string;
  name: {
    ar: string;
    en: string;
  };
  description?: {
    ar?: string;
    en?: string;
  };
  price: number;
  originalPrice?: number;
  imageUrl?: string;
  galleryImages?: string[];
  variants?: MenuItemVariant[];
  modifiers?: MenuItemModifier[];
  isAvailable: boolean;
  isVisible?: boolean;
  isFeatured?: boolean;
  isBestSeller?: boolean;
  isNew?: boolean;
  prepTimeMinutes?: number;
  calories?: number;
  allergens?: string[];
  orderIndex: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface MenuCategory {
  id: string;
  restaurantId: string;
  name: {
    ar: string;
    en: string;
  };
  description?: {
    ar?: string;
    en?: string;
  };
  icon?: string;
  imageUrl?: string;
  itemsCount?: number;
  orderIndex: number;
  isActive: boolean;
}
