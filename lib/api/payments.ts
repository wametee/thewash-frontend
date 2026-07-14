import { filterByBranch, mockRequest } from "@/lib/api/client";
import { MOCK_PAYMENTS } from "@/lib/api/fixtures";
import type { Payment } from "@/types";

export async function listPayments(orgId: string, branchId?: string | null): Promise<Payment[]> {
  return mockRequest(() =>
    filterByBranch(
      MOCK_PAYMENTS.filter((p) => p.orgId === orgId),
      branchId
    )
  );
}
