import { filterByBranch, mockRequest } from "@/lib/api/client";
import { MOCK_BOOKINGS } from "@/lib/api/fixtures";
import type { Booking } from "@/types";

export async function listBookings(orgId: string, branchId?: string | null): Promise<Booking[]> {
  return mockRequest(() =>
    filterByBranch(
      MOCK_BOOKINGS.filter((b) => b.orgId === orgId),
      branchId
    )
  );
}
