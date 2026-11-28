import { readSetting, saveSetting } from "@/lib/supabase/catalog";
import { initialSettings } from "@/data/defaults/settings";
import { initialRestaurant } from "@/data/defaults/restaurant";
import type { SystemGeneralSettings } from "@/types";
import { logActivity } from "@/lib/services/activity-log-service";

const SETTINGS_STORAGE_KEY = "sofra_general_settings_v2";

const DEFAULT_PLATFORM_SPLASH = {
  enabled: true,
  durationMs: 800,
  showPlatformName: true,
};

const DEFAULT_WELCOME_MESSAGE = {
  ar: "أهلاً بيك، مستنيين طلبك ❤️",
  en: "Welcome! We're excited to serve you ❤️",
};

/**
 * Gets the current general restaurant settings.
 */
export async function getGeneralSettings(): Promise<SystemGeneralSettings> {
  if (typeof window !== "undefined") {
    const saved = await readSetting<SystemGeneralSettings>("general_config").catch(() => undefined);
    if (saved) return saved;
  }
  if (typeof window === "undefined") {
    return initialSettings.general;
  }

  try {
    const stored = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (stored) {
      const parsed: SystemGeneralSettings = JSON.parse(stored);
      // Clean any legacy SAR references
      if (parsed.currency === "SAR") {
        parsed.currency = "EGP";
      }

      // Ensure platformSplash and welcomeMessage are initialized
      if (!parsed.branding) {
        parsed.branding = { ...initialSettings.general.branding };
      }
      if (!parsed.branding.platformSplash) {
        parsed.branding.platformSplash = { ...DEFAULT_PLATFORM_SPLASH };
      }
      if (!parsed.branding.welcomeMessage) {
        parsed.branding.welcomeMessage = { ...DEFAULT_WELCOME_MESSAGE };
      }

      return parsed;
    }
  } catch {
    // fallback
  }

  return initialSettings.general;
}

/**
 * Validates operating hours to prevent conflicts.
 */
export function validateOperatingHours(
  open: string,
  close: string
): { isValid: boolean; error?: string } {
  if (!open || !close) {
    return { isValid: false, error: "يرجى تحديد وقت الفتح ووقت الإغلاق بدقة." };
  }

  if (open === close) {
    return {
      isValid: false,
      error: "وقت الفتح لا يمكن أن يتطابق مع وقت الإغلاق (يجب تحديد فترة عمل واضحة).",
    };
  }

  return { isValid: true };
}

/**
 * Validates ordering settings.
 */
export function validateOrderingSettings(
  settings: SystemGeneralSettings["orderingSettings"]
): { isValid: boolean; error?: string } {
  if (settings.minOrderValue < 0) {
    return { isValid: false, error: "الحد الأدنى لقيمة الطلب لا يمكن أن يكون سالباً." };
  }

  if (settings.estimatedPrepTimeMinutes <= 0) {
    return { isValid: false, error: "وقت التحضير التقديري يجب أن يكون أكبر من 0." };
  }

  if (
    settings.isAcceptingOrders &&
    !settings.enableDineIn &&
    !settings.enableTakeaway &&
    !settings.enableDelivery
  ) {
    return {
      isValid: false,
      error: "يجب تفعيل قناة طلب واحدة على الأقل (صالة، سفري، أو توصيل) عند فتح استقبال الطلبات.",
    };
  }

  return { isValid: true };
}

/**
 * Updates general restaurant settings and persists to localStorage & in-memory mocks.
 */
export async function updateGeneralSettings(
  updated: Partial<SystemGeneralSettings>
): Promise<SystemGeneralSettings> {
  const current = await getGeneralSettings();

  const newSettings: SystemGeneralSettings = {
    ...current,
    ...updated,
    restaurantName: {
      ar: updated.restaurantName?.ar ?? current.restaurantName.ar,
      en: updated.restaurantName?.en ?? current.restaurantName.en,
    },
    tagline: {
      ar: updated.tagline?.ar ?? current.tagline.ar,
      en: updated.tagline?.en ?? current.tagline.en,
    },
    description: {
      ar: updated.description?.ar ?? current.description.ar,
      en: updated.description?.en ?? current.description.en,
    },
    branding: {
      ...current.branding,
      ...updated.branding,
    },
    operatingHours: {
      ...current.operatingHours,
      ...updated.operatingHours,
    },
    orderingSettings: {
      ...current.orderingSettings,
      ...updated.orderingSettings,
    },
    socialLinks: {
      ...current.socialLinks,
      ...updated.socialLinks,
    },
  };

  await saveSetting("general_config", newSettings);

  // Sync the in-memory settings
  initialSettings.general = newSettings;
  initialRestaurant.name = newSettings.restaurantName;
  if (newSettings.description) {
    initialRestaurant.description = newSettings.description;
  }
  if (newSettings.branding?.logoUrl) {
    initialRestaurant.branding.logoUrl = newSettings.branding.logoUrl;
  }
  if (newSettings.branding?.coverUrl) {
    initialRestaurant.branding.coverUrl = newSettings.branding.coverUrl;
  }
  initialRestaurant.operatingHours.open = newSettings.operatingHours.open;
  initialRestaurant.operatingHours.close = newSettings.operatingHours.close;
  initialRestaurant.operatingHours.isOpen = newSettings.operatingHours.isOpen;
  initialRestaurant.contact.phone = newSettings.phone;
  initialRestaurant.contact.whatsapp = newSettings.whatsapp;
  initialRestaurant.contact.email = newSettings.email;

  // Persist to localStorage
  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(newSettings));
      window.dispatchEvent(
        new CustomEvent("sofra-branding-updated", { detail: newSettings })
      );

      logActivity({
        action: "settings_updated",
        module: "settings",
        details: `تحديث بيانات المطعم العامة (${newSettings.restaurantName.ar}) ومواعيد العمل`,
        newValue: `name: ${newSettings.restaurantName.ar}, open: ${newSettings.operatingHours.open}-${newSettings.operatingHours.close}`,
        userName: "المالك",
        role: "owner",
      });
    } catch {
      // ignore
    }
  }

  return newSettings;
}
