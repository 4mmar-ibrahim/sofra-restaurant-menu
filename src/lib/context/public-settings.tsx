"use client";

import { createContext, useContext, useEffect, useMemo, useState, type CSSProperties, type ReactNode } from "react";
import { initialRestaurant } from "@/data/defaults/restaurant";
import { initialSettings } from "@/data/defaults/settings";
import { readStorefrontSettings } from "@/lib/supabase/storefront-settings";
import { isSupabaseConfigured } from "@/lib/supabase/client";
import { getGeneralSettings } from "@/lib/services/settings-service";
import { getThemeCssVariables, loadSavedThemeConfig, type SavedThemeConfig } from "@/lib/services/theme-service";
import { DEFAULT_COMPREHENSIVE_SETTINGS, loadFinancialAndReceiptSettings } from "@/lib/services/financial-settings-service";
import type { SystemGeneralSettings } from "@/types";

const PublicSettings = createContext<SystemGeneralSettings>(initialSettings.general);
type StorefrontMode = SavedThemeConfig["mode"];
const MODE_KEY = "sofra_storefront_mode";
const PublicAppearance = createContext<{ mode: StorefrontMode; toggleMode: () => void } | null>(null);
const PublicFinancial = createContext(DEFAULT_COMPREHENSIVE_SETTINGS);

export function PublicSettingsProvider({ children, initial }: {
  children: ReactNode;
  initial: { general: SystemGeneralSettings; theme: SavedThemeConfig; financial: typeof DEFAULT_COMPREHENSIVE_SETTINGS };
}) {
  const [settings, setSettings] = useState(initial.general);
  const [theme, setTheme] = useState(initial.theme);
  const [financial, setFinancial] = useState(initial.financial);
  const [preferredMode, setPreferredMode] = useState<StorefrontMode>();
  const mode = preferredMode ?? theme.mode;
  const themeStyles = useMemo(() => getThemeCssVariables(theme, mode) as CSSProperties, [theme, mode]);

  useEffect(() => {
    function restoreMode() {
      try {
        const stored = localStorage.getItem(MODE_KEY);
        setPreferredMode(stored === "light" || stored === "dark" ? stored : undefined);
      } catch {
        // Keep the current appearance when storage is unavailable.
      }
    }
    const timer = window.setTimeout(restoreMode, 0);
    function onStorage(event: StorageEvent) {
      if (event.key === MODE_KEY || event.key === null) restoreMode();
    }
    window.addEventListener("storage", onStorage);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  function toggleMode() {
    const next = mode === "dark" ? "light" : "dark";
    setPreferredMode(next);
    try { localStorage.setItem(MODE_KEY, next); } catch { /* Keep the choice for this page. */ }
  }

  useEffect(() => {
    let active = true;
    let version = 0;
    async function refresh() {
      const request = ++version;
      try {
        const saved = isSupabaseConfigured()
          ? await readStorefrontSettings()
          : await Promise.all([getGeneralSettings(), loadSavedThemeConfig(), loadFinancialAndReceiptSettings()])
              .then(([general, theme, financial]) => ({ general, theme, financial }));
        if (!active || request !== version || !saved) return;
        setSettings(saved.general);
        setTheme(saved.theme);
        setFinancial(saved.financial);
      } catch {
        // Keep the last successfully loaded settings.
      }
    }
    function onStorage(event: StorageEvent) {
      if (event.key === null || event.key === "sofra_general_settings_v2"
        || event.key === "sofra_restaurant_active_theme_v2"
        || event.key === "sofra_receipt_financial_settings_v2") void refresh();
    }
    function refreshWhenVisible() {
      if (document.visibilityState === "visible") void refresh();
    }
    if (!isSupabaseConfigured()) void refresh();
    const timer = window.setInterval(refreshWhenVisible, 30_000);
    window.addEventListener("focus", refresh);
    window.addEventListener("storage", onStorage);
    window.addEventListener("sofra-branding-updated", refresh);
    window.addEventListener("sofra-financial-settings-updated", refreshFinancial);
    document.addEventListener("visibilitychange", refreshWhenVisible);
    function refreshFinancial(event: Event) {
      const saved = (event as CustomEvent<typeof DEFAULT_COMPREHENSIVE_SETTINGS>).detail;
      if (saved) setFinancial(saved);
    }
    return () => {
      active = false;
      window.clearInterval(timer);
      window.removeEventListener("focus", refresh);
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("sofra-branding-updated", refresh);
      window.removeEventListener("sofra-financial-settings-updated", refreshFinancial);
      document.removeEventListener("visibilitychange", refreshWhenVisible);
    };
  }, []);

  return (
    <PublicSettings.Provider value={settings}>
      <PublicFinancial.Provider value={financial}>
        <PublicAppearance.Provider value={{ mode, toggleMode }}>
          <div
            style={themeStyles}
            data-storefront-theme={theme.themeId}
            className={`customer-scope flex min-h-dvh flex-col bg-background text-text-primary antialiased ${mode === "dark" ? "dark" : ""}`}
          >
            {children}
          </div>
        </PublicAppearance.Provider>
      </PublicFinancial.Provider>
    </PublicSettings.Provider>
  );
}

export function usePublicAppearance() {
  return useContext(PublicAppearance);
}

export function usePublicFinancial() {
  return useContext(PublicFinancial);
}

export function usePublicSettings() {
  return useContext(PublicSettings);
}

export function usePublicRestaurant() {
  const settings = usePublicSettings();
  return useMemo(() => ({
    ...initialRestaurant,
    name: settings.restaurantName,
    description: settings.description ?? initialRestaurant.description,
    branding: { ...initialRestaurant.branding, ...settings.branding },
    operatingHours: {
      ...initialRestaurant.operatingHours,
      ...settings.operatingHours,
      isOpen: settings.operatingHours.isOpen && !settings.operatingHours.isTemporarilyClosed,
    },
    contact: {
      phone: settings.phone,
      whatsapp: settings.whatsapp,
      email: settings.email,
      address: settings.address,
      addressEn: settings.addressEn,
      googleMapsUrl: settings.googleMapsUrl,
      branches: settings.branches,
      phones: settings.phones,
      socialLinks: settings.socialLinks,
    },
  }), [settings]);
}
