export type DiscountType = "percentage" | "fixed_amount" | "free_delivery";

export type PromotionKind = "coupon" | "automatic_promotion";

export type PromotionTarget =
  | "entire_order"
  | "specific_products"
  | "specific_categories";

export interface Promotion {
  id: string;
  code: string;
  kind?: PromotionKind; // "coupon" (default) or "automatic_promotion"
  title: {
    ar: string;
    en: string;
  };
  description?: {
    ar?: string;
    en?: string;
  };
  discountType: DiscountType;
  discountValue: number;
  targetType?: PromotionTarget; // "entire_order" | "specific_products" | "specific_categories"
  targetProductIds?: string[];
  targetCategoryIds?: string[];
  minOrderAmount?: number;
  maxDiscountAmount?: number;
  startDate: string; // ISO 8601 string
  endDate: string; // ISO 8601 string
  usageLimit?: number; // Maximum total redemptions
  usageCount: number; // Current redemptions
  perCustomerLimit?: number; // Max redemptions per user (default 1)
  isActive: boolean;
  allowStackingWithOtherDiscounts?: boolean; // Cannot stack if false
  badgeText?: {
    ar?: string;
    en?: string;
  };
  createdAt?: string;
  updatedAt?: string;
}

export interface CouponValidationResult {
  isValid: boolean;
  message: string;
  promotion?: Promotion;
  discountAmount: number;
  eligibleSubtotal: number;
  ineligibleItemsCount: number;
}
