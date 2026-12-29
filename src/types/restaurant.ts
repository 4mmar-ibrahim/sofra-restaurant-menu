export interface PlatformSplashSettings {
  enabled: boolean;
  durationMs: number; // 300 to 2000, default 800, step 100
  showPlatformName: boolean;
}

export interface WelcomeMessageSettings {
  ar: string;
  en: string;
}

export interface RestaurantBranding {
  logoUrl?: string;
  browserIconUrl?: string;
  coverUrl?: string;
  menuBanner?: { enabled: boolean; imageUrl?: string; title?: WelcomeMessageSettings; description?: WelcomeMessageSettings };
  primaryColor?: string;
  accentColor?: string;
  platformSplash?: PlatformSplashSettings;
  welcomeMessage?: WelcomeMessageSettings;
}

export interface OperatingHours {
  open: string; // HH:mm
  close: string; // HH:mm
  isOpen: boolean;
  message?: {
    ar: string;
    en: string;
  };
  closedDays?: string[]; // e.g. ["الأحد", "Sunday"]
  isTemporarilyClosed?: boolean;
  temporaryClosureReason?: string;
}

export interface RestaurantOrderingSettings {
  enableDineIn: boolean;
  enableTakeaway: boolean;
  enableDelivery: boolean;
  isAcceptingOrders: boolean;
  estimatedPrepTimeMinutes: number;
  minOrderValue: number;
}

export interface RestaurantBranch {
  id?: string;
  name: string;
  nameEn?: string;
  address: string;
  addressEn?: string;
  phone: string;
  whatsapp?: string;
  hours?: string;
  googleMapsUrl?: string;
}

export interface RestaurantPhoneEntry {
  label: string;
  phone: string;
  whatsapp?: string;
}

export interface RestaurantContact {
  phone?: string;
  whatsapp?: string;
  email?: string;
  address?: string;
  addressEn?: string;
  googleMapsUrl?: string;
  branches?: RestaurantBranch[];
  phones?: RestaurantPhoneEntry[];
  socialLinks?: {
    instagram?: string;
    twitter?: string;
    tiktok?: string;
    facebook?: string;
  };
}

export interface Restaurant {
  id: string;
  slug: string;
  name: {
    ar: string;
    en: string;
  };
  description?: {
    ar?: string;
    en?: string;
  };
  story?: {
    ar?: string;
    en?: string;
  };
  branding: RestaurantBranding;
  currency: string;
  defaultLocale: "ar" | "en";
  operatingHours: OperatingHours;
  orderingSettings?: RestaurantOrderingSettings;
  allowsScheduledOrders: boolean;
  contact: RestaurantContact;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface SystemGeneralSettings {
  restaurantName: {
    ar: string;
    en: string;
  };
  tagline: {
    ar: string;
    en: string;
  };
  description: {
    ar: string;
    en: string;
  };
  branding: RestaurantBranding;
  phone: string;
  whatsapp: string;
  email?: string;
  address: string;
  addressEn?: string;
  googleMapsUrl?: string;
  branches?: RestaurantBranch[];
  phones?: RestaurantPhoneEntry[];
  socialLinks?: {
    instagram?: string;
    twitter?: string;
    tiktok?: string;
    facebook?: string;
  };
  operatingHours: OperatingHours;
  orderingSettings: RestaurantOrderingSettings;
  taxRate: number;
  serviceFeeFixed: number;
  requireCustomerPhone: boolean;
  enableTableOrdering: boolean;
  currency: string;
  platformSplash?: PlatformSplashSettings;
  welcomeMessage?: WelcomeMessageSettings;
}

export interface ReceiptSettings {
  logoUrl?: string;
  restaurantName: {
    ar: string;
    en: string;
  };
  address: {
    ar: string;
    en: string;
  };
  phone: string;
  headerText: string;
  footerText: string;
  showCustomerName: boolean;
  showTableNumber: boolean;
  showQrCode: boolean;
  showTaxNumber: boolean;
  taxNumber: string;
  paperWidth: "58mm" | "80mm";
}

export interface LocalizationSettings {
  defaultLocale: "ar" | "en";
  allowLocaleSwitching: boolean;
  arabicNumbers: boolean;
  direction?: "rtl" | "ltr";
  dateFormat?: "DD/MM/YYYY" | "YYYY-MM-DD" | "DD MMMM YYYY";
  timeFormat?: "12h" | "24h";
  currencyCode?: string;
  currencySymbol?: {
    ar: string;
    en: string;
  };
  currencyPosition?: "before" | "after";
}

export interface TaxSettings {
  enabled: boolean;
  name: {
    ar: string;
    en: string;
  };
  rate: number;
  type: "inclusive" | "exclusive";
  taxNumber: string;
}

export interface ServiceFeeSettings {
  enabled: boolean;
  name: {
    ar: string;
    en: string;
  };
  type: "percentage" | "fixed";
  value: number;
  applyToDineInOnly: boolean;
}

export type RoundingMethod = "standard_2" | "nearest_0_5" | "integer" | "ceil";

export interface RoundingSettings {
  method: RoundingMethod;
  decimals: number;
}

export interface ProductLocalizationSettings {
  requireBilingualNames: boolean;
  fallbackToDefaultLocale: boolean;
  displaySecondaryLanguage: boolean;
}

export interface ComprehensiveReceiptAndFinancialSettings {
  receipt: ReceiptSettings;
  localization: LocalizationSettings;
  taxes: TaxSettings;
  serviceFee: ServiceFeeSettings;
  rounding: RoundingSettings;
  productLocalization: ProductLocalizationSettings;
}

export interface SystemSettings {
  general: SystemGeneralSettings;
  themes: {
    primaryColor: string;
    accentColor: string;
    borderRadius: string;
    darkModeDefault: boolean;
  };
  receipt: ReceiptSettings;
  localization: LocalizationSettings;
  taxes?: TaxSettings;
  serviceFee?: ServiceFeeSettings;
  rounding?: RoundingSettings;
  productLocalization?: ProductLocalizationSettings;
}
