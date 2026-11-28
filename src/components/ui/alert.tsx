import React from "react";
import { CheckCircle2, AlertTriangle, XCircle, Info, X } from "lucide-react";
import { cn } from "@/lib/utils";

export interface AlertProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  variant?: "info" | "success" | "warning" | "danger";
  title?: React.ReactNode;
  onDismiss?: () => void;
}

export function Alert({
  variant = "info",
  title,
  children,
  onDismiss,
  className,
  ...props
}: AlertProps) {
  const icons = {
    info: Info,
    success: CheckCircle2,
    warning: AlertTriangle,
    danger: XCircle,
  };

  const Icon = icons[variant];

  const variantStyles = {
    info: "bg-info-subtle border-info/20 text-info",
    success: "bg-success-subtle border-success/20 text-success",
    warning: "bg-warning-subtle border-warning/20 text-warning",
    danger: "bg-danger-subtle border-danger/20 text-danger",
  };

  return (
    <div
      role="alert"
      className={cn(
        "relative w-full rounded-xl border p-4 flex items-start gap-3 text-right select-none",
        variantStyles[variant],
        className
      )}
      {...props}
    >
      <Icon className="w-4 h-4 shrink-0 mt-0.5" />

      <div className="flex-1 space-y-0.5">
        {title && (
          <h5 className="font-bold text-xs leading-tight">{title}</h5>
        )}
        <div className="text-xs text-text-secondary leading-relaxed">
          {children}
        </div>
      </div>

      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          className="text-text-muted hover:text-text-primary p-0.5 shrink-0 rounded"
          aria-label="إغلاق التنبيه"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
}
