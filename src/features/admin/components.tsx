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
   1. BRAND ASSETS: AR MEDIA AGENCY LOGO
   ========================================================================= */

interface ARBrandLogoProps {
  variant?: "full" | "icon";
  className?: string;
  isDark?: boolean;
}

export function ARBrandLogo({ variant = "full", className = "", isDark = false }: ARBrandLogoProps) {
  if (variant === "icon") {
    return (
      <svg
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`shrink-0 ${className}`}
        aria-label="سفرة | Sofra"
      >
        <rect width="48" height="48" rx="12" fill="#d97706" />
        {/* Utensils / Cloche restaurant mark */}
        <path d="M16 16 L16 32 M13 16 L19 16 M13 22 L19 22" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M30 16 C33 16 34 19 34 23 L34 32 M30 16 L30 32" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="24" cy="14" r="2.5" fill="#fde68a" />
      </svg>
    );
  }

  return (
    <div className={`inline-flex items-center gap-3 select-none ${className}`}>
      <svg
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-10 h-10 shrink-0"
        aria-hidden="true"
      >
        <rect width="48" height="48" rx="12" fill="#d97706" />
        <path d="M16 16 L16 32 M13 16 L19 16 M13 22 L19 22" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M30 16 C33 16 34 19 34 23 L34 32 M30 16 L30 32" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="24" cy="14" r="2.5" fill="#fde68a" />
      </svg>
      <div className="flex flex-col text-right">
        <div className="flex items-center gap-1.5 font-black text-base tracking-wide leading-tight">
          <span className={isDark ? "text-white" : "text-[#d97706] dark:text-white"}>سفرة</span>
          <span className="text-[#f59e0b] font-bold text-xs">| Sofra</span>
        </div>
        <span className="text-[10px] font-extrabold tracking-wider text-slate-400 uppercase">
          إدارة المطعم والمنيو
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
      "bg-[#0f305b] hover:bg-[#163e72] text-white shadow-xs hover:shadow-md border border-[#163e72]/40",
    turquoise:
      "bg-[#18b2ca] hover:bg-[#1397ac] text-white shadow-xs hover:shadow-md border border-[#18b2ca]/40",
    secondary:
      "bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700",
    outline:
      "bg-transparent border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/80",
    ghost:
      "bg-transparent text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white",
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
      bg: "bg-[#0f305b]/10 dark:bg-[#0f305b]/30",
      text: "text-[#0f305b] dark:text-[#6cb4ff]",
      border: "border-[#0f305b]/20 dark:border-[#0f305b]/40",
      dot: "bg-[#0f305b] dark:bg-[#6cb4ff]",
    },
    turquoise: {
      bg: "bg-[#18b2ca]/10 dark:bg-[#18b2ca]/20",
      text: "text-[#0e7b8c] dark:text-[#18b2ca]",
      border: "border-[#18b2ca]/25 dark:border-[#18b2ca]/40",
      dot: "bg-[#18b2ca]",
    },
    orange: {
      bg: "bg-[#ff7a00]/10 dark:bg-[#ff7a00]/20",
      text: "text-[#d65f00] dark:text-[#ff9100]",
      border: "border-[#ff7a00]/25 dark:border-[#ff7a00]/40",
      dot: "bg-[#ff7a00]",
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
        className={`relative w-full ${sizeClasses} bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col max-h-[90vh] z-10 animate-in zoom-in-95 duration-200`}
      >
        <div className="flex items-center justify-between p-5 sm:p-6 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-white">
              {title}
            </h3>
            {description && (
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{description}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            aria-label="إغلاق"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 sm:p-6 overflow-y-auto flex-1">{children}</div>

        {footer && (
          <div className="p-4 sm:p-5 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 flex items-center justify-end gap-3">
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
          className={`w-screen ${widthClasses} bg-white dark:bg-slate-900 shadow-2xl border-l border-slate-200 dark:border-slate-800 flex flex-col z-10 animate-in slide-in-from-right duration-300`}
        >
          <div className="p-5 sm:p-6 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <div>
              <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-white">
                {title}
              </h3>
              {description && (
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{description}</p>
              )}
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              aria-label="إغلاق اللوحة"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-5 sm:p-6 overflow-y-auto flex-1">{children}</div>

          {footer && (
            <div className="p-4 sm:p-5 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 flex items-center justify-end gap-3">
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
      className={`flex items-center gap-1.5 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-xl border border-slate-200 dark:border-slate-700/80 overflow-x-auto ${className}`}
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
                ? "bg-white dark:bg-slate-900 text-[#0f305b] dark:text-[#18b2ca] shadow-xs border border-slate-200 dark:border-slate-700"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            {tab.icon && <span className="shrink-0">{tab.icon}</span>}
            <span>{tab.label}</span>
            {tab.badge !== undefined && (
              <span
                className={`px-1.5 py-0.2 rounded-full text-[10px] font-extrabold ${
                  isActive
                    ? "bg-[#18b2ca]/15 text-[#18b2ca]"
                    : "bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300"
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
      className={`bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl shadow-xs overflow-hidden transition-all ${className}`}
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
      className={`p-5 sm:p-6 border-b border-slate-100 dark:border-slate-800/80 flex items-center justify-between gap-4 ${className}`}
    >
      <div>
        <h4 className="text-sm sm:text-base font-black text-slate-900 dark:text-white leading-tight">
          {title}
        </h4>
        {subtitle && (
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{subtitle}</p>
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
      className={`text-center py-12 px-4 flex flex-col items-center justify-center border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-2xl ${className}`}
    >
      <div className="w-14 h-14 rounded-2xl bg-[#0f305b]/5 dark:bg-[#18b2ca]/10 text-[#0f305b] dark:text-[#18b2ca] flex items-center justify-center mb-4">
        {icon || <Info className="w-7 h-7" />}
      </div>
      <h4 className="text-base font-black text-slate-900 dark:text-white mb-1.5">{title}</h4>
      <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mb-5 leading-relaxed">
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
      className={`animate-pulse bg-slate-200 dark:bg-slate-800 rounded-xl ${className}`}
    />
  );
}
