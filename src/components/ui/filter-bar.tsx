import React from "react";
import { RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "./button";

export interface FilterBarProps extends React.HTMLAttributes<HTMLDivElement> {
  searchSlot?: React.ReactNode;
  filterSlots?: React.ReactNode;
  activeCount?: number;
  onReset?: () => void;
}

export function FilterBar({
  searchSlot,
  filterSlots,
  activeCount = 0,
  onReset,
  className,
  ...props
}: FilterBarProps) {
  return (
    <div
      className={cn(
        "p-4 rounded-2xl border border-border bg-surface shadow-subtle flex flex-col sm:flex-row items-center justify-between gap-3 text-xs",
        className
      )}
      {...props}
    >
      <div className="w-full sm:w-72 shrink-0">{searchSlot}</div>

      <div className="w-full flex-1 flex flex-wrap items-center justify-start sm:justify-end gap-2.5">
        {filterSlots}

        {activeCount > 0 && onReset && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onReset}
            className="text-text-muted hover:text-danger gap-1 text-[11px] h-8 px-2.5"
          >
            <RotateCcw className="w-3 h-3" />
            <span>إعادة التعيين ({activeCount})</span>
          </Button>
        )}
      </div>
    </div>
  );
}
