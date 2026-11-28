import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface LocalizationStoreState {
  locale: "ar" | "en";
  direction: "rtl" | "ltr";
  arabicNumbers: boolean;
  currency: string;

  setLocale: (locale: "ar" | "en") => void;
  toggleLocale: () => void;
  setArabicNumbers: (enabled: boolean) => void;
  applyToDOM: () => void;
}

export const useLocalizationStore = create<LocalizationStoreState>()(
  persist(
    (set, get) => ({
      locale: "ar",
      direction: "rtl",
      arabicNumbers: false,
      currency: "ج.م",

      setLocale: (locale) => {
        const direction = locale === "ar" ? "rtl" : "ltr";
        const currency = locale === "ar" ? "ج.م" : "EGP";
        set({ locale, direction, currency });
        get().applyToDOM();
      },

      toggleLocale: () => {
        const nextLocale = get().locale === "ar" ? "en" : "ar";
        get().setLocale(nextLocale);
      },

      setArabicNumbers: (enabled) => {
        set({ arabicNumbers: enabled });
      },

      applyToDOM: () => {
        if (typeof document !== "undefined") {
          const { locale, direction } = get();
          document.documentElement.lang = locale;
          document.documentElement.dir = direction;
          document.body.dir = direction;
          window.dispatchEvent(
            new CustomEvent("sofra-locale-changed", { detail: { locale, direction } })
          );
        }
      },
    }),
    {
      name: "sofra_locale_zustand_v1",
      onRehydrateStorage: () => (state) => {
        if (state) {
          if (state.currency === "SAR" || state.currency?.includes("ر.س")) {
            state.currency = state.locale === "en" ? "EGP" : "ج.م";
          }
        }
      },
    }
  )
);
