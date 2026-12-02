"use client";

import React from "react";
import { useSearchParams } from "next/navigation";
import { useCart, useCartStore } from "@/lib/stores/cart-store";
export { useCart, useCartStore };

export const TABLE_QR_SESSION_KEY = "sofra_table_qr";

function CaptureTableQr() {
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

  return null;
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  React.useEffect(() => {
    function refreshPromotions() {
      if (document.visibilityState === "visible") void useCartStore.getState().syncPromotions();
    }
    refreshPromotions();
    window.addEventListener("focus", refreshPromotions);
    document.addEventListener("visibilitychange", refreshPromotions);
    return () => {
      window.removeEventListener("focus", refreshPromotions);
      document.removeEventListener("visibilitychange", refreshPromotions);
    };
  }, []);

  return (
    <>
      <React.Suspense fallback={null}><CaptureTableQr /></React.Suspense>
      {children}
    </>
  );
}
