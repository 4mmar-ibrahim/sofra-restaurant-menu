import React from "react";
import { cn } from "@/lib/utils";

export interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "text" | "rectangular" | "circular";
  width?: string | number;
  height?: string | number;
}

export function Skeleton({
  variant = "rectangular",
  width,
  height,
  className,
  style,
  ...props
}: SkeletonProps) {
  const variantClasses = {
    text: "h-3.5 w-full rounded-md",
    rectangular: "rounded-xl",
    circular: "rounded-full shrink-0",
  };

  return (
    <div
      aria-hidden="true"
      style={{
        width,
        height,
        ...style,
      }}
      className={cn(
        "animate-pulse bg-surface-secondary/80",
        variantClasses[variant],
        className
      )}
      {...props}
    />
  );
}
