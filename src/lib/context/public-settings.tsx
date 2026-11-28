"use client";

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { initialRestaurant } from "@/data/defaults/restaurant";
import { initialSettings } from "@/data/defaults/settings";
import { getGeneralSettings } from "@/lib/services/settings-service";
import { applyThemeToRoot, loadSavedThemeConfig } from "@/lib/services/theme-service";
import { DEFAULT_COMPREHENSIVE_SETTINGS, loadFinancialAndReceiptSettings } from "@/lib/services/financial-settings-service";
import type { SystemGeneralSettings } from "@/types";

const PublicSettings = createContext<SystemGeneralSettings>(initialSettings.general);
const PublicFinancial = createContext(DEFAULT_COMPREHENSIVE_SETTINGS);

export function PublicSettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState(initialSettings.general);
  const [financial, setFinancial] = useState(DEFAULT_COMPREHENSIVE_SETTINGS);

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
    refresh();
    function refreshFinancial() {
      void loadFinancialAndReceiptSettings().then((saved) => { if (active) setFinancial(saved); });
    }
    refreshFinancial();
    window.addEventListener("focus", refreshFinancial);
    void loadSavedThemeConfig().then((theme) => { if (active) applyThemeToRoot(theme); });
    window.addEventListener("sofra-branding-updated", refresh);
    window.addEventListener("focus", refresh);
    return () => {
      active = false;
      window.removeEventListener("sofra-branding-updated", refresh);
      window.removeEventListener("focus", refresh);
      window.removeEventListener("focus", refreshFinancial);
    };
  }, []);

  return (
    <PublicSettings.Provider value={settings}>
      <PublicFinancial.Provider value={financial}>{children}</PublicFinancial.Provider>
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
