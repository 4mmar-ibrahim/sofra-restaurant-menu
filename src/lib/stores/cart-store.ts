import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { CartItem, MenuItem, SelectedModifier, Promotion } from "@/types";
import { calculateItemUnitPrice, calculateItemTotalPrice } from "@/lib/utils/pricing";
import { initialPromotions } from "@/data/defaults/promotions";
import {
  getPromotions,
  validateAndCalculateCouponDiscount,
} from "@/lib/services/discount-engine";
import { calculateOrderFinancials } from "@/lib/services/pricing-engine";
import { usePublicFinancial } from "@/lib/context/public-settings";

export interface UpdateItemPayload {
  quantity?: number;
  selectedVariant?: { id: string; name: string; price: number };
  selectedModifiers?: SelectedModifier[];
  specialInstructions?: string;
}

export interface CartStoreState {
  items: CartItem[];
  appliedCoupon: Promotion | null;
  promotionsList: Promotion[];

  // Actions
  addItem: (
    item: MenuItem,
    quantity?: number,
    selectedModifiers?: SelectedModifier[],
    instructions?: string,
    selectedVariant?: { id: string; name: string; price: number }
  ) => void;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  updateInstructions: (id: string, instructions: string) => void;
  updateItem: (id: string, updates: UpdateItemPayload) => void;
  applyCoupon: (code: string) => { success: boolean; message: string };
  removeCoupon: () => void;
  clearCart: () => void;
  syncPromotions: () => Promise<void>;
}

export const useCartStore = create<CartStoreState>()(
  persist(
    (set, get) => ({
      items: [],
      appliedCoupon: null,
      promotionsList: initialPromotions,

      syncPromotions: async () => {
        try {
          const livePromos = await getPromotions();
          set({ promotionsList: livePromos });
        } catch {
          // ignore
        }
      },

      addItem: (item, quantity = 1, selectedModifiers = [], instructions, selectedVariant) => {
        const currentItems = get().items;
        const safeQuantity = Math.max(1, quantity);

        // Calculate unit price using separated pricing engine
        const unitPrice = calculateItemUnitPrice(
          item.price,
          selectedVariant?.price,
          selectedModifiers.map((m) => m.price)
        );
        const itemTotal = calculateItemTotalPrice(unitPrice, safeQuantity);

        // Check if an identical item configuration exists
        const existingIndex = currentItems.findIndex((ci) => {
          if (ci.itemId !== item.id) return false;
          if (ci.selectedVariant?.id !== selectedVariant?.id) return false;
          if (ci.specialInstructions !== instructions) return false;

          const currentModIds = ci.selectedModifiers.map((m) => `${m.modifierId}:${m.optionId}`).sort().join(",");
          const newModIds = selectedModifiers.map((m) => `${m.modifierId}:${m.optionId}`).sort().join(",");
          return currentModIds === newModIds;
        });

        if (existingIndex > -1) {
          const updatedItems = [...currentItems];
          const existingItem = updatedItems[existingIndex];
          const newQty = existingItem.quantity + safeQuantity;
          updatedItems[existingIndex] = {
            ...existingItem,
            quantity: newQty,
            itemTotal: calculateItemTotalPrice(unitPrice, newQty),
          };
          set({ items: updatedItems });
        } else {
          const newItem: CartItem = {
            id: `citem-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
            itemId: item.id,
            item,
            quantity: safeQuantity,
            selectedVariant,
            selectedModifiers,
            itemTotal,
            specialInstructions: instructions,
          };
          set({ items: [...currentItems, newItem] });
        }
      },

      removeItem: (id) => {
        set((state) => ({
          items: state.items.filter((item) => item.id !== id),
        }));
      },

      updateQuantity: (id, quantity) => {
        if (quantity <= 0) {
          get().removeItem(id);
          return;
        }

        set((state) => ({
          items: state.items.map((cartItem) => {
            if (cartItem.id === id) {
              const unitPrice = calculateItemUnitPrice(
                cartItem.item.price,
                cartItem.selectedVariant?.price,
                cartItem.selectedModifiers.map((m) => m.price)
              );
              return {
                ...cartItem,
                quantity,
                itemTotal: calculateItemTotalPrice(unitPrice, quantity),
              };
            }
            return cartItem;
          }),
        }));
      },

      updateInstructions: (id, instructions) => {
        set((state) => ({
          items: state.items.map((it) =>
            it.id === id ? { ...it, specialInstructions: instructions } : it
          ),
        }));
      },

      updateItem: (id, updates) => {
        set((state) => ({
          items: state.items.map((ci) => {
            if (ci.id !== id) return ci;

            const newVariant = updates.selectedVariant !== undefined ? updates.selectedVariant : ci.selectedVariant;
            const newModifiers = updates.selectedModifiers !== undefined ? updates.selectedModifiers : ci.selectedModifiers;
            const newQty = updates.quantity !== undefined ? updates.quantity : ci.quantity;
            const newInstructions = updates.specialInstructions !== undefined ? updates.specialInstructions : ci.specialInstructions;

            const unitPrice = calculateItemUnitPrice(
              ci.item.price,
              newVariant?.price,
              newModifiers.map((m) => m.price)
            );

            return {
              ...ci,
              selectedVariant: newVariant,
              selectedModifiers: newModifiers,
              quantity: newQty,
              specialInstructions: newInstructions,
              itemTotal: calculateItemTotalPrice(unitPrice, newQty),
            };
          }),
        }));
      },

      applyCoupon: (code) => {
        const { items, promotionsList } = get();

        const result = validateAndCalculateCouponDiscount(code, items, promotionsList);
        if (!result.isValid || !result.promotion) {
          return { success: false, message: result.message || "كود الخصم غير صالح أو منتهي الصلاحية." };
        }

        set({ appliedCoupon: result.promotion });
        return { success: true, message: `تم تطبيق كود الخصم (${result.promotion.code}) بنجاح!` };
      },

      removeCoupon: () => {
        set({ appliedCoupon: null });
      },

      clearCart: () => {
        set({ items: [], appliedCoupon: null });
      },
    }),
    {
      name: "sofra_cart_zustand_v1",
      partialize: (state) => ({
        items: state.items,
        appliedCoupon: state.appliedCoupon,
      }),
    }
  )
);

/**
 * Unified Cart Hook that computes financials and exposes cart actions
 * with complete backward compatibility.
 */
export function useCart(orderType: Parameters<typeof calculateOrderFinancials>[0]["orderType"] = "dine_in") {
  const store = useCartStore();

  const totalItems = store.items.reduce((sum, it) => sum + it.quantity, 0);
  const rawSubtotal = store.items.reduce((sum, it) => sum + it.itemTotal, 0);

  // Discount calculation
  let discount = 0;
  if (store.appliedCoupon && rawSubtotal > 0) {
    const res = validateAndCalculateCouponDiscount(
      store.appliedCoupon.code,
      store.items,
      store.promotionsList
    );
    if (res.isValid) {
      discount = res.discountAmount;
    }
  }

  // System settings lookup for tax & service fee
  const systemSettings = usePublicFinancial();

  const financials = calculateOrderFinancials({
    subtotal: rawSubtotal,
    discountTotal: discount,
    orderType,
    taxSettings: systemSettings.taxes,
    serviceFeeSettings: systemSettings.serviceFee,
    roundingSettings: systemSettings.rounding,
    currency: systemSettings.localization.currencyCode || "EGP",
  });

  return {
    items: store.items,
    totalItems,
    subtotal: financials.subtotal,
    discount: financials.discountTotal,
    serviceFee: financials.serviceFeeAmount,
    tax: financials.taxAmount,
    total: financials.finalTotal,
    taxRate: financials.taxRate,
    appliedCoupon: store.appliedCoupon,
    addItem: store.addItem,
    removeItem: store.removeItem,
    updateQuantity: store.updateQuantity,
    updateInstructions: store.updateInstructions,
    updateItem: store.updateItem,
    applyCoupon: store.applyCoupon,
    removeCoupon: store.removeCoupon,
    clearCart: store.clearCart,
  };
}
