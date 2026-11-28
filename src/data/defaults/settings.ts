import type { SystemSettings } from "@/types";

export const initialSettings: SystemSettings = {
  general: {
    restaurantName: {
      ar: "مطعم سفرة الأصالة",
      en: "Sofra Gourmet Restaurant",
    },
    tagline: {
      ar: "نكهات أصيلة وضيافة استثنائية",
      en: "Authentic Flavors, Exceptional Hospitality",
    },
    description: {
      ar: "تجربة طهي فاخرة تجمع بين الأطباق الشرقية العريقة والمشاوي الحلبية المتبلة بعناية، بمكونات بلدية طازجة يومياً وضيافة استثنائية.",
      en: "A fine dining culinary journey blending authentic oriental recipes and prime charcoal grills with fresh local produce.",
    },
    branding: {
      primaryColor: "#d97706",
      accentColor: "#b45309",
      logoUrl: "/assets/brand/ar-logo.svg",
      coverUrl: "",
      platformSplash: {
        enabled: true,
        durationMs: 800,
        showPlatformName: true,
      },
      welcomeMessage: {
        ar: "أهلاً بيك، مستنيين طلبك ❤️",
        en: "Welcome! We're excited to serve you ❤️",
      },
    },
    phone: "",
    whatsapp: "",
    email: "",
    address: "",
    addressEn: "",
    googleMapsUrl: "",
    socialLinks: {
      instagram: "",
      twitter: "",
      tiktok: "",
      facebook: "",
    },
    operatingHours: {
      open: "12:00",
      close: "01:30",
      isOpen: true,
      closedDays: [],
      isTemporarilyClosed: false,
      temporaryClosureReason: "",
      message: {
        ar: "المطعم مفتوح الآن ويستقبل طلباتكم المباشرة",
        en: "The restaurant is open and accepting live orders",
      },
    },
    orderingSettings: {
      enableDineIn: true,
      enableTakeaway: true,
      enableDelivery: false,
      isAcceptingOrders: true,
      estimatedPrepTimeMinutes: 20,
      minOrderValue: 50,
    },
    taxRate: 14,
    serviceFeeFixed: 15,
    requireCustomerPhone: true,
    enableTableOrdering: true,
    currency: "EGP",
  },
  themes: {
    primaryColor: "#d97706",
    accentColor: "#b45309",
    borderRadius: "xl",
    darkModeDefault: false,
  },
  receipt: {
    logoUrl: "/assets/brand/ar-logo.svg",
    restaurantName: {
      ar: "مطعم سفرة الأصالة",
      en: "Sofra Gourmet Restaurant",
    },
    address: {
      ar: "",
      en: "",
    },
    phone: "",
    headerText: "أهلاً وسهلاً بكم في سفرة الأصالة | إيصال استلام طلب",
    footerText: "نسعد بخدمتكم دائماً.. يرجى تقييم زيارتكم عبر الرابط الموضح أدناه",
    showCustomerName: true,
    showTableNumber: true,
    showQrCode: true,
    showTaxNumber: false,
    taxNumber: "",
    paperWidth: "80mm",
  },
  localization: {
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
  },
  taxes: {
    enabled: false,
    name: {
      ar: "ضريبة القيمة المضافة (VAT)",
      en: "Value Added Tax (VAT)",
    },
    rate: 14,
    type: "inclusive",
    taxNumber: "",
  },
  serviceFee: {
    enabled: true,
    name: {
      ar: "رسوم الخدمة والضيافة",
      en: "Service & Hospitality Fee",
    },
    type: "fixed",
    value: 5,
    applyToDineInOnly: true,
  },
  rounding: {
    method: "standard_2",
    decimals: 2,
  },
  productLocalization: {
    requireBilingualNames: true,
    fallbackToDefaultLocale: true,
    displaySecondaryLanguage: true,
  },
};
