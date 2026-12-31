"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  X,
  AlertTriangle,
  Loader2,
  CheckCircle2,
  Info,
  AlertCircle,
} from "lucide-react";

/* =========================================================================
   1. BRAND ASSETS: DYNAMIC RESTAURANT IDENTITY LOGO
   ========================================================================= */

interface ARBrandLogoProps {
  variant?: "full" | "icon";
  className?: string;
  isDark?: boolean;
  name?: string;
  tagline?: string;
  logoUrl?: string;
}

export function ARBrandLogo({
  variant = "full",
  className = "",
  isDark = false,
  name,
  tagline,
  logoUrl,
}: ARBrandLogoProps) {
  const displayName = name?.trim() || "إدارة المطعم";
  const displayTagline = tagline?.trim() || "لوحة التحكم والمنيو";

  const logoMark = logoUrl ? (
    <span className="relative flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-[#f5b301]/60 bg-black/50 shadow-[0_0_18px_rgba(245,179,1,0.22)]">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={logoUrl} alt={displayName} className="size-full object-cover" />
    </span>
  ) : (
    <span className="flex size-10 shrink-0 items-center justify-center rounded-full border border-[#f5b301]/45 bg-gradient-to-br from-[#23201b] to-[#101116] shadow-[0_0_18px_rgba(245,179,1,0.18)]">
      <svg
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="size-6"
        aria-hidden="true"
      >
        <path
          d="M16 14 L16 34 M12.5 14 L19.5 14 M12.5 21 L19.5 21"
          stroke="#f5b301"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M30 14 C33.5 14 35 17.5 35 22 L35 34 M30 14 L30 34"
          stroke="#f5b301"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="24" cy="11" r="2.5" fill="#dc2626" />
      </svg>
    </span>
  );

  if (variant === "icon") {
    return (
      <span className={`inline-flex shrink-0 ${className}`} aria-label={displayName}>
        {logoUrl ? (
          <span className="relative flex size-full min-h-9 min-w-9 items-center justify-center overflow-hidden rounded-full border-2 border-[#f5b301]/60 bg-black/50 shadow-[0_0_16px_rgba(245,179,1,0.2)]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={logoUrl} alt={displayName} className="size-full object-cover" />
          </span>
        ) : (
          logoMark
        )}
      </span>
    );
  }

  return (
    <div className={`inline-flex items-center gap-3 select-none min-w-0 ${className}`}>
      {logoMark}
      <div className="flex flex-col text-right min-w-0">
        <span
          className={`font-black text-sm tracking-wide leading-tight truncate ${
            isDark ? "text-white" : "text-text-primary"
          }`}
        >
          {displayName}
        </span>
        <span className="text-[10px] font-bold tracking-wide text-[#f5b301] truncate mt-0.5">
          {displayTagline}
        </span>
      </div>
    </div>
  );
}

/* =========================================================================
   2. BUTTONS
   ========================================================================= */

export type ButtonVariant = "primary" | "secondary" | "outline" | "ghost" | "danger" | "turquoise";
export type ButtonSize = "xs" | "sm" | "md" | "lg";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export function Button({
  children,
  variant = "primary",
  size = "md",
  isLoading = false,
  leftIcon,
  rightIcon,
  disabled,
  className = "",
  ...props
}: ButtonProps) {
  const baseStyles =
    "inline-flex items-center justify-center font-bold transition-all rounded-xl cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed select-none active:scale-[0.98]";

  const sizeStyles: Record<ButtonSize, string> = {
    xs: "text-[11px] px-2.5 py-1 gap-1.5 h-7",
    sm: "text-xs px-3.5 py-1.5 gap-2 h-8.5",
    md: "text-xs px-4 py-2 gap-2 h-10",
    lg: "text-sm px-6 py-2.5 gap-2.5 h-11",
  };

  const variantStyles: Record<ButtonVariant, string> = {
    primary:
      "bg-gradient-to-l from-[#f5b301] via-[#ffca2c] to-[#e09f00] hover:brightness-105 text-[#101116] font-black shadow-[0_6px_18px_-6px_rgba(245,179,1,0.5)] border border-[#f5b301]/50",
    turquoise:
      "bg-gradient-to-l from-[#dc2626] to-[#b91c1c] hover:brightness-110 text-white shadow-xs hover:shadow-md border border-[#dc2626]/40",
    secondary:
      "bg-surface-secondary text-text-primary hover:bg-surface-hover border border-border",
    outline:
      "bg-transparent border border-border-strong text-text-primary hover:bg-surface-secondary",
    ghost:
      "bg-transparent text-text-secondary hover:bg-surface-secondary hover:text-text-primary",
    danger:
      "bg-red-600 hover:bg-red-700 text-white shadow-xs hover:shadow-md border border-red-500/30",
  };

  return (
    <button
      disabled={disabled || isLoading}
      className={`${baseStyles} ${sizeStyles[size]} ${variantStyles[variant]} ${className}`}
      {...props}
    >
      {isLoading ? (
        <Loader2 className="w-4 h-4 animate-spin shrink-0" />
      ) : (
        leftIcon && <span className="shrink-0">{leftIcon}</span>
      )}
      <span>{children}</span>
      {!isLoading && rightIcon && <span className="shrink-0">{rightIcon}</span>}
    </button>
  );
}

/* =========================================================================
   3. BADGES & STATUS PILLS
   ========================================================================= */

export type StatusPillVariant =
  | "published"
  | "draft"
  | "review"
  | "archived"
  | "primary"
  | "turquoise"
  | "orange"
  | "danger"
  | "neutral";

export interface StatusPillProps {
  label: string;
  variant?: StatusPillVariant;
  size?: "sm" | "md";
  showDot?: boolean;
  className?: string;
}

export function StatusPill({
  label,
  variant = "neutral",
  size = "md",
  showDot = true,
  className = "",
}: StatusPillProps) {
  const variantMap: Record<
    StatusPillVariant,
    { bg: string; text: string; border: string; dot: string }
  > = {
    published: {
      bg: "bg-emerald-50 dark:bg-emerald-950/40",
      text: "text-emerald-700 dark:text-emerald-300",
      border: "border-emerald-200 dark:border-emerald-800/60",
      dot: "bg-emerald-500",
    },
    draft: {
      bg: "bg-amber-50 dark:bg-amber-950/40",
      text: "text-amber-700 dark:text-amber-300",
      border: "border-amber-200 dark:border-amber-800/60",
      dot: "bg-amber-500",
    },
    review: {
      bg: "bg-cyan-50 dark:bg-cyan-950/40",
      text: "text-cyan-700 dark:text-cyan-300",
      border: "border-cyan-200 dark:border-cyan-800/60",
      dot: "bg-cyan-500",
    },
    archived: {
      bg: "bg-slate-100 dark:bg-slate-800/60",
      text: "text-slate-600 dark:text-slate-400",
      border: "border-slate-200 dark:border-slate-700",
      dot: "bg-slate-400",
    },
    primary: {
      bg: "bg-primary-subtle",
      text: "text-text-primary",
      border: "border-primary/35",
      dot: "bg-primary",
    },
    turquoise: {
      bg: "bg-accent-subtle",
      text: "text-accent",
      border: "border-accent/30",
      dot: "bg-accent",
    },
    orange: {
      bg: "bg-[#f5b301]/15",
      text: "text-[#9a6300] dark:text-[#ffd45c]",
      border: "border-[#f5b301]/35",
      dot: "bg-[#f5b301]",
    },
    danger: {
      bg: "bg-red-50 dark:bg-red-950/40",
      text: "text-red-700 dark:text-red-300",
      border: "border-red-200 dark:border-red-800/60",
      dot: "bg-red-500",
    },
    neutral: {
      bg: "bg-slate-100 dark:bg-slate-800",
      text: "text-slate-700 dark:text-slate-300",
      border: "border-slate-200 dark:border-slate-700",
      dot: "bg-slate-400",
    },
  };

  const style = variantMap[variant] || variantMap.neutral;
  const sizeClasses = size === "sm" ? "px-2 py-0.5 text-[10px]" : "px-2.5 py-1 text-xs";

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-bold rounded-full border ${style.bg} ${style.text} ${style.border} ${sizeClasses} ${className}`}
    >
      {showDot && <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${style.dot}`} />}
      <span className="leading-none">{label}</span>
    </span>
  );
}

/* =========================================================================
   4. MODALS & DIALOGS
   ========================================================================= */

export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  size?: "sm" | "md" | "lg" | "xl";
}

export function Modal({
  isOpen,
  onClose,
  title,
  description,
  children,
  footer,
  size = "md",
}: ModalProps) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) onClose();
    };
    if (isOpen) {
      document.body.style.overflow = "hidden";
      window.addEventListener("keydown", handleKeyDown);
    }
    return () => {
      document.body.style.overflow = "unset";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const sizeClasses = {
    sm: "max-w-md",
    md: "max-w-lg",
    lg: "max-w-2xl",
    xl: "max-w-4xl",
  }[size];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs transition-opacity animate-in fade-in"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        role="dialog"
        aria-modal="true"
        className={`relative w-full ${sizeClasses} bg-surface rounded-2xl shadow-2xl border border-border overflow-hidden flex flex-col max-h-[90vh] z-10 animate-in zoom-in-95 duration-200`}
      >
        <div className="flex items-center justify-between p-5 sm:p-6 border-b border-border">
          <div>
            <h3 className="text-base sm:text-lg font-black text-text-primary">
              {title}
            </h3>
            {description && (
              <p className="text-xs text-text-muted mt-1">{description}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-text-muted hover:text-text-primary hover:bg-surface-secondary transition-colors cursor-pointer"
            aria-label="إغلاق"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 sm:p-6 overflow-y-auto flex-1">{children}</div>

        {footer && (
          <div className="p-4 sm:p-5 border-t border-border bg-surface-secondary/60 flex items-center justify-end gap-3">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}

/* =========================================================================
   5. ACTION DRAWERS (SLIDE-OVER PANEL)
   ========================================================================= */

export interface ActionDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  width?: "md" | "lg" | "xl";
}

export function ActionDrawer({
  isOpen,
  onClose,
  title,
  description,
  children,
  footer,
  width = "lg",
}: ActionDrawerProps) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) onClose();
    };
    if (isOpen) {
      document.body.style.overflow = "hidden";
      window.addEventListener("keydown", handleKeyDown);
    }
    return () => {
      document.body.style.overflow = "unset";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const widthClasses = {
    md: "max-w-md",
    lg: "max-w-lg",
    xl: "max-w-2xl",
  }[width];

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      <div
        className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs transition-opacity animate-in fade-in"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div
          role="dialog"
          aria-modal="true"
          className={`w-screen ${widthClasses} bg-surface shadow-2xl border-l border-border flex flex-col z-10 animate-in slide-in-from-right duration-300`}
        >
          <div className="p-5 sm:p-6 border-b border-border flex items-center justify-between">
            <div>
              <h3 className="text-base sm:text-lg font-black text-text-primary">
                {title}
              </h3>
              {description && (
                <p className="text-xs text-text-muted mt-1">{description}</p>
              )}
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-xl text-text-muted hover:text-text-primary hover:bg-surface-secondary transition-colors cursor-pointer"
              aria-label="إغلاق اللوحة"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-5 sm:p-6 overflow-y-auto flex-1">{children}</div>

          {footer && (
            <div className="p-4 sm:p-5 border-t border-border bg-surface-secondary/60 flex items-center justify-end gap-3">
              {footer}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* =========================================================================
   6. TABS
   ========================================================================= */

export interface TabItem {
  id: string;
  label: string;
  badge?: string | number;
  icon?: React.ReactNode;
}

export interface TabsProps {
  tabs: TabItem[];
  activeTab: string;
  onChange: (tabId: string) => void;
  className?: string;
}

export function Tabs({ tabs, activeTab, onChange, className = "" }: TabsProps) {
  return (
    <div
      className={`flex items-center gap-1.5 p-1 bg-surface-secondary rounded-xl border border-border overflow-x-auto ${className}`}
    >
      {tabs.map((tab) => {
        const isActive = tab.id === activeTab;
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onChange(tab.id)}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
              isActive
                ? "bg-primary text-primary-foreground shadow-xs"
                : "text-text-secondary hover:text-text-primary hover:bg-surface-hover/60"
            }`}
          >
            {tab.icon && <span className="shrink-0">{tab.icon}</span>}
            <span>{tab.label}</span>
            {tab.badge !== undefined && (
              <span
                className={`px-1.5 py-0.2 rounded-full text-[10px] font-extrabold ${
                  isActive
                    ? "bg-black/15 text-[#101116]"
                    : "bg-surface text-text-secondary"
                }`}
              >
                {tab.badge}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

/* =========================================================================
   7. CARDS
   ========================================================================= */

export function Card({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`bg-surface border border-border rounded-2xl shadow-xs overflow-hidden transition-all ${className}`}
    >
      {children}
    </div>
  );
}

export function CardHeader({
  title,
  subtitle,
  action,
  className = "",
}: {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`p-5 sm:p-6 border-b border-border flex items-center justify-between gap-4 ${className}`}
    >
      <div>
        <h4 className="text-sm sm:text-base font-black text-text-primary leading-tight">
          {title}
        </h4>
        {subtitle && (
          <p className="text-xs text-text-muted mt-1">{subtitle}</p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

export function CardContent({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <div className={`p-5 sm:p-6 ${className}`}>{children}</div>;
}

/* =========================================================================
   8. CONFIRMATION / DESTRUCTIVE DIALOG
   ========================================================================= */

export interface ConfirmDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  isDestructive?: boolean;
  isLoading?: boolean;
}

export function ConfirmDialog({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmLabel = "تأكيد الإجراء",
  cancelLabel = "إلغاء",
  isDestructive = false,
  isLoading = false,
}: ConfirmDialogProps) {
  if (!isOpen) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      size="sm"
      footer={
        <>
          <Button variant="secondary" size="sm" onClick={onClose} disabled={isLoading}>
            {cancelLabel}
          </Button>
          <Button
            variant={isDestructive ? "danger" : "primary"}
            size="sm"
            onClick={onConfirm}
            isLoading={isLoading}
          >
            {confirmLabel}
          </Button>
        </>
      }
    >
      <div className="flex items-start gap-3 py-2">
        <div
          className={`p-2.5 rounded-xl shrink-0 ${
            isDestructive
              ? "bg-red-50 text-red-600 dark:bg-red-950/50 dark:text-red-400"
              : "bg-amber-50 text-amber-600 dark:bg-amber-950/50 dark:text-amber-400"
          }`}
        >
          <AlertTriangle className="w-5 h-5" />
        </div>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          {message}
        </p>
      </div>
    </Modal>
  );
}

/* =========================================================================
   9. EMPTY STATES
   ========================================================================= */

export interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
  className?: string;
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  className = "",
}: EmptyStateProps) {
  return (
    <div
      className={`text-center py-12 px-4 flex flex-col items-center justify-center border-2 border-dashed border-border-strong rounded-2xl ${className}`}
    >
      <div className="w-14 h-14 rounded-2xl bg-primary-subtle text-primary flex items-center justify-center mb-4 border border-primary/20">
        {icon || <Info className="w-7 h-7" />}
      </div>
      <h4 className="text-base font-black text-text-primary mb-1.5">{title}</h4>
      <p className="text-xs text-text-muted max-w-sm mb-5 leading-relaxed">
        {description}
      </p>
      {action && <div>{action}</div>}
    </div>
  );
}

/* =========================================================================
   10. SKELETON LOADERS
   ========================================================================= */

export function Skeleton({ className = "" }: { className?: string }) {
  return (
    <div
      className={`animate-pulse bg-surface-secondary rounded-xl ${className}`}
    />
  );
}
