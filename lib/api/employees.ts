import { filterByBranch, mockRequest } from "@/lib/api/client";
import { MOCK_COMMISSIONS, MOCK_USERS } from "@/lib/api/fixtures";
import type { CommissionLedgerEntry, User } from "@/types";

export async function listEmployees(orgId: string, branchId?: string | null): Promise<User[]> {
  return mockRequest(() => {
    const staff = MOCK_USERS.filter(
      (u) => u.orgId === orgId && u.role !== "owner"
    );
    return filterByBranch(staff, branchId);
  });
}

export async function listCommissions(
  orgId: string,
  branchId?: string | null
): Promise<CommissionLedgerEntry[]> {
  return mockRequest(() =>
    filterByBranch(
      MOCK_COMMISSIONS.filter((c) => c.orgId === orgId),
      branchId
    )
  );
}
