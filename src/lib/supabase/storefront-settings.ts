import { supabase } from "./client";
import { initialSettings } from "@/data/defaults/settings";
import { DEFAULT_THEME_CONFIG, type SavedThemeConfig } from "@/lib/services/theme-service";
import { DEFAULT_COMPREHENSIVE_SETTINGS } from "@/lib/services/financial-settings-service";
import type { SystemGeneralSettings } from "@/types";

type StorefrontSettings = {
  general: SystemGeneralSettings;
  theme: SavedThemeConfig;
  financial: typeof DEFAULT_COMPREHENSIVE_SETTINGS;
};

export async function getStorefrontSettings(): Promise<StorefrontSettings> {
  return (await readStorefrontSettings()) ?? storefrontDefaults;
}

const storefrontDefaults = {
  general: initialSettings.general,
  theme: DEFAULT_THEME_CONFIG,
  financial: DEFAULT_COMPREHENSIVE_SETTINGS,
};

export async function readStorefrontSettings(): Promise<StorefrontSettings | undefined> {
  if (!supabase) return;

  const { data, error } = await supabase.from("restaurant_settings")
    .select("general_config, theme_config, receipt_config")
    .eq("id", "default")
    .abortSignal(AbortSignal.timeout(4500))
    .maybeSingle();
  if (error) return;

  return {
    general: data?.general_config ?? storefrontDefaults.general,
    theme: data?.theme_config ?? storefrontDefaults.theme,
    financial: data?.receipt_config ?? storefrontDefaults.financial,
  };
}
