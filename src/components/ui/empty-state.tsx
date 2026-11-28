import React from "react";
import { FolderOpen } from "lucide-react";
import { cn } from "@/lib/utils";

export interface EmptyStateProps extends React.HTMLAttributes<HTMLDivElement> {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
  ...props
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center p-8 sm:p-12 text-center rounded-2xl border border-dashed border-border bg-surface/50 text-right space-y-3",
        className
      )}
      {...props}
    >
      <div className="w-12 h-12 rounded-2xl bg-surface-secondary text-text-muted flex items-center justify-center shadow-subtle mb-1">
        {icon || <FolderOpen className="w-6 h-6" />}
      </div>

      <h3 className="text-sm sm:text-base font-bold text-text-primary">
        {title}
      </h3>

      {description && (
        <p className="text-xs text-text-secondary max-w-sm leading-relaxed">
          {description}
        </p>
      )}

      {action && <div className="pt-2">{action}</div>}
    </div>
  );
}
