import type { Restaurant } from "@/types";

export const initialRestaurant: Restaurant = {
  id: "rest-001",
  slug: "sofra-gourmet",
  name: {
    ar: "مطعم سفرة الأصالة",
    en: "Sofra Gourmet Restaurant",
  },
  description: {
    ar: "تجربة طهي فاخرة تجمع بين الأطباق والمشاوي المصرية الأصيلة، بمكونات بلدية طازجة وسمن فلاحي ومذاق استثنائي.",
    en: "An authentic Egyptian culinary fine-dining experience featuring prime grills, traditional clay tagines, and warm hospitality.",
  },
  story: {
    ar: "بدأت رحلتنا من شغف تقديم النكهة المصرية الأصيلة بطواجنها الفخارية الشهيرة والمشاوي البلدية على الفحم، والخلطات السرية المتوارثة، لنقدم لكم تجربة طعام لا تُنسى في أجواء عائلية راقية.",
    en: "Our journey began with a passion for preserving authentic Egyptian heritage and timeless recipes, prepared fresh daily with the finest local ingredients.",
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
  currency: "EGP",
  defaultLocale: "ar",
  operatingHours: {
    open: "12:00",
    close: "01:30",
    isOpen: true,
    message: {
      ar: "المطعم مفتوح الآن ويستقبل طلباتكم المباشرة",
      en: "The restaurant is open and accepting live orders",
    },
  },
  allowsScheduledOrders: true,
  contact: {
    phone: "",
    whatsapp: "",
    email: "",
    address: "",
    googleMapsUrl: "",
    socialLinks: {
      instagram: "",
      twitter: "",
      tiktok: "",
      facebook: "",
    },
  },
  isActive: true,
  createdAt: "2026-01-01T00:00:00Z",
  updatedAt: "2026-01-15T12:00:00Z",
};
