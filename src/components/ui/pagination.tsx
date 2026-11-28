import React from "react";
import { ChevronRight, ChevronLeft } from "lucide-react";
import { cn } from "@/lib/utils";

export interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  className?: string;
}

export function Pagination({
  currentPage,
  totalPages,
  onPageChange,
  className,
}: PaginationProps) {
  if (totalPages <= 1) return null;

  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <nav
      role="navigation"
      aria-label="التنقل بين الصفحات"
      className={cn("flex items-center justify-between gap-2 select-none", className)}
    >
      <div className="text-xs text-text-muted">
        صفحة <span className="font-bold text-text-primary">{currentPage}</span> من{" "}
        <span className="font-bold text-text-primary">{totalPages}</span>
      </div>

      <div className="flex items-center gap-1">
        {/* Next/Prev aligned with RTL (Next is Right, Prev is Left) */}
        <button
          type="button"
          disabled={currentPage <= 1}
          onClick={() => onPageChange(currentPage - 1)}
          className="p-2 rounded-xl border border-border bg-surface text-text-primary hover:bg-surface-secondary disabled:opacity-40 disabled:pointer-events-none transition-colors"
          aria-label="الصفحة السابقة"
        >
          <ChevronRight className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-1">
          {pages.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => onPageChange(p)}
              className={cn(
                "w-8 h-8 rounded-xl text-xs font-semibold transition-colors font-mono",
                p === currentPage
                  ? "bg-primary text-primary-foreground shadow-subtle"
                  : "bg-surface border border-border text-text-secondary hover:bg-surface-secondary"
              )}
            >
              {p}
            </button>
          ))}
        </div>

        <button
          type="button"
          disabled={currentPage >= totalPages}
          onClick={() => onPageChange(currentPage + 1)}
          className="p-2 rounded-xl border border-border bg-surface text-text-primary hover:bg-surface-secondary disabled:opacity-40 disabled:pointer-events-none transition-colors"
          aria-label="الصفحة التالية"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
      </div>
    </nav>
  );
}
