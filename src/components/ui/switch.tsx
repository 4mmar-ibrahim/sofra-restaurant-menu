import React from "react";
import { cn } from "@/lib/utils";

export interface SwitchProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "type" | "size"> {
  label?: React.ReactNode;
  description?: React.ReactNode;
  size?: "sm" | "md";
}

export const Switch = React.forwardRef<HTMLInputElement, SwitchProps>(
  (
    {
      className,
      label,
      description,
      id,
      disabled,
      checked,
      defaultChecked,
      size = "md",
      ...props
    },
    ref
  ) => {
    const generatedId = React.useId();
    const switchId = id || generatedId;

    const trackSizes = {
      sm: "w-8 h-4.5 p-0.5",
      md: "w-11 h-6 p-0.5",
    };

    const thumbSizes = {
      sm: "w-3.5 h-3.5 peer-checked:translate-x-3.5",
      md: "w-5 h-5 peer-checked:translate-x-5",
    };

    return (
      <label
        htmlFor={switchId}
        className={cn(
          "relative flex items-center justify-between gap-4 select-none text-right cursor-pointer group",
          disabled && "cursor-not-allowed opacity-50",
          className
        )}
      >
        {(label || description) && (
          <div className="space-y-0.5">
            {label && (
              <span className="block text-xs font-semibold text-text-primary leading-tight">
                {label}
              </span>
            )}
            {description && (
              <span className="block text-[11px] text-text-secondary leading-normal">
                {description}
              </span>
            )}
          </div>
        )}

        <div className="relative inline-flex items-center shrink-0">
          <input
            ref={ref}
            id={switchId}
            type="checkbox"
            role="switch"
            disabled={disabled}
            checked={checked}
            defaultChecked={defaultChecked}
            className="peer sr-only"
            {...props}
          />
          <div
            className={cn(
              "rounded-full bg-border transition-colors duration-200 ease-in-out",
              "peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-focus-visible:ring-offset-2",
              "peer-checked:bg-primary",
              trackSizes[size]
            )}
          >
            <div
              className={cn(
                "rounded-full bg-white shadow-subtle transition-transform duration-200 ease-in-out pointer-events-none",
                thumbSizes[size]
              )}
            />
          </div>
        </div>
      </label>
    );
  }
);

Switch.displayName = "Switch";
