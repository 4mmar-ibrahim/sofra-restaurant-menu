"use client";

import React from "react";
import { cn } from "@/lib/utils";
import { useLocalizationStore } from "@/lib/stores/localization-store";

export interface PriceProps extends React.HTMLAttributes<HTMLDivElement> {
  amount: number;
  originalAmount?: number;
  currency?: string;
  size?: "sm" | "md" | "lg" | "xl";
}

/**
 * Professional Price Display Component
 * Formats currency with tabular numbers, fraction sizing, and optional discount strike-through.
 */
export function Price({
  amount,
  originalAmount,
  currency,
  size = "md",
  className,
  ...props
}: PriceProps) {
  const storeCurrency = useLocalizationStore((s) => s.currency);
  const activeCurrency = currency || storeCurrency || "ج.م";

  const sizeClasses = {
    sm: "text-xs",
    md: "text-sm sm:text-base",
    lg: "text-lg sm:text-xl",
    xl: "text-2xl sm:text-3xl",
  };

  const hasDiscount = originalAmount !== undefined && originalAmount > amount;

  return (
    <div
      className={cn("inline-flex items-baseline gap-1.5 font-sans", className)}
      {...props}
    >
      <div className={cn("flex items-baseline gap-1 font-extrabold text-primary", sizeClasses[size])}>
        <span className="tabular-nums font-mono tracking-tight">
          {amount.toFixed(amount % 1 === 0 ? 0 : 2)}
        </span>
        <span className="text-[0.7em] font-bold text-text-secondary">
          {activeCurrency}
        </span>
      </div>

      {hasDiscount && (
        <span className="text-[0.8em] text-text-muted line-through tabular-nums font-mono">
          {originalAmount.toFixed(originalAmount % 1 === 0 ? 0 : 2)} {activeCurrency}
        </span>
      )}
    </div>
  );
}
