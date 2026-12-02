import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { useLocalizationStore } from "@/lib/stores/localization-store";

/**
 * Merges Tailwind class names safely with clsx and twMerge.
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

export function getTelephoneHref(phone?: string): string | undefined {
  const number = phone?.trim().replace(/[٠-٩۰-۹]/g, (digit) =>
    String(digit.charCodeAt(0) - (digit <= "٩" ? 0x660 : 0x6f0))
  ).replace(/[^+\d]/g, "");
  return number && /^\+?\d+$/.test(number) ? `tel:${number}` : undefined;
}

/**
 * Formats numbers into currency string according to Egyptian Pound standard.
 * Automatically adapts between "ج.م" and "EGP" based on active locale.
 */
export function formatCurrency(
  amount: number,
  currency?: string
): string {
  let cur = currency;
  if (!cur) {
    try {
      cur = typeof window !== "undefined" ? useLocalizationStore.getState().currency : "ج.م";
    } catch {
      cur = "ج.م";
    }
  }
  if (!cur) cur = "ج.م";

  if (typeof amount !== "number" || isNaN(amount)) return `0 ${cur}`;
  const formatted = new Intl.NumberFormat("en-US", {
    minimumFractionDigits: amount % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(amount);
  return `${formatted} ${cur}`;
}

/**
 * Formats ISO date strings reliably without runtime clock dependencies.
 */
export function formatDate(isoString: string): string {
  if (!isoString) return "-";
  return isoString.split("T")[0];
}
