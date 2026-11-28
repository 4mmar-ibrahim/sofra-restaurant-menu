import { readSetting, saveSetting } from "@/lib/supabase/catalog";
import type {
  ComprehensiveReceiptAndFinancialSettings,
  ReceiptSettings,
  LocalizationSettings,
  TaxSettings,
  ServiceFeeSettings,
  RoundingSettings,
  ProductLocalizationSettings,
} from "@/types";
import { initialSettings } from "@/data/defaults/settings";
import { initialRestaurant } from "@/data/defaults/restaurant";
import { logActivity } from "@/lib/services/activity-log-service";

export const FINANCIAL_SETTINGS_STORAGE_KEY = "sofra_receipt_financial_settings_v2";

export const DEFAULT_RECEIPT_SETTINGS: ReceiptSettings = {
  logoUrl: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=300&q=80",
  restaurantName: {
    ar: "مطعم سفرة الأصالة",
    en: "Sofra Gourmet Restaurant",
  },
  address: {
    ar: "شارع التسعين الشمالي، التجمع الخامس، القاهرة، مصر",
    en: "North 90th Street, New Cairo, Cairo, Egypt",
  },
  phone: "+20 100 123 4567",
  headerText: "أهلاً وسهلاً بكم في سفرة الأصالة | فاتورة ضريبية مبسطة",
  footerText: "نسعد بخدمتكم دائماً.. يرجى تقييم زيارتكم عبر الرابط الموضح أدناه",
  showCustomerName: true,
  showTableNumber: true,
  showQrCode: true,
  showTaxNumber: true,
  taxNumber: "100-245-890",
  paperWidth: "80mm",
};

export const DEFAULT_LOCALIZATION_SETTINGS: LocalizationSettings = {
  defaultLocale: "ar",
  allowLocaleSwitching: true,
  arabicNumbers: false,
  direction: "rtl",
  dateFormat: "DD/MM/YYYY",
  timeFormat: "12h",
  currencyCode: "EGP",
  currencySymbol: {
    ar: "ج.م",
    en: "EGP",
  },
  currencyPosition: "after",
};

export const DEFAULT_TAX_SETTINGS: TaxSettings = {
  enabled: false,
  name: {
    ar: "ضريبة القيمة المضافة (VAT)",
    en: "Value Added Tax (VAT)",
  },
  rate: 14,
  type: "inclusive",
  taxNumber: "",
};

export const DEFAULT_SERVICE_FEE_SETTINGS: ServiceFeeSettings = {
  enabled: true,
  name: {
    ar: "رسوم الخدمة والضيافة",
    en: "Service & Hospitality Fee",
  },
  type: "fixed",
  value: 15,
  applyToDineInOnly: true,
};

export const DEFAULT_ROUNDING_SETTINGS: RoundingSettings = {
  method: "standard_2",
  decimals: 2,
};

export const DEFAULT_PRODUCT_LOCALIZATION_SETTINGS: ProductLocalizationSettings = {
  requireBilingualNames: true,
  fallbackToDefaultLocale: true,
  displaySecondaryLanguage: true,
};

export const DEFAULT_COMPREHENSIVE_SETTINGS: ComprehensiveReceiptAndFinancialSettings = {
  receipt: DEFAULT_RECEIPT_SETTINGS,
  localization: DEFAULT_LOCALIZATION_SETTINGS,
  taxes: DEFAULT_TAX_SETTINGS,
  serviceFee: DEFAULT_SERVICE_FEE_SETTINGS,
  rounding: DEFAULT_ROUNDING_SETTINGS,
  productLocalization: DEFAULT_PRODUCT_LOCALIZATION_SETTINGS,
};

/**
 * Retrieves the comprehensive receipt, localization, taxes, and fees configuration.
 */
export async function loadFinancialAndReceiptSettings() {
  const saved = await readSetting<ComprehensiveReceiptAndFinancialSettings>("receipt_config").catch(() => undefined);
  if (!saved) return getFinancialAndReceiptSettings();
  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(FINANCIAL_SETTINGS_STORAGE_KEY, JSON.stringify(saved));
    } catch {
      // Keep using the loaded settings if storage is unavailable.
    }
    window.dispatchEvent(new CustomEvent("sofra-financial-settings-updated", { detail: saved }));
  }
  return saved;
}

export function getFinancialAndReceiptSettings(): ComprehensiveReceiptAndFinancialSettings {
  if (typeof window === "undefined") {
    return {
      receipt: initialSettings.receipt || DEFAULT_RECEIPT_SETTINGS,
      localization: initialSettings.localization || DEFAULT_LOCALIZATION_SETTINGS,
      taxes: initialSettings.taxes || DEFAULT_TAX_SETTINGS,
      serviceFee: initialSettings.serviceFee || DEFAULT_SERVICE_FEE_SETTINGS,
      rounding: initialSettings.rounding || DEFAULT_ROUNDING_SETTINGS,
      productLocalization: initialSettings.productLocalization || DEFAULT_PRODUCT_LOCALIZATION_SETTINGS,
    };
  }

  try {
    const raw = localStorage.getItem(FINANCIAL_SETTINGS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      // Clean any legacy SAR or Saudi riyal symbols if present
      if (parsed.localization) {
        if (parsed.localization.currencyCode === "SAR" || !parsed.localization.currencyCode) {
          parsed.localization.currencyCode = "EGP";
        }
        if (!parsed.localization.currencySymbol) {
          parsed.localization.currencySymbol = { ar: "ج.م", en: "EGP" };
        } else {
          if (parsed.localization.currencySymbol.ar?.includes("ر.س") || parsed.localization.currencySymbol.ar?.includes("ريال")) {
            parsed.localization.currencySymbol.ar = "ج.م";
          }
          if (parsed.localization.currencySymbol.en === "SAR") {
            parsed.localization.currencySymbol.en = "EGP";
          }
        }
      }
      return {
        receipt: { ...DEFAULT_RECEIPT_SETTINGS, ...parsed.receipt },
        localization: { ...DEFAULT_LOCALIZATION_SETTINGS, ...parsed.localization },
        taxes: { ...DEFAULT_TAX_SETTINGS, ...parsed.taxes },
        serviceFee: { ...DEFAULT_SERVICE_FEE_SETTINGS, ...parsed.serviceFee },
        rounding: { ...DEFAULT_ROUNDING_SETTINGS, ...parsed.rounding },
        productLocalization: {
          ...DEFAULT_PRODUCT_LOCALIZATION_SETTINGS,
          ...parsed.productLocalization,
        },
      };
    }
  } catch {
    // fallback
  }

  return {
    receipt: initialSettings.receipt || DEFAULT_RECEIPT_SETTINGS,
    localization: initialSettings.localization || DEFAULT_LOCALIZATION_SETTINGS,
    taxes: initialSettings.taxes || DEFAULT_TAX_SETTINGS,
    serviceFee: initialSettings.serviceFee || DEFAULT_SERVICE_FEE_SETTINGS,
    rounding: initialSettings.rounding || DEFAULT_ROUNDING_SETTINGS,
    productLocalization: initialSettings.productLocalization || DEFAULT_PRODUCT_LOCALIZATION_SETTINGS,
  };
}

/**
 * Saves and propagates changes across initialSettings and local storage.
 */
export async function saveFinancialAndReceiptSettings(
  updates: Partial<ComprehensiveReceiptAndFinancialSettings>
): Promise<ComprehensiveReceiptAndFinancialSettings> {
  const current = getFinancialAndReceiptSettings();

  const merged: ComprehensiveReceiptAndFinancialSettings = {
    receipt: {
      ...current.receipt,
      ...updates.receipt,
      restaurantName: {
        ar: updates.receipt?.restaurantName?.ar ?? current.receipt.restaurantName.ar,
        en: updates.receipt?.restaurantName?.en ?? current.receipt.restaurantName.en,
      },
      address: {
        ar: updates.receipt?.address?.ar ?? current.receipt.address.ar,
        en: updates.receipt?.address?.en ?? current.receipt.address.en,
      },
    },
    localization: {
      ...current.localization,
      ...updates.localization,
      currencySymbol: {
        ar: updates.localization?.currencySymbol?.ar ?? current.localization.currencySymbol?.ar ?? "ج.م",
        en: updates.localization?.currencySymbol?.en ?? current.localization.currencySymbol?.en ?? "EGP",
      },
    },
    taxes: {
      ...current.taxes,
      ...updates.taxes,
      name: {
        ar: updates.taxes?.name?.ar ?? current.taxes.name.ar,
        en: updates.taxes?.name?.en ?? current.taxes.name.en,
      },
    },
    serviceFee: {
      ...current.serviceFee,
      ...updates.serviceFee,
      name: {
        ar: updates.serviceFee?.name?.ar ?? current.serviceFee.name.ar,
        en: updates.serviceFee?.name?.en ?? current.serviceFee.name.en,
      },
    },
    rounding: {
      ...current.rounding,
      ...updates.rounding,
    },
    productLocalization: {
      ...current.productLocalization,
      ...updates.productLocalization,
    },
  };

  await saveSetting("receipt_config", merged);

  // Sync the in-memory settings
  initialSettings.receipt = merged.receipt;
  initialSettings.localization = merged.localization;
  initialSettings.taxes = merged.taxes;
  initialSettings.serviceFee = merged.serviceFee;
  initialSettings.rounding = merged.rounding;
  initialSettings.productLocalization = merged.productLocalization;

  // Sync general settings where appropriate
  if (merged.receipt.restaurantName) {
    initialSettings.general.restaurantName = merged.receipt.restaurantName;
    initialRestaurant.name = merged.receipt.restaurantName;
  }
  if (merged.receipt.phone) {
    initialSettings.general.phone = merged.receipt.phone;
    initialRestaurant.contact.phone = merged.receipt.phone;
  }
  if (merged.receipt.address?.ar) {
    initialSettings.general.address = merged.receipt.address.ar;
  }
  if (merged.taxes.rate !== undefined) {
    initialSettings.general.taxRate = merged.taxes.rate;
  }
  if (merged.serviceFee.type === "fixed") {
    initialSettings.general.serviceFeeFixed = merged.serviceFee.value;
  }

  // Persist to localStorage
  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(FINANCIAL_SETTINGS_STORAGE_KEY, JSON.stringify(merged));
      window.dispatchEvent(
        new CustomEvent("sofra-financial-settings-updated", { detail: merged })
      );

      logActivity({
        action: "settings_updated",
        module: "settings",
        details: `تحديث إعدادات الضرائب (${merged.taxes.rate}%) ورسوم الخدمة (${merged.serviceFee.enabled ? `${merged.serviceFee.value}${merged.serviceFee.type === "percentage" ? "%" : " ج.م"}` : "معطلة"}) وتخصيص الفاتورة`,
        newValue: `tax: ${merged.taxes.rate}%, serviceFee: ${merged.serviceFee.value}, paperWidth: ${merged.receipt.paperWidth}`,
        userName: "المالك",
        role: "owner",
      });
    } catch {
      // ignore
    }
  }

  return merged;
}

/**
 * Resets settings to system factory defaults.
 */
export async function resetFinancialAndReceiptSettings(): Promise<ComprehensiveReceiptAndFinancialSettings> {
  await saveSetting("receipt_config", DEFAULT_COMPREHENSIVE_SETTINGS);
  if (typeof window !== "undefined") {
    try {
      localStorage.removeItem(FINANCIAL_SETTINGS_STORAGE_KEY);
      window.dispatchEvent(
        new CustomEvent("sofra-financial-settings-updated", {
          detail: DEFAULT_COMPREHENSIVE_SETTINGS,
        })
      );
    } catch {
      // ignore
    }
  }

  initialSettings.receipt = DEFAULT_RECEIPT_SETTINGS;
  initialSettings.localization = DEFAULT_LOCALIZATION_SETTINGS;
  initialSettings.taxes = DEFAULT_TAX_SETTINGS;
  initialSettings.serviceFee = DEFAULT_SERVICE_FEE_SETTINGS;
  initialSettings.rounding = DEFAULT_ROUNDING_SETTINGS;
  initialSettings.productLocalization = DEFAULT_PRODUCT_LOCALIZATION_SETTINGS;

  return DEFAULT_COMPREHENSIVE_SETTINGS;
}
