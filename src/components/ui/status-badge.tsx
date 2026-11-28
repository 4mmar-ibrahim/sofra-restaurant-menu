import React from "react";
import { CheckCircle2, Clock, AlertTriangle, XCircle, Info } from "lucide-react";
import { cn } from "@/lib/utils";

export type StatusType = "success" | "warning" | "danger" | "info" | "neutral";

export interface StatusBadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  status: StatusType;
  label: string;
  showIcon?: boolean;
}

const statusConfig: Record<
  StatusType,
  {
    icon: React.ElementType;
    classes: string;
  }
> = {
  success: {
    icon: CheckCircle2,
    classes: "bg-success-subtle text-success border-success/20",
  },
  warning: {
    icon: Clock,
    classes: "bg-warning-subtle text-warning border-warning/20",
  },
  danger: {
    icon: XCircle,
    classes: "bg-danger-subtle text-danger border-danger/20",
  },
  info: {
    icon: Info,
    classes: "bg-info-subtle text-info border-info/20",
  },
  neutral: {
    icon: AlertTriangle,
    classes: "bg-surface-secondary text-text-secondary border-border",
  },
};

/**
 * Accessible Status Badge Component
 * Combines high-contrast background, semantic text label, and icon to ensure
 * compliance with WCAG 2.1 (never conveys meaning solely through color).
 */
export function StatusBadge({
  status,
  label,
  showIcon = true,
  className,
  ...props
}: StatusBadgeProps) {
  const config = statusConfig[status];
  const IconComponent = config.icon;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border select-none",
        config.classes,
        className
      )}
      role="status"
      {...props}
    >
      {showIcon && <IconComponent className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
      <span>{label}</span>
    </span>
  );
}
