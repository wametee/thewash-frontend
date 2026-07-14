import { filterByBranch, mockRequest } from "@/lib/api/client";
import {
  getDashboardKpis,
  getJobsByStatus,
  getRecentActivity,
  getRevenueTrend,
  MOCK_JOBS,
  updateJobStatus,
} from "@/lib/api/fixtures";
import type { Job, JobStatus } from "@/types";

export interface JobFilters {
  orgId: string;
  branchId?: string | null;
  attendantId?: string;
  status?: JobStatus;
}

export async function listJobs(filters: JobFilters): Promise<Job[]> {
  return mockRequest(() => {
    let jobs = filterByBranch(MOCK_JOBS, filters.branchId);
    jobs = jobs.filter((j) => j.orgId === filters.orgId);
    if (filters.attendantId) {
      jobs = jobs.filter((j) => j.attendantId === filters.attendantId);
    }
    if (filters.status) {
      jobs = jobs.filter((j) => j.status === filters.status);
    }
    return jobs;
  });
}

export async function transitionJob(
  jobId: string,
  status: JobStatus,
  orgId: string
): Promise<Job> {
  return mockRequest(
    () => {
      const job = updateJobStatus(jobId, status);
      if (!job || job.orgId !== orgId) {
        throw new Error("Job not found");
      }
      return job;
    },
    { failChance: 0.02, latencyMs: 350 }
  );
}

export async function createWalkIn(input: {
  orgId: string;
  branchId: string;
  customerName: string;
  vehicleLabel: string;
  packageName: string;
  totalAmount: number;
}): Promise<Job> {
  return mockRequest(() => {
    const job: Job = {
      id: `job_${Date.now()}`,
      orgId: input.orgId,
      branchId: input.branchId,
      customerId: "cus_new",
      vehicleId: "veh_new",
      packageId: "pkg_1",
      status: "checked_in",
      totalAmount: input.totalAmount,
      checkedInAt: new Date().toISOString(),
      customerName: input.customerName,
      vehicleLabel: input.vehicleLabel,
      packageName: input.packageName,
      branchName:
        input.branchId === "br_2" ? "Westlands" : "Ngong Road",
    };
    MOCK_JOBS.unshift(job);
    return job;
  }, { failChance: 0, latencyMs: 500 });
}

export async function fetchDashboardOverview(orgId: string, branchId?: string | null) {
  return mockRequest(() => {
    void orgId;
    return {
      kpis: getDashboardKpis(branchId),
      revenueTrend: getRevenueTrend(branchId),
      jobsByStatus: getJobsByStatus(branchId),
      activity: getRecentActivity(branchId),
      lowStockCount: branchId === "br_2" ? 0 : 2,
    };
  });
}
