"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { fetchDashboardOverview, listJobs, transitionJob, createWalkIn } from "@/lib/api/jobs";
import { listBookings } from "@/lib/api/bookings";
import { listCustomers, getCustomer, getCustomerVehicles } from "@/lib/api/customers";
import { listEmployees, listCommissions } from "@/lib/api/employees";
import { listInventory, listStockMovements } from "@/lib/api/inventory";
import { listPayments } from "@/lib/api/payments";
import { fetchReportSummary, fetchReportTrend } from "@/lib/api/reports";
import { getLoyaltyProgram, listLoyaltyTransactions, updateLoyaltyProgram } from "@/lib/api/loyalty";
import { useAuthStore, useUIStore } from "@/lib/stores";
import type { InventoryCategory, JobStatus, LoyaltyProgram } from "@/types";

function useTenantScope() {
  const session = useAuthStore((s) => s.session);
  const activeBranchId = useUIStore((s) => s.activeBranchId);
  return {
    orgId: session?.org.id ?? "",
    branchId: activeBranchId,
    enabled: Boolean(session?.org.id),
  };
}

export function useDashboardOverview() {
  const { orgId, branchId, enabled } = useTenantScope();
  return useQuery({
    queryKey: ["dashboard", orgId, branchId],
    queryFn: () => fetchDashboardOverview(orgId, branchId),
    enabled,
  });
}

export function useJobs(filters?: { attendantId?: string; status?: JobStatus }) {
  const { orgId, branchId, enabled } = useTenantScope();
  return useQuery({
    queryKey: ["jobs", orgId, branchId, filters],
    queryFn: () => listJobs({ orgId, branchId, ...filters }),
    enabled,
  });
}

export function useTransitionJob() {
  const queryClient = useQueryClient();
  const orgId = useAuthStore((s) => s.session?.org.id ?? "");
  return useMutation({
    mutationFn: ({ jobId, status }: { jobId: string; status: JobStatus }) =>
      transitionJob(jobId, status, orgId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["jobs"] });
      void queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}

export function useCreateWalkIn() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createWalkIn,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["jobs"] });
      void queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}

export function useBookings() {
  const { orgId, branchId, enabled } = useTenantScope();
  return useQuery({
    queryKey: ["bookings", orgId, branchId],
    queryFn: () => listBookings(orgId, branchId),
    enabled,
  });
}

export function useCustomers(search?: string) {
  const { orgId, enabled } = useTenantScope();
  return useQuery({
    queryKey: ["customers", orgId, search],
    queryFn: () => listCustomers(orgId, search),
    enabled,
  });
}

export function useCustomer(customerId: string | null) {
  return useQuery({
    queryKey: ["customer", customerId],
    queryFn: () => getCustomer(customerId!),
    enabled: Boolean(customerId),
  });
}

export function useCustomerVehicles(customerId: string | null) {
  return useQuery({
    queryKey: ["customer-vehicles", customerId],
    queryFn: () => getCustomerVehicles(customerId!),
    enabled: Boolean(customerId),
  });
}

export function useEmployees() {
  const { orgId, branchId, enabled } = useTenantScope();
  return useQuery({
    queryKey: ["employees", orgId, branchId],
    queryFn: () => listEmployees(orgId, branchId),
    enabled,
  });
}

export function useCommissions() {
  const { orgId, branchId, enabled } = useTenantScope();
  return useQuery({
    queryKey: ["commissions", orgId, branchId],
    queryFn: () => listCommissions(orgId, branchId),
    enabled,
  });
}

export function useInventory(category?: InventoryCategory) {
  const { orgId, branchId, enabled } = useTenantScope();
  return useQuery({
    queryKey: ["inventory", orgId, branchId, category],
    queryFn: () => listInventory(orgId, branchId, category),
    enabled,
  });
}

export function useStockMovements() {
  const { orgId, branchId, enabled } = useTenantScope();
  return useQuery({
    queryKey: ["stock-movements", orgId, branchId],
    queryFn: () => listStockMovements(orgId, branchId),
    enabled,
  });
}

export function usePayments() {
  const { orgId, branchId, enabled } = useTenantScope();
  return useQuery({
    queryKey: ["payments", orgId, branchId],
    queryFn: () => listPayments(orgId, branchId),
    enabled,
  });
}

export function useReportSummary(range?: string) {
  const { orgId, branchId, enabled } = useTenantScope();
  return useQuery({
    queryKey: ["reports", orgId, branchId, range],
    queryFn: () => fetchReportSummary(orgId, branchId, range),
    enabled,
  });
}

export function useReportTrend() {
  const { orgId, branchId, enabled } = useTenantScope();
  return useQuery({
    queryKey: ["report-trend", orgId, branchId],
    queryFn: () => fetchReportTrend(orgId, branchId),
    enabled,
  });
}

export function useLoyaltyProgram() {
  const { orgId, enabled } = useTenantScope();
  return useQuery({
    queryKey: ["loyalty-program", orgId],
    queryFn: () => getLoyaltyProgram(orgId),
    enabled,
  });
}

export function useLoyaltyTransactions() {
  const { orgId, enabled } = useTenantScope();
  return useQuery({
    queryKey: ["loyalty-txns", orgId],
    queryFn: () => listLoyaltyTransactions(orgId),
    enabled,
  });
}

export function useUpdateLoyaltyProgram() {
  const queryClient = useQueryClient();
  const orgId = useAuthStore((s) => s.session?.org.id ?? "");
  return useMutation({
    mutationFn: (data: Partial<LoyaltyProgram>) => updateLoyaltyProgram(orgId, data),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["loyalty-program"] });
    },
  });
}
