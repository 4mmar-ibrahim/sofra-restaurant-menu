import type {
  TaxSettings,
  ServiceFeeSettings,
  RoundingSettings,
  RoundingMethod,
  LocalizationSettings,
  OrderFinancialSnapshot,
  Order,
  OrderType,
} from "@/types";

/**
 * Applies unified rounding method across the entire application.
 */
export function applyRounding(
  amount: number,
  method: RoundingMethod = "standard_2",
  decimals: number = 2
): number {
  if (isNaN(amount)) return 0;

  switch (method) {
    case "integer":
      return Math.round(amount);
    case "nearest_0_5":
      return Math.round(amount * 2) / 2;
    case "ceil":
      return Math.ceil(amount);
    case "standard_2":
    default:
      return Number(amount.toFixed(decimals));
  }
}

export interface FinancialCalculationResult {
  subtotal: number;
  discountTotal: number;
  netTaxableAmount: number;
  taxName: string;
  taxRate: number;
  taxType: "inclusive" | "exclusive";
  taxAmount: number;
  serviceFeeName: string;
  serviceFeeType: "percentage" | "fixed";
  serviceFeeRate?: number;
  serviceFeeAmount: number;
  rawTotal: number;
  roundingAdjustment: number;
  roundingMethod: RoundingMethod;
  finalTotal: number;
  currency: string;
  snapshot: OrderFinancialSnapshot;
}

/**
 * Central Financial Engine:
 * Strictly avoids duplicate tax/fee calculation across components.
 * Honors inclusive vs exclusive tax, percentage/fixed service fee,
 * and unified rounding.
 */
export function calculateOrderFinancials({
  subtotal,
  discountTotal = 0,
  orderType = "dine_in",
  taxSettings,
  serviceFeeSettings,
  roundingSettings = { method: "standard_2", decimals: 2 },
  currency = "EGP",
  currentIsoDate = "2026-11-20T12:00:00.000Z",
}: {
  subtotal: number;
  discountTotal?: number;
  orderType?: OrderType;
  taxSettings?: Partial<TaxSettings>;
  serviceFeeSettings?: Partial<ServiceFeeSettings>;
  roundingSettings?: Partial<RoundingSettings>;
  currency?: string;
  currentIsoDate?: string;
}): FinancialCalculationResult {
  const safeSubtotal = Math.max(0, subtotal);
  const safeDiscount = Math.min(safeSubtotal, Math.max(0, discountTotal));
  const netAmount = Math.max(0, safeSubtotal - safeDiscount);

  // 1. Tax Calculation (Strictly optional: must be explicitly enabled in admin)
  const isTaxEnabled = Boolean(taxSettings?.enabled === true);
  const taxRate = isTaxEnabled ? (taxSettings?.rate ?? 0) : 0;
  const taxType = taxSettings?.type ?? "inclusive";
  const taxName = taxSettings?.name?.ar || "ضريبة القيمة المضافة (VAT)";

  let taxAmount = 0;
  if (isTaxEnabled && taxRate > 0) {
    if (taxType === "inclusive") {
      // Amount included inside the net price: net * (rate / (100 + rate))
      taxAmount = applyRounding(netAmount * (taxRate / (100 + taxRate)));
    } else {
      // Amount added on top of net price: net * (rate / 100)
      taxAmount = applyRounding(netAmount * (taxRate / 100));
    }
  }

  // 2. Service Fee Calculation
  const isServiceEnabled = serviceFeeSettings?.enabled !== false;
  const feeType = serviceFeeSettings?.type ?? "fixed";
  const feeValue = serviceFeeSettings?.value ?? 5;
  const feeName = serviceFeeSettings?.name?.ar || "رسوم الخدمة والضيافة";
  const applyDineInOnly = serviceFeeSettings?.applyToDineInOnly ?? true;

  let serviceFeeAmount = 0;
  let serviceFeeRate: number | undefined;

  if (isServiceEnabled && (!applyDineInOnly || orderType === "dine_in")) {
    if (feeType === "percentage") {
      serviceFeeRate = feeValue;
      serviceFeeAmount = applyRounding(netAmount * (feeValue / 100));
    } else {
      serviceFeeAmount = feeValue;
    }
  }

  // 3. Raw Total Calculation
  let rawTotal = netAmount + serviceFeeAmount;
  if (taxType === "exclusive") {
    rawTotal += taxAmount;
  }

  // 4. Unified Rounding
  const roundingMethod: RoundingMethod = roundingSettings?.method || "standard_2";
  const decimals = roundingSettings?.decimals ?? 2;
  const finalTotal = applyRounding(rawTotal, roundingMethod, decimals);
  const roundingAdjustment = Number((finalTotal - rawTotal).toFixed(2));

  // 5. Immutable Order Financial Snapshot
  const snapshot: OrderFinancialSnapshot = {
    subtotal: safeSubtotal,
    discountTotal: safeDiscount,
    taxName,
    taxRate,
    taxType,
    taxAmount,
    serviceFeeName: feeName,
    serviceFeeType: feeType,
    serviceFeeRate,
    serviceFeeAmount,
    roundingAdjustment,
    roundingMethod,
    total: finalTotal,
    currency,
    calculatedAt: currentIsoDate,
  };

  return {
    subtotal: safeSubtotal,
    discountTotal: safeDiscount,
    netTaxableAmount: netAmount,
    taxName,
    taxRate,
    taxType,
    taxAmount,
    serviceFeeName: feeName,
    serviceFeeType: feeType,
    serviceFeeRate,
    serviceFeeAmount,
    rawTotal,
    roundingAdjustment,
    roundingMethod,
    finalTotal,
    currency,
    snapshot,
  };
}

/**
 * Formats a monetary amount according to custom LocalizationSettings.
 */
export function formatPriceWithSettings(
  amount: number,
  localization?: Partial<LocalizationSettings>
): string {
  const safeAmount = isNaN(amount) ? 0 : amount;
  let symbol = localization?.currencySymbol?.ar || "ج.م";
  if (symbol === "ر.س" || symbol === "SAR" || symbol.includes("ريال")) {
    symbol = "ج.م";
  }
  const position = localization?.currencyPosition || "after";
  const useArabicNumerals = localization?.arabicNumbers || false;

  const formattedNum = safeAmount.toFixed(2);
  const finalDigits = useArabicNumerals
    ? convertToArabicNumerals(formattedNum)
    : formattedNum;

  if (position === "before") {
    return `${symbol} ${finalDigits}`;
  }
  return `${finalDigits} ${symbol}`;
}

/**
 * Helper to convert standard digits to eastern Arabic numerals.
 */
export function convertToArabicNumerals(val: string | number): string {
  const arabicDigits = ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"];
  return String(val).replace(/[0-9]/g, (w) => arabicDigits[+w]);
}

/**
 * Preserves historical orders:
 * If an order already has a financialSnapshot, returns it as-is without recomputing
 * against active system settings.
 */
export function getEffectiveFinancialSnapshot(
  order: Order,
  currentSettings?: {
    taxRate?: number;
    currency?: string;
  }
): OrderFinancialSnapshot {
  if (order.financialSnapshot) {
    return order.financialSnapshot;
  }

  // Synthesize snapshot from existing order fields without altering historical total
  const subtotal = order.subtotal ?? order.total;
  const discountTotal = order.discount ?? 0;
  const taxAmount = order.tax ?? 0;
  const serviceFeeAmount = order.serviceFee ?? 0;
  const total = order.total;
  const currency = currentSettings?.currency || "EGP";

  return {
    subtotal,
    discountTotal,
    taxName: "ضريبة القيمة المضافة (VAT)",
    taxRate: currentSettings?.taxRate ?? 15,
    taxType: "inclusive",
    taxAmount,
    serviceFeeName: "رسوم الخدمة والضيافة",
    serviceFeeType: "fixed",
    serviceFeeAmount,
    total,
    currency,
    calculatedAt: order.createdAt,
  };
}
