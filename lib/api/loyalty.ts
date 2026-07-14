import { mockRequest } from "@/lib/api/client";
import { MOCK_LOYALTY_PROGRAM, MOCK_LOYALTY_TXNS } from "@/lib/api/fixtures";
import type { LoyaltyProgram, LoyaltyTransaction } from "@/types";

export async function getLoyaltyProgram(orgId: string): Promise<LoyaltyProgram> {
  return mockRequest(() => ({ ...MOCK_LOYALTY_PROGRAM, orgId }));
}

export async function listLoyaltyTransactions(orgId: string): Promise<LoyaltyTransaction[]> {
  return mockRequest(() => MOCK_LOYALTY_TXNS.filter((t) => t.orgId === orgId));
}

export async function updateLoyaltyProgram(
  orgId: string,
  data: Partial<LoyaltyProgram>
): Promise<LoyaltyProgram> {
  return mockRequest(() => ({ ...MOCK_LOYALTY_PROGRAM, ...data, orgId }), {
    failChance: 0,
    latencyMs: 400,
  });
}
