import { filterByBranch, mockRequest } from "@/lib/api/client";
import { MOCK_INVENTORY, MOCK_STOCK_MOVEMENTS } from "@/lib/api/fixtures";
import type { InventoryCategory, InventoryItem, StockMovement } from "@/types";

export async function listInventory(
  orgId: string,
  branchId?: string | null,
  category?: InventoryCategory
): Promise<InventoryItem[]> {
  return mockRequest(() => {
    let items = filterByBranch(
      MOCK_INVENTORY.filter((i) => i.orgId === orgId),
      branchId
    );
    if (category) items = items.filter((i) => i.category === category);
    return items;
  });
}

export async function listStockMovements(
  orgId: string,
  branchId?: string | null
): Promise<StockMovement[]> {
  return mockRequest(() =>
    filterByBranch(
      MOCK_STOCK_MOVEMENTS.filter((m) => m.orgId === orgId),
      branchId
    )
  );
}
