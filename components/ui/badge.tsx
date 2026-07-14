import * as React from "react";
import { cn } from "@/lib/utils";

function Badge({
  className,
  variant = "default",
  ...props
}: React.HTMLAttributes<HTMLDivElement> & {
  variant?: "default" | "secondary" | "success" | "warning" | "danger" | "outline";
}) {
  return (
    <div
      className={cn(
        "inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium transition-colors",
        {
          "border-transparent bg-primary text-primary-foreground": variant === "default",
          "border-transparent bg-primary-50 text-primary-700": variant === "secondary",
          "border-transparent bg-emerald-50 text-success-600": variant === "success",
          "border-transparent bg-amber-50 text-warning-500": variant === "warning",
          "border-transparent bg-rose-50 text-danger-600": variant === "danger",
          "border-border text-foreground": variant === "outline",
        },
        className
      )}
      {...props}
    />
  );
}

export { Badge };
