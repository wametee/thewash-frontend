"use client";

import { useState } from "react";
import { Package } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/data-table";
import { TableSkeleton } from "@/components/shared/skeletons";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { useInventory } from "@/lib/hooks";
import { cn, formatCurrency } from "@/lib/utils";
import type { InventoryCategory, InventoryItem } from "@/types";

function InventoryTable({ items }: { items: InventoryItem[] }) {
  if (items.length === 0) {
    return (
      <div className="rounded-lg border border-border px-4 py-12 text-center text-sm text-muted-foreground">
        No items in this category.
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-lg border border-border">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="border-b border-border bg-neutral-50">
            <tr>
              <th className="px-4 py-3 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Item
              </th>
              <th className="px-4 py-3 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                SKU
              </th>
              <th className="px-4 py-3 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Qty
              </th>
              <th className="px-4 py-3 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Reorder
              </th>
              <th className="px-4 py-3 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Unit cost
              </th>
              <th className="px-4 py-3 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Price
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border bg-background">
            {items.map((item) => {
              const lowStock = item.quantity <= item.reorderLevel;
              return (
                <tr
                  key={item.id}
                  className={cn(
                    lowStock && "bg-amber-50/80 hover:bg-amber-50"
                  )}
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{item.name}</span>
                      {lowStock && (
                        <Badge className="border-amber-200 bg-amber-100 text-amber-900">
                          Low stock
                        </Badge>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground">{item.branchName}</p>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">{item.sku}</td>
                  <td className="px-4 py-3 tabular-nums">
                    {item.quantity} {item.unit}
                  </td>
                  <td className="px-4 py-3 tabular-nums text-muted-foreground">
                    {item.reorderLevel}
                  </td>
                  <td className="px-4 py-3 tabular-nums">{formatCurrency(item.unitCost)}</td>
                  <td className="px-4 py-3 tabular-nums">
                    {item.unitPrice != null ? formatCurrency(item.unitPrice) : "—"}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function InventoryTab({ category }: { category: InventoryCategory }) {
  const { data, isLoading, isError, refetch } = useInventory(category);

  if (isError) {
    return <ErrorState onRetry={() => void refetch()} />;
  }

  if (isLoading) {
    return <TableSkeleton rows={5} cols={6} />;
  }

  if (!data || data.length === 0) {
    return (
      <EmptyState
        icon={Package}
        title="No inventory items"
        description="Add retail products or consumables to track stock levels."
      />
    );
  }

  return <InventoryTable items={data} />;
}

export default function InventoryPage() {
  const [tab, setTab] = useState<InventoryCategory>("retail");

  return (
    <div>
      <PageHeader
        title="Inventory"
        description="Retail products and wash consumables with reorder alerts."
      />

      <Tabs
        value={tab}
        onValueChange={(v) => setTab(v as InventoryCategory)}
      >
        <TabsList>
          <TabsTrigger value="retail">Retail</TabsTrigger>
          <TabsTrigger value="consumable">Consumables</TabsTrigger>
        </TabsList>
        <TabsContent value="retail">
          <InventoryTab category="retail" />
        </TabsContent>
        <TabsContent value="consumable">
          <InventoryTab category="consumable" />
        </TabsContent>
      </Tabs>
    </div>
  );
}
