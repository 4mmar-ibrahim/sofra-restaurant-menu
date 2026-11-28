import React from "react";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";
import { cn } from "@/lib/utils";
import { Card } from "./card";

export interface StatCardProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  title: string;
  value: React.ReactNode;
  icon?: React.ReactNode;
  change?: {
    value: string;
    trend: "up" | "down" | "neutral";
  };
  description?: string;
}

export function StatCard({
  title,
  value,
  icon,
  change,
  description,
  className,
  ...props
}: StatCardProps) {
  const trendIcons = {
    up: TrendingUp,
    down: TrendingDown,
    neutral: Minus,
  };

  const trendColors = {
    up: "text-success bg-success-subtle border-success/20",
    down: "text-danger bg-danger-subtle border-danger/20",
    neutral: "text-text-muted bg-surface-secondary border-border",
  };

  const TrendIcon = change ? trendIcons[change.trend] : null;

  return (
    <Card className={cn("p-5 space-y-4 text-right", className)} {...props}>
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-text-secondary">{title}</span>
        {icon && (
          <div className="w-9 h-9 rounded-xl bg-surface-secondary text-primary flex items-center justify-center shrink-0">
            {icon}
          </div>
        )}
      </div>

      <div className="space-y-1">
        <div className="text-2xl sm:text-3xl font-black text-text-primary tabular-nums tracking-tight">
          {value}
        </div>

        {(change || description) && (
          <div className="flex items-center gap-2 pt-1 text-xs">
            {change && TrendIcon && (
              <span
                className={cn(
                  "inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[11px] font-bold border font-mono",
                  trendColors[change.trend]
                )}
              >
                <TrendIcon className="w-3 h-3" />
                <span>{change.value}</span>
              </span>
            )}

            {description && (
              <span className="text-[11px] text-text-muted">{description}</span>
            )}
          </div>
        )}
      </div>
    </Card>
  );
}
