import type { LucideIcon } from "lucide-react";
import { TrendingDown, TrendingUp } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn, formatCurrency } from "@/lib/utils";

interface KpiCardProps {
  title: string;
  value: string | number;
  changePercent?: number;
  icon: LucideIcon;
  format?: "currency" | "number" | "raw";
  className?: string;
}

export function KpiCard({
  title,
  value,
  changePercent,
  icon: Icon,
  format = "raw",
  className,
}: KpiCardProps) {
  const display =
    format === "currency" && typeof value === "number"
      ? formatCurrency(value)
      : format === "number" && typeof value === "number"
        ? value.toLocaleString()
        : value;

  const isPositive = changePercent !== undefined && changePercent >= 0;

  return (
    <Card className={cn("", className)}>
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-2">
            <p className="text-sm font-medium text-muted-foreground">{title}</p>
            <p className="text-2xl font-semibold tracking-tight text-foreground">{display}</p>
            {changePercent !== undefined && (
              <p
                className={cn(
                  "flex items-center gap-1 text-xs font-medium",
                  isPositive ? "text-success-600" : "text-danger-600"
                )}
              >
                {isPositive ? (
                  <TrendingUp className="size-3.5" aria-hidden />
                ) : (
                  <TrendingDown className="size-3.5" aria-hidden />
                )}
                {isPositive ? "+" : ""}
                {changePercent.toFixed(1)}% vs yesterday
              </p>
            )}
          </div>
          <div className="flex size-10 items-center justify-center rounded-lg bg-primary-50 text-primary-500">
            <Icon className="size-5" aria-hidden />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
