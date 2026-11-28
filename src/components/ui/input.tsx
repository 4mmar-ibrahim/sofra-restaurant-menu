import React from "react";
import { cn } from "@/lib/utils";

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  helperText?: string;
  error?: string;
  startIcon?: React.ReactNode;
  endIcon?: React.ReactNode;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    {
      className,
      type = "text",
      label,
      helperText,
      error,
      startIcon,
      endIcon,
      id,
      disabled,
      ...props
    },
    ref
  ) => {
    const generatedId = React.useId();
    const inputId = id || generatedId;

    return (
      <div className="w-full space-y-1.5 text-right">
        {label && (
          <label
            htmlFor={inputId}
            className="block text-xs font-semibold text-text-primary"
          >
            {label}
          </label>
        )}

        <div className="relative flex items-center">
          {startIcon && (
            <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-text-muted">
              {startIcon}
            </div>
          )}

          <input
            ref={ref}
            id={inputId}
            type={type}
            disabled={disabled}
            aria-invalid={Boolean(error)}
            className={cn(
              "w-full rounded-xl border bg-surface px-3.5 py-2.5 text-xs text-text-primary placeholder:text-text-muted transition-colors",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:border-primary",
              "disabled:cursor-not-allowed disabled:opacity-50 disabled:bg-surface-secondary",
              startIcon ? "pr-10" : "pr-3.5",
              endIcon ? "pl-10" : "pl-3.5",
              error
                ? "border-danger focus-visible:ring-danger"
                : "border-border hover:border-border-strong",
              className
            )}
            {...props}
          />

          {endIcon && (
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center text-text-muted">
              {endIcon}
            </div>
          )}
        </div>

        {error ? (
          <p className="text-[11px] font-medium text-danger animate-in fade-in duration-150">
            {error}
          </p>
        ) : helperText ? (
          <p className="text-[11px] text-text-muted">{helperText}</p>
        ) : null}
      </div>
    );
  }
);

Input.displayName = "Input";
