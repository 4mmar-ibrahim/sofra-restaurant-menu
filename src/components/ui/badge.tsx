import React from "react";
import { cn } from "@/lib/utils";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: "default" | "success" | "warning" | "danger" | "info" | "outline";
}

export function Badge({
  className,
  variant = "default",
  children,
  ...props
}: BadgeProps) {
  const variants = {
    default: "bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-500/25",
    success: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/25",
    warning: "bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/30",
    danger: "bg-rose-500/10 text-rose-700 dark:text-rose-400 border border-rose-500/25",
    info: "bg-blue-500/10 text-blue-700 dark:text-blue-400 border border-blue-500/25",
    outline: "border border-border text-text-secondary bg-surface",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold transition-colors whitespace-nowrap shadow-2xs",
        variants[variant],
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}
