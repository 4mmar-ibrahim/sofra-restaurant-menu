import React from "react";
import { AlertCircle, RefreshCw } from "lucide-react";
import { Button } from "./button";
import { cn } from "@/lib/utils";

export interface ErrorStateProps extends React.HTMLAttributes<HTMLDivElement> {
  title?: string;
  message?: string;
  onRetry?: () => void;
  retryLabel?: string;
}

export function ErrorState({
  title = "حدث خطأ غير متوقع",
  message = "تعذر تحميل البيانات المطلوبة، يرجى إعادة المحاولة أو التحقق من الاتصال.",
  onRetry,
  retryLabel = "إعادة المحاولة",
  className,
  ...props
}: ErrorStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center p-8 sm:p-12 text-center rounded-2xl border border-danger/20 bg-danger-subtle/30 space-y-3",
        className
      )}
      {...props}
    >
      <div className="w-12 h-12 rounded-2xl bg-danger-subtle text-danger flex items-center justify-center shadow-subtle mb-1">
        <AlertCircle className="w-6 h-6" />
      </div>

      <h3 className="text-sm sm:text-base font-bold text-text-primary">
        {title}
      </h3>

      <p className="text-xs text-text-secondary max-w-sm leading-relaxed">
        {message}
      </p>

      {onRetry && (
        <div className="pt-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onRetry}
            className="gap-2"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>{retryLabel}</span>
          </Button>
        </div>
      )}
    </div>
  );
}
