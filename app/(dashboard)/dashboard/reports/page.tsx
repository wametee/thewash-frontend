"use client";

import { useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { BarChart3, Download, FileText } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/shared/page-header";
import { KpiCard } from "@/components/shared/kpi-card";
import { ChartSkeleton, KpiSkeleton } from "@/components/shared/skeletons";
import { ErrorState } from "@/components/shared/data-table";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useReportSummary, useReportTrend } from "@/lib/hooks";
import { formatCurrency } from "@/lib/utils";
import {
  CircleDollarSign,
  Receipt,
  TrendingUp,
  Wallet,
  Users,
  Percent,
} from "lucide-react";

const RANGE_OPTIONS = [
  { value: "day", label: "Today" },
  { value: "week", label: "This week" },
  { value: "month", label: "This month" },
  { value: "quarter", label: "This quarter" },
  { value: "year", label: "This year" },
] as const;

export default function ReportsPage() {
  const [range, setRange] = useState<string>("month");
  const { data: summary, isLoading, isError, refetch } = useReportSummary(range);
  const {
    data: trend,
    isLoading: trendLoading,
    isError: trendError,
    refetch: refetchTrend,
  } = useReportTrend();

  const exportSoon = (format: "CSV" | "PDF") => {
    toast.info(`${format} export is coming soon`);
  };

  return (
    <div>
      <PageHeader
        title="Reports"
        description="Revenue, profitability, and trends for your selected period."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Select value={range} onValueChange={setRange}>
              <SelectTrigger className="h-9 w-[160px]" aria-label="Report period">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {RANGE_OPTIONS.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button variant="outline" size="sm" onClick={() => exportSoon("CSV")}>
              <Download className="size-4" />
              Export CSV
            </Button>
            <Button variant="outline" size="sm" onClick={() => exportSoon("PDF")}>
              <FileText className="size-4" />
              Export PDF
            </Button>
          </div>
        }
      />

      {isError && <ErrorState onRetry={() => void refetch()} />}

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {isLoading || !summary ? (
          <>
            <KpiSkeleton />
            <KpiSkeleton />
            <KpiSkeleton />
            <KpiSkeleton />
            <KpiSkeleton />
            <KpiSkeleton />
          </>
        ) : (
          <>
            <KpiCard title="Revenue" value={summary.revenue} format="currency" icon={CircleDollarSign} />
            <KpiCard title="Expenses" value={summary.expenses} format="currency" icon={Wallet} />
            <KpiCard title="Net profit" value={summary.netProfit} format="currency" icon={TrendingUp} />
            <KpiCard title="Jobs" value={summary.jobCount} format="number" icon={Users} />
            <KpiCard title="Avg. ticket" value={summary.avgTicket} format="currency" icon={Receipt} />
            <KpiCard
              title="Commissions paid"
              value={summary.commissionsPaid}
              format="currency"
              icon={Percent}
            />
          </>
        )}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <BarChart3 className="size-4 text-primary-500" aria-hidden />
            Revenue trend
          </CardTitle>
        </CardHeader>
        <CardContent className="h-80">
          {trendError && <ErrorState onRetry={() => void refetchTrend()} />}
          {trendLoading && !trendError && <ChartSkeleton />}
          {!trendLoading && !trendError && trend && (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trend}>
                <defs>
                  <linearGradient id="reportRevFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--accent-500)" stopOpacity={0.25} />
                    <stop offset="100%" stopColor="var(--accent-500)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--neutral-200)" />
                <XAxis dataKey="date" tick={{ fontSize: 12 }} stroke="var(--neutral-400)" />
                <YAxis
                  tick={{ fontSize: 12 }}
                  stroke="var(--neutral-400)"
                  tickFormatter={(v: number) => `${Math.round(v / 1000)}k`}
                />
                <Tooltip
                  formatter={(value) => [formatCurrency(Number(value)), "Revenue"]}
                  contentStyle={{
                    borderRadius: 8,
                    border: "1px solid var(--neutral-200)",
                    fontSize: 13,
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="var(--accent-500)"
                  fill="url(#reportRevFill)"
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
