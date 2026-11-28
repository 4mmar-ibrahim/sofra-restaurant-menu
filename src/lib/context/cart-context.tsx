"use client";

import React from "react";
import { useCart, useCartStore } from "@/lib/stores/cart-store";
export { useCart, useCartStore };

/**
 * Backward compatibility wrapper for existing CartProvider usage.
 */
export function CartProvider({ children }: { children: React.ReactNode }) {
  React.useEffect(() => {
    useCartStore.getState().syncPromotions();
  }, []);

  return <>{children}</>;
}
