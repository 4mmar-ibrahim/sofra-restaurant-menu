import type { MenuItemModifier } from "@/types";

/**
 * Centralized Price Calculation Utility
 * Handles base price, variant overrides, optional/required add-ons, and quantities.
 */
export function calculateItemUnitPrice(
  basePrice: number,
  variantPrice?: number,
  modifierPrices: number[] = []
): number {
  const activeBasePrice = variantPrice !== undefined ? variantPrice : basePrice;
  const modifiersTotal = modifierPrices.reduce((sum, p) => sum + p, 0);
  return Number((activeBasePrice + modifiersTotal).toFixed(2));
}

export function calculateItemTotalPrice(
  unitPrice: number,
  quantity: number = 1
): number {
  const safeQuantity = Math.max(1, quantity);
  return Number((unitPrice * safeQuantity).toFixed(2));
}

/**
 * Validates modifier group rules:
 * - Required groups must have >= minSelections (or >= 1 if minSelections not set)
 * - Cannot exceed maxSelections
 */
export function validateModifierSelections(
  modifiers: MenuItemModifier[] = [],
  selections: Record<string, string[]> // modifierId -> optionId[]
): {
  isValid: boolean;
  errors: Record<string, string>; // modifierId -> error message
} {
  const errors: Record<string, string> = {};

  for (const group of modifiers) {
    const selectedOptions = selections[group.id] || [];
    const count = selectedOptions.length;

    const min = group.required ? (group.minSelections ?? 1) : (group.minSelections ?? 0);
    const max = group.maxSelections ?? (group.required ? 1 : undefined);

    if (count < min) {
      if (min === 1) {
        errors[group.id] = `يرجى اختيار عنصر واحد من ${group.name.ar}`;
      } else {
        errors[group.id] = `يرجى اختيار ${min} خيارات على الأقل من ${group.name.ar}`;
      }
    } else if (max !== undefined && count > max) {
      errors[group.id] = `لا يمكنك اختيار أكثر من ${max} من ${group.name.ar}`;
    }
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}
