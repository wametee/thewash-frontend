"use client";

import Link from "next/link";
import { AlertTriangle, Briefcase, CircleDollarSign, Receipt, Sparkles } from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { PageHeader } from "@/components/shared/page-header";
import { KpiCard } from "@/components/shared/kpi-card";
import { ChartSkeleton, KpiSkeleton } from "@/components/shared/skeletons";
import { ErrorState } from "@/components/shared/data-table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useDashboardOverview } from "@/lib/hooks";
import { formatCurrency, formatDateTime } from "@/lib/utils";
import { StatusBadge } from "@/components/shared/status-badge";
import type { JobStatus } from "@/types";

export default function DashboardOverviewPage() {
  const { data, isLoading, isError, refetch } = useDashboardOverview();

  if (isError) {
    return (
      <div>
        <PageHeader title="Overview" description="Today's performance across your branches." />
        <ErrorState onRetry={() => void refetch()} />
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title="Overview"
        description="Today's performance across your branches."
        actions={
          <Button asChild>
            <Link href="/dashboard/jobs">Open job board</Link>
          </Button>
        }
      />

      {data && data.lowStockCount > 0 && (
        <div
          className="mb-6 flex flex-col gap-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 sm:flex-row sm:items-start"
          role="status"
        >
          <AlertTriangle className="mt-0.5 size-4 shrink-0 text-warning-500" aria-hidden />
          <div className="flex-1">
            <p className="text-sm font-medium text-amber-900">
              {data.lowStockCount} inventory item{data.lowStockCount > 1 ? "s" : ""} below reorder
              level
            </p>
            <p className="text-xs text-amber-800">
              Restock before midday rush to avoid delays.
            </p>
          </div>
          <Button asChild size="sm" variant="outline" className="shrink-0 border-amber-300">
            <Link href="/dashboard/inventory">View inventory</Link>
          </Button>
        </div>
      )}

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {isLoading || !data ? (
          <>
            <KpiSkeleton />
            <KpiSkeleton />
            <KpiSkeleton />
            <KpiSkeleton />
          </>
        ) : (
          <>
            <KpiCard
              title="Today's revenue"
              value={data.kpis.todayRevenue}
              format="currency"
              changePercent={data.kpis.revenueChangePercent}
              icon={CircleDollarSign}
            />
            <KpiCard
              title="Jobs completed"
              value={data.kpis.jobsCompleted}
              format="number"
              changePercent={data.kpis.jobsChangePercent}
              icon={Briefcase}
            />
            <KpiCard
              title="Active jobs"
              value={data.kpis.activeJobs}
              format="number"
              icon={Sparkles}
            />
            <KpiCard
              title="Avg. ticket size"
              value={data.kpis.avgTicketSize}
              format="currency"
              icon={Receipt}
            />
          </>
        )}
      </div>

      <div className="mb-6 grid gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle className="text-base">Revenue trend</CardTitle>
          </CardHeader>
          <CardContent className="h-72">
            {isLoading || !data ? (
              <ChartSkeleton />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data.revenueTrend}>
                  <defs>
                    <linearGradient id="revFill" x1="0" y1="0" x2="0" y2="1">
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
                    fill="url(#revFill)"
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">Jobs by status</CardTitle>
          </CardHeader>
          <CardContent className="h-72">
            {isLoading || !data ? (
              <ChartSkeleton />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.jobsByStatus} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--neutral-200)" horizontal={false} />
                  <XAxis type="number" allowDecimals={false} tick={{ fontSize: 12 }} />
                  <YAxis
                    type="category"
                    dataKey="status"
                    width={100}
                    tick={{ fontSize: 11 }}
                    tickFormatter={(s: string) =>
                      s.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())
                    }
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: 8,
                      border: "1px solid var(--neutral-200)",
                      fontSize: 13,
                    }}
                  />
                  <Bar dataKey="count" fill="var(--primary-500)" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-col gap-2 space-y-0 sm:flex-row sm:items-center sm:justify-between">
          <CardTitle className="text-base">Recent activity</CardTitle>
          <Button asChild variant="ghost" size="sm">
            <Link href="/dashboard/jobs">View all</Link>
          </Button>
        </CardHeader>
        <CardContent>
          {isLoading || !data ? (
            <div className="space-y-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-10 animate-pulse rounded-lg bg-neutral-100" />
              ))}
            </div>
          ) : (
            <ul className="divide-y divide-border">
              {data.activity.map((item) => (
                <li key={item.id} className="flex items-start justify-between gap-4 py-3">
                  <div>
                    <p className="text-sm text-foreground">{item.message}</p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {formatDateTime(item.createdAt)}
                    </p>
                  </div>
                  {item.type === "job" && (
                    <StatusBadge status={"in_progress" as JobStatus} kind="job" />
                  )}
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
