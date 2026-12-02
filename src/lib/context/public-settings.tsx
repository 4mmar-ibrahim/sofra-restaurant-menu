"use client";

import { createContext, useContext, useEffect, useMemo, useState, type CSSProperties, type ReactNode } from "react";
import { initialRestaurant } from "@/data/defaults/restaurant";
import { initialSettings } from "@/data/defaults/settings";
import { isSupabaseConfigured } from "@/lib/supabase/client";
import { getGeneralSettings } from "@/lib/services/settings-service";
import { getThemeCssVariables, loadSavedThemeConfig, type SavedThemeConfig } from "@/lib/services/theme-service";
import { DEFAULT_COMPREHENSIVE_SETTINGS, loadFinancialAndReceiptSettings } from "@/lib/services/financial-settings-service";
import type { SystemGeneralSettings } from "@/types";

const PublicSettings = createContext<SystemGeneralSettings>(initialSettings.general);
const PublicFinancial = createContext(DEFAULT_COMPREHENSIVE_SETTINGS);

export function PublicSettingsProvider({ children, initial }: {
  children: ReactNode;
  initial: { general: SystemGeneralSettings; theme: SavedThemeConfig; financial: typeof DEFAULT_COMPREHENSIVE_SETTINGS };
}) {
  const [settings, setSettings] = useState(initial.general);
  const [theme, setTheme] = useState(initial.theme);
  const [financial, setFinancial] = useState(initial.financial);
  const themeStyles = useMemo(() => getThemeCssVariables(theme) as CSSProperties, [theme]);

  useEffect(() => {
    let active = true;
    let version = 0;
    function refresh(event?: Event) {
      const request = ++version;
      const current = (event as CustomEvent<SystemGeneralSettings> | undefined)?.detail;
      if (current?.restaurantName) {
        setSettings(current);
      } else {
        void getGeneralSettings().then((saved) => {
          if (active && version === request) setSettings(saved);
        }).catch(() => {});
      }
    }
    function refreshFinancial() {
      void loadFinancialAndReceiptSettings().then((saved) => { if (active) setFinancial(saved); });
    }
    function refreshTheme() {
      void loadSavedThemeConfig().then((saved) => { if (active) setTheme(saved); });
    }
    refreshFinancial();
    if (!isSupabaseConfigured()) { refresh(); refreshTheme(); }
    window.addEventListener("focus", refreshFinancial);
    window.addEventListener("focus", refreshTheme);
    window.addEventListener("sofra-branding-updated", refresh);
    window.addEventListener("focus", refresh);
    return () => {
      active = false;
      window.removeEventListener("sofra-branding-updated", refresh);
      window.removeEventListener("focus", refresh);
      window.removeEventListener("focus", refreshFinancial);
      window.removeEventListener("focus", refreshTheme);
    };
  }, []);

  return (
    <PublicSettings.Provider value={settings}>
      <PublicFinancial.Provider value={financial}>
        <div
          style={themeStyles}
          className={`customer-scope flex min-h-dvh flex-col bg-background text-text-primary antialiased ${theme.mode === "dark" ? "dark" : ""}`}
        >
          {children}
        </div>
      </PublicFinancial.Provider>
    </PublicSettings.Provider>
  );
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
      phone: settings.phone, whatsapp: settings.whatsapp, email: settings.email,
      address: settings.address, googleMapsUrl: settings.googleMapsUrl, socialLinks: settings.socialLinks,
    },
  }), [settings]);
}
