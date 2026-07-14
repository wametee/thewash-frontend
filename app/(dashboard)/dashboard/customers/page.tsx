"use client";

import { useEffect, useMemo, useState } from "react";
import { Search, Users } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { DataTable, ErrorState, type DataTableColumn } from "@/components/shared/data-table";
import { TableSkeleton } from "@/components/shared/skeletons";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useCustomer, useCustomerVehicles, useCustomers } from "@/lib/hooks";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { Customer } from "@/types";

const columns: DataTableColumn<Customer>[] = [
  {
    key: "name",
    header: "Customer",
    cell: (row) => (
      <span className="font-medium">
        {row.firstName} {row.lastName}
      </span>
    ),
  },
  {
    key: "phone",
    header: "Phone",
    cell: (row) => row.phone,
  },
  {
    key: "loyalty",
    header: "Points",
    cell: (row) => (
      <span className="tabular-nums">{row.loyaltyPoints.toLocaleString()}</span>
    ),
  },
  {
    key: "visits",
    header: "Visits",
    cell: (row) => row.visitCount,
  },
  {
    key: "spent",
    header: "Total spent",
    cell: (row) => formatCurrency(row.totalSpent),
  },
];

function CustomerDetailDialog({
  customerId,
  open,
  onOpenChange,
}: {
  customerId: string | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { data: customer, isLoading: customerLoading } = useCustomer(customerId);
  const { data: vehicles, isLoading: vehiclesLoading } = useCustomerVehicles(customerId);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Customer profile</DialogTitle>
          <DialogDescription>Contact details, loyalty, and registered vehicles.</DialogDescription>
        </DialogHeader>

        {customerLoading && (
          <div className="space-y-3 py-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-4 animate-pulse rounded bg-neutral-100" />
            ))}
          </div>
        )}

        {customer && (
          <div className="space-y-4">
            <div>
              <p className="text-lg font-semibold">
                {customer.firstName} {customer.lastName}
              </p>
              <p className="text-sm text-muted-foreground">{customer.phone}</p>
              {customer.email && (
                <p className="text-sm text-muted-foreground">{customer.email}</p>
              )}
              <p className="mt-1 text-xs text-muted-foreground">
                Customer since {formatDate(customer.createdAt)}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3 rounded-lg border border-border bg-neutral-50/80 p-3 sm:grid-cols-3">
              <div>
                <p className="text-xs text-muted-foreground">Loyalty points</p>
                <p className="text-sm font-semibold tabular-nums">
                  {customer.loyaltyPoints.toLocaleString()}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Visits</p>
                <p className="text-sm font-semibold">{customer.visitCount}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Total spent</p>
                <p className="text-sm font-semibold">{formatCurrency(customer.totalSpent)}</p>
              </div>
            </div>

            <div>
              <p className="mb-2 text-sm font-medium">Vehicles</p>
              {vehiclesLoading && (
                <div className="space-y-2">
                  {Array.from({ length: 2 }).map((_, i) => (
                    <div key={i} className="h-10 animate-pulse rounded-lg bg-neutral-100" />
                  ))}
                </div>
              )}
              {!vehiclesLoading && vehicles && vehicles.length === 0 && (
                <p className="text-sm text-muted-foreground">No vehicles on file.</p>
              )}
              {!vehiclesLoading && vehicles && vehicles.length > 0 && (
                <ul className="space-y-2">
                  {vehicles.map((v) => (
                    <li
                      key={v.id}
                      className="flex items-center justify-between rounded-lg border border-border px-3 py-2 text-sm"
                    >
                      <span>
                        {v.make} {v.model} · {v.plateNumber}
                      </span>
                      <Badge variant="secondary" className="capitalize">
                        {v.vehicleType}
                      </Badge>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

export default function CustomersPage() {
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  useEffect(() => {
    const t = window.setTimeout(() => setDebouncedSearch(searchInput.trim()), 300);
    return () => window.clearTimeout(t);
  }, [searchInput]);

  const searchQuery = debouncedSearch || undefined;
  const { data: customers, isLoading, isError, refetch } = useCustomers(searchQuery);

  const filtered = useMemo(() => customers ?? [], [customers]);

  const openCustomer = (row: Customer) => {
    setSelectedId(row.id);
    setDialogOpen(true);
  };

  return (
    <div>
      <PageHeader
        title="Customers"
        description="Search profiles, loyalty balances, and vehicle history."
        actions={
          <div className="relative w-full sm:w-64">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden
            />
            <Input
              className="pl-9"
              placeholder="Search name or phone…"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              aria-label="Search customers"
            />
          </div>
        }
      />

      {isError && <ErrorState onRetry={() => void refetch()} />}

      {isLoading && <TableSkeleton rows={6} cols={5} />}

      {!isLoading && !isError && filtered.length === 0 && (
        <EmptyState
          icon={Users}
          title={searchQuery ? "No matches" : "No customers yet"}
          description={
            searchQuery
              ? "Try a different name or phone number."
              : "Walk-ins and bookings will build your customer list over time."
          }
        />
      )}

      {!isLoading && !isError && filtered.length > 0 && (
        <DataTable
          columns={columns}
          data={filtered}
          getRowId={(row) => row.id}
          onRowClick={openCustomer}
        />
      )}

      <CustomerDetailDialog
        customerId={selectedId}
        open={dialogOpen}
        onOpenChange={setDialogOpen}
      />
    </div>
  );
}
