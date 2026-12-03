import { readSetting, saveSetting } from "@/lib/supabase/catalog";
import {
  ALL_THEMES,
  THEME_CLASSIC,
  RestaurantTheme,
  generateThemeCssVariables,
} from "@/design-system/themes";
import { logActivity } from "@/lib/services/activity-log-service";

export interface SavedThemeConfig {
  themeId: string;
  mode: "light" | "dark";
  accentHex?: string;
  accentId?: string;
  updatedAt?: string;
}

const THEME_STORAGE_KEY = "sofra_restaurant_active_theme_v2";

export const DEFAULT_THEME_CONFIG: SavedThemeConfig = {
  themeId: "charcoal-grill",
  mode: "dark",
  accentId: "ember-orange",
  accentHex: "#ff841f",
};

/**
 * Retrieves the saved theme configuration from localStorage or default.
 */
export function getSavedThemeConfig(): SavedThemeConfig {
  if (typeof window === "undefined") {
    return DEFAULT_THEME_CONFIG;
  }

  try {
    const raw = localStorage.getItem(THEME_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed.themeId === "string") {
        if (parsed.themeId === "classic") {
          parsed.themeId = "warm-classic";
        }
        return parsed;
      }
    }
  } catch {
    // Ignore storage parse error
  }

  return DEFAULT_THEME_CONFIG;
}

export async function loadSavedThemeConfig() {
  return await readSetting<SavedThemeConfig>("theme_config").catch(() => undefined) ?? getSavedThemeConfig();
}

/**
 * Applies the given theme configuration to the global :root DOM element.
 */
export function getThemeCssVariables(config: SavedThemeConfig, mode = config.mode) {
  const theme: RestaurantTheme =
    ALL_THEMES.find((item) => item.id === config.themeId) || THEME_CLASSIC;
  return generateThemeCssVariables(theme, mode, mode === config.mode ? config.accentHex : theme[mode].primary);
}

export function applyThemeToRoot(config: SavedThemeConfig): void {
  if (typeof window === "undefined") return;

  const vars = getThemeCssVariables(config);
  const root = document.documentElement;

  // Set CSS variables on root
  Object.entries(vars).forEach(([key, value]) => {
    root.style.setProperty(key, value);
  });

  // Toggle dark class
  if (config.mode === "dark") {
    root.classList.add("dark");
  } else {
    root.classList.remove("dark");
  }
}

/**
 * Saves and immediately applies the theme configuration globally.
 */
export async function saveThemeConfig(
  config: SavedThemeConfig
): Promise<{ success: boolean; config: SavedThemeConfig }> {
  const finalized: SavedThemeConfig = {
    ...config,
    updatedAt: new Date().toISOString(),
  };

  await saveSetting("theme_config", finalized);
  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(THEME_STORAGE_KEY, JSON.stringify(finalized));
      if (!location.pathname.startsWith("/admin")) applyThemeToRoot(finalized);

      logActivity({
        action: "settings_updated",
        module: "settings",
        details: `تطبيق ثيم جديد (${finalized.themeId}) بنمط (${finalized.mode}) ولون تمييز (${finalized.accentHex || finalized.accentId})`,
        newValue: `theme: ${finalized.themeId}, mode: ${finalized.mode}, accent: ${finalized.accentHex}`,
        userName: "المالك",
        role: "owner",
      });
    } catch {
      // Storage quota or private mode error
    }
  }

  return { success: true, config: finalized };
}

/**
 * Resets the theme to the default storefront palette.
 */
export async function resetThemeConfig(): Promise<SavedThemeConfig> {
  await saveSetting("theme_config", DEFAULT_THEME_CONFIG);
  if (typeof window !== "undefined") {
    try {
      localStorage.removeItem(THEME_STORAGE_KEY);
      if (!location.pathname.startsWith("/admin")) applyThemeToRoot(DEFAULT_THEME_CONFIG);
    } catch {
      // Ignore
    }
  }
  return DEFAULT_THEME_CONFIG;
}
