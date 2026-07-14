import { mockRequest } from "@/lib/api/client";
import { getReportSummary } from "@/lib/api/fixtures";
import type { ReportSummary, RevenueTrendPoint } from "@/types";
import { getRevenueTrend } from "@/lib/api/fixtures";

export async function fetchReportSummary(
  orgId: string,
  branchId?: string | null,
  _range?: string
): Promise<ReportSummary> {
  void _range;
  return mockRequest(() => {
    void orgId;
    return getReportSummary(branchId);
  });
}

export async function fetchReportTrend(
  orgId: string,
  branchId?: string | null
): Promise<RevenueTrendPoint[]> {
  return mockRequest(() => {
    void orgId;
    return getRevenueTrend(branchId);
  });
}
