import React from "react";
import { cn } from "@/lib/utils";

export interface SectionHeaderProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  title: string;
  description?: string;
  badge?: React.ReactNode;
  action?: React.ReactNode;
}

export function SectionHeader({
  title,
  description,
  badge,
  action,
  className,
  ...props
}: SectionHeaderProps) {
  return (
    <div
      className={cn(
        "flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-border text-right",
        className
      )}
      {...props}
    >
      <div className="space-y-1">
        {badge && <div className="mb-1.5">{badge}</div>}
        <h2 className="text-xl sm:text-2xl font-bold text-text-primary tracking-tight">
          {title}
        </h2>
        {description && (
          <p className="text-xs sm:text-sm text-text-secondary leading-relaxed max-w-2xl">
            {description}
          </p>
        )}
      </div>

      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
