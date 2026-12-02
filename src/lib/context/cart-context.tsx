"use client";

import React from "react";
import { useSearchParams } from "next/navigation";
import { useCart, useCartStore } from "@/lib/stores/cart-store";
export { useCart, useCartStore };

export const TABLE_QR_SESSION_KEY = "sofra_table_qr";

/**
 * Backward compatibility wrapper for existing CartProvider usage.
 */
export function CartProvider({ children }: { children: React.ReactNode }) {
  const table = useSearchParams().get("table")?.trim();

  React.useEffect(() => {
    if (table && table.length <= 30) {
      try {
        sessionStorage.setItem(TABLE_QR_SESSION_KEY, table);
      } catch {
        // Checkout can still read a table supplied directly in its URL.
      }
    }
  }, [table]);

  React.useEffect(() => {
    useCartStore.getState().syncPromotions();
  }, []);

  return <>{children}</>;
}
