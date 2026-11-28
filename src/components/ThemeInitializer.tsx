"use client";

import { useEffect } from "react";
import { useThemeStore } from "@/lib/stores/theme-store";
import { useLocalizationStore } from "@/lib/stores/localization-store";
import { useOrderStore } from "@/lib/stores/order-store";

export function ThemeInitializer() {
  useEffect(() => {
    // Apply saved theme configuration immediately on client mount
    useThemeStore.getState().applyToDOM();
    // Apply saved localization settings
    useLocalizationStore.getState().applyToDOM();
    // Sync order store mocks
    useOrderStore.getState().syncWithMocks();
  }, []);

  return null;
}
