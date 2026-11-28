import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  ALL_THEMES,
  THEME_CLASSIC,
} from "@/design-system/themes";
import { applyThemeToRoot } from "@/lib/services/theme-service";

export interface ThemeStoreState {
  themeId: string;
  mode: "light" | "dark";
  accentHex: string;
  accentId?: string;

  setTheme: (themeId: string) => void;
  setMode: (mode: "light" | "dark") => void;
  setAccent: (hex: string, accentId?: string) => void;
  resetTheme: () => void;
  applyToDOM: () => void;
}

export const useThemeStore = create<ThemeStoreState>()(
  persist(
    (set, get) => ({
      themeId: "warm-classic",
      mode: "light",
      accentHex: "#d97706",
      accentId: "amber-classic",

      setTheme: (themeId) => {
        const theme = ALL_THEMES.find((t) => t.id === themeId) || THEME_CLASSIC;
        const defaultAccent = theme.accents[0];
        set({
          themeId,
          accentHex: defaultAccent?.hex || "#d97706",
          accentId: defaultAccent?.id || "amber-classic",
        });
        get().applyToDOM();
      },

      setMode: (mode) => {
        set({ mode });
        get().applyToDOM();
      },

      setAccent: (hex, accentId) => {
        set({ accentHex: hex, accentId });
        get().applyToDOM();
      },

      resetTheme: () => {
        set({
          themeId: "warm-classic",
          mode: "light",
          accentHex: "#d97706",
          accentId: "amber-classic",
        });
        get().applyToDOM();
      },

      applyToDOM: () => {
        const { themeId, mode, accentHex } = get();
        applyThemeToRoot({ themeId, mode, accentHex });
      },
    }),
    {
      name: "sofra_theme_zustand_v2",
      onRehydrateStorage: () => (state) => {
        if (state) {
          if (state.themeId === "classic") {
            state.themeId = "warm-classic";
          }
        }
      },
    }
  )
);
