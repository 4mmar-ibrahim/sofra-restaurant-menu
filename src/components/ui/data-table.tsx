import React from "react";
import { cn } from "@/lib/utils";
import { EmptyState } from "./empty-state";
import { LoadingSpinner } from "./loading-spinner";

export interface Column<T> {
  key: string;
  header: React.ReactNode;
  render?: (row: T, index: number) => React.ReactNode;
  className?: string;
  align?: "right" | "center" | "left";
}

export interface DataTableProps<T> {
  columns: Column<T>[];
  data: T[];
  keyExtractor: (row: T, index: number) => string;
  isLoading?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  className?: string;
}

export function DataTable<T>({
  columns,
  data,
  keyExtractor,
  isLoading = false,
  emptyTitle = "لا توجد بيانات متاحة",
  emptyDescription = "لم يتم العثور على أي نتائج مطابقة في هذا الجدول.",
  className,
}: DataTableProps<T>) {
  const alignClasses = {
    right: "text-right",
    center: "text-center",
    left: "text-left",
  };

  return (
    <div
      className={cn(
        "w-full overflow-hidden rounded-2xl border border-border bg-surface shadow-card",
        className
      )}
    >
      <div className="overflow-x-auto">
        <table className="w-full text-xs text-text-primary">
          <thead className="bg-surface-secondary/70 border-b border-border text-text-secondary font-semibold">
            <tr>
              {columns.map((col) => (
                <th
                  key={col.key}
                  className={cn(
                    "py-3.5 px-4 font-semibold select-none",
                    alignClasses[col.align || "right"],
                    col.className
                  )}
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-border/60">
            {isLoading ? (
              <tr>
                <td colSpan={columns.length} className="py-12 text-center">
                  <div className="flex flex-col items-center justify-center gap-2">
                    <LoadingSpinner size="md" />
                    <span className="text-xs text-text-muted">
                      جاري تحميل بيانات الجدول...
                    </span>
                  </div>
                </td>
              </tr>
            ) : data.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="p-8">
                  <EmptyState title={emptyTitle} description={emptyDescription} />
                </td>
              </tr>
            ) : (
              data.map((row, index) => (
                <tr
                  key={keyExtractor(row, index)}
                  className="hover:bg-surface-secondary/30 transition-colors"
                >
                  {columns.map((col) => (
                    <td
                      key={col.key}
                      className={cn(
                        "py-3.5 px-4",
                        alignClasses[col.align || "right"],
                        col.className
                      )}
                    >
                      {col.render
                        ? col.render(row, index)
                        : (row as Record<string, unknown>)[col.key] !== undefined
                        ? String((row as Record<string, unknown>)[col.key])
                        : null}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
