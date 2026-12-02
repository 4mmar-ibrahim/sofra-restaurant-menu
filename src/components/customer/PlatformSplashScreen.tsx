"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { UtensilsCrossed } from "lucide-react";
import { usePublicSettings } from "@/lib/context/public-settings";
import type { PlatformSplashSettings, RestaurantBranding } from "@/types/restaurant";

interface PlatformSplashScreenProps {
  forcePreview?: boolean;
  onPreviewClose?: () => void;
  previewBranding?: RestaurantBranding;
  previewName?: string;
}

const STORAGE_KEY = "sofra_platform_splash_shown";
const DEFAULT_SPLASH: PlatformSplashSettings = { enabled: true, durationMs: 800, showPlatformName: true };

export function PlatformSplashScreen({ forcePreview = false, onPreviewClose, previewBranding, previewName }: PlatformSplashScreenProps) {
  const settings = usePublicSettings();
  const branding = previewBranding ?? settings.branding;
  const name = previewName ?? settings.restaurantName.ar;
  const config = branding?.platformSplash ?? DEFAULT_SPLASH;
  const [visibleConfig, setVisibleConfig] = useState<PlatformSplashSettings>();
  const [fading, setFading] = useState(false);

  useEffect(() => {
    let fadeTimer: ReturnType<typeof setTimeout> | undefined;
    let endTimer: ReturnType<typeof setTimeout> | undefined;
    const show = (value: PlatformSplashSettings) => {
      clearTimeout(fadeTimer);
      clearTimeout(endTimer);
      const duration = Math.max(300, Math.min(2000, value.durationMs || 800));
      setVisibleConfig(value);
      setFading(false);
      fadeTimer = setTimeout(() => setFading(true), Math.max(100, duration - 200));
      endTimer = setTimeout(() => {
        setVisibleConfig(undefined);
        onPreviewClose?.();
      }, duration);
    };

    const initialTimer = setTimeout(() => {
      if (forcePreview) {
        show(config);
      } else if (config.enabled) {
        try {
          if (sessionStorage.getItem(STORAGE_KEY)) return;
          sessionStorage.setItem(STORAGE_KEY, "true");
        } catch {
          return;
        }
        show(config);
      }
    }, 0);

    const preview = (event: Event) => show((event as CustomEvent<PlatformSplashSettings>).detail ?? config);
    window.addEventListener("sofra-preview-splash", preview);
    return () => {
      clearTimeout(initialTimer);
      clearTimeout(fadeTimer);
      clearTimeout(endTimer);
      window.removeEventListener("sofra-preview-splash", preview);
    };
  }, [config, forcePreview, onPreviewClose]);

  if (!visibleConfig) return null;
  return (
    <div aria-hidden="true" className={`pointer-events-none fixed inset-0 z-[99999] grid place-items-center bg-background text-text-primary transition-opacity duration-200 motion-reduce:transition-none ${fading ? "opacity-0" : "opacity-100"}`}>
      <div className="flex max-w-sm flex-col items-center gap-4 p-6 text-center">
        <div className="relative grid size-24 place-items-center overflow-hidden rounded-3xl border border-border bg-surface text-primary shadow-sm">
          {branding?.logoUrl
            ? <Image src={branding.logoUrl} alt="" fill sizes="96px" unoptimized loading="eager" className="object-contain p-2" />
            : <UtensilsCrossed className="size-10" />}
        </div>
        {visibleConfig.showPlatformName && <span className="text-2xl font-black">{name}</span>}
      </div>
    </div>
  );
}
