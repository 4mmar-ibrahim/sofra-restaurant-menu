"use client";

import React, { useState, useEffect } from "react";
import { UtensilsCrossed, Sparkles } from "lucide-react";
import { getGeneralSettings } from "@/lib/services/settings-service";
import type { PlatformSplashSettings } from "@/types/restaurant";

interface PlatformSplashScreenProps {
  forcePreview?: boolean;
  onPreviewClose?: () => void;
}

const STORAGE_KEY = "sofra_platform_splash_shown";

export function PlatformSplashScreen({
  forcePreview = false,
  onPreviewClose,
}: PlatformSplashScreenProps) {
  const [visible, setVisible] = useState(false);
  const [fadingOut, setFadingOut] = useState(false);
  const [splashConfig, setSplashConfig] = useState<PlatformSplashSettings>({
    enabled: true,
    durationMs: 800,
    showPlatformName: true,
  });

  useEffect(() => {
    let timerFade: ReturnType<typeof setTimeout> | undefined;
    let timerEnd: ReturnType<typeof setTimeout> | undefined;

    const initSplash = async () => {
      try {
        const settings = await getGeneralSettings();
        const cfg = settings.branding?.platformSplash || {
          enabled: true,
          durationMs: 800,
          showPlatformName: true,
        };
        setSplashConfig(cfg);

        // If forced preview mode (e.g. from Admin Settings Studio)
        if (forcePreview) {
          setVisible(true);
          const duration = Math.max(300, Math.min(2000, cfg.durationMs || 800));
          const fadeStart = Math.max(150, duration - 250);

          timerFade = setTimeout(() => {
            setFadingOut(true);
          }, fadeStart);

          timerEnd = setTimeout(() => {
            setVisible(false);
            setFadingOut(false);
            onPreviewClose?.();
          }, duration);
          return;
        }

        // Normal visitor entrance flow:
        // Check if splash is enabled and has NOT been shown in this browser session
        if (!cfg.enabled) {
          return;
        }

        if (typeof window !== "undefined") {
          const alreadyShown = sessionStorage.getItem(STORAGE_KEY);
          if (alreadyShown) {
            return;
          }

          // Mark as shown immediately for this session
          sessionStorage.setItem(STORAGE_KEY, "true");
          setVisible(true);

          const duration = Math.max(300, Math.min(2000, cfg.durationMs || 800));
          const fadeStart = Math.max(150, duration - 250);

          timerFade = setTimeout(() => {
            setFadingOut(true);
          }, fadeStart);

          timerEnd = setTimeout(() => {
            setVisible(false);
            setFadingOut(false);
          }, duration);
        }
      } catch {
        // Fallback: don't block user
        setVisible(false);
      }
    };

    initSplash();

    // Listen for custom trigger event (e.g. from admin preview)
    const handleTrigger = (e: Event) => {
      const customEvent = e as CustomEvent<PlatformSplashSettings | undefined>;
      const cfg = customEvent.detail || splashConfig;
      setSplashConfig(cfg);
      setVisible(true);
      setFadingOut(false);

      const duration = Math.max(300, Math.min(2000, cfg.durationMs || 800));
      const fadeStart = Math.max(150, duration - 250);

      clearTimeout(timerFade);
      clearTimeout(timerEnd);

      timerFade = setTimeout(() => {
        setFadingOut(true);
      }, fadeStart);

      timerEnd = setTimeout(() => {
        setVisible(false);
        setFadingOut(false);
      }, duration);
    };

    window.addEventListener("sofra-preview-splash", handleTrigger);

    return () => {
      if (timerFade) clearTimeout(timerFade);
      if (timerEnd) clearTimeout(timerEnd);
      window.removeEventListener("sofra-preview-splash", handleTrigger);
    };
  }, [forcePreview, onPreviewClose]);

  if (!visible) return null;

  return (
    <div
      aria-hidden="true"
      className={`fixed inset-0 z-[99999] flex flex-col items-center justify-center select-none pointer-events-none transition-all duration-300 ease-out bg-[#F7F0E5] dark:bg-[#181411] ${
        fadingOut ? "opacity-0 scale-95" : "opacity-100 scale-100"
      }`}
    >
      {/* Decorative ambient background radial glow */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-[#D97706]/15 rounded-full blur-3xl animate-pulse" />
      </div>

      <div className="relative flex flex-col items-center text-center p-6 space-y-4 max-w-sm">
        {/* Platform Logo Badge */}
        <div className="relative group">
          <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-3xl bg-gradient-to-tr from-[#D97706] to-[#F59E0B] p-[2px] shadow-xl shadow-[#D97706]/20">
            <div className="w-full h-full rounded-[22px] bg-[#FFFFFF] dark:bg-[#201A15] flex items-center justify-center relative overflow-hidden">
              {/* Subtle inner reflection */}
              <div className="absolute inset-0 bg-gradient-to-b from-white/20 to-transparent" />

              <div className="relative flex flex-col items-center justify-center text-[#D97706]">
                <UtensilsCrossed className="w-9 h-9 sm:w-11 sm:h-11 stroke-[2.2] animate-bounce" />
              </div>
            </div>
          </div>

          {/* Golden Sparkle Indicator */}
          <div className="absolute -top-1.5 -right-1.5 w-6 h-6 rounded-full bg-[#D97706] text-white flex items-center justify-center shadow-md animate-spin-slow">
            <Sparkles className="w-3.5 h-3.5" />
          </div>
        </div>

        {/* Platform Name and Subtitle (Warm Premium Minimal) */}
        {splashConfig.showPlatformName && (
          <div className="space-y-1 animate-fade-in">
            <div className="flex items-center justify-center gap-2">
              <span className="text-xl sm:text-2xl font-black text-[#29231E] dark:text-[#F3EDE2] tracking-tight font-serif">
                سُفْرَة
              </span>
              <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-[#D97706]/15 text-[#D97706] border border-[#D97706]/30 uppercase tracking-widest font-mono">
                SOFRA
              </span>
            </div>
            <p className="text-[11px] sm:text-xs text-[#76695E] dark:text-[#A89C90] font-medium tracking-wide">
              منصة المنيو الرقمي الذكي
            </p>
          </div>
        )}

        {/* Minimal Progress Line Indicator */}
        <div className="w-24 h-1 rounded-full bg-[#E8DED0] dark:bg-[#2F261F] overflow-hidden mt-2">
          <div className="h-full bg-gradient-to-r from-[#D97706] to-[#F59E0B] rounded-full animate-progress" />
        </div>
      </div>
    </div>
  );
}
