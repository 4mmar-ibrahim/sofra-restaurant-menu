export interface SiteConfig {
  name: string;
  shortName: string;
  description: string;
  defaultLocale: "ar" | "en";
  supportedLocales: ("ar" | "en")[];
  defaultCurrency: string;
}

export const siteConfig: SiteConfig = {
  name: "نظام إدارة وطلب المطاعم | Restaurant Ordering System",
  shortName: "سفرة | Sofra",
  description: "منصة ذكية ومتكاملة لإدارة وعرض قوائم الطعام والطلبات المباشرة للمطاعم والكافيهات.",
  defaultLocale: "ar",
  supportedLocales: ["ar", "en"],
  defaultCurrency: "EGP",
};
