"use client";

import { CalendarDays } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { DataTable, ErrorState, type DataTableColumn } from "@/components/shared/data-table";
import { TableSkeleton } from "@/components/shared/skeletons";
import { StatusBadge } from "@/components/shared/status-badge";
import { useBookings } from "@/lib/hooks";
import { formatDateTime } from "@/lib/utils";
import type { Booking } from "@/types";

const columns: DataTableColumn<Booking>[] = [
  {
    key: "scheduledAt",
    header: "Scheduled",
    cell: (row) => (
      <span className="whitespace-nowrap">{formatDateTime(row.scheduledAt)}</span>
    ),
  },
  {
    key: "customer",
    header: "Customer",
    cell: (row) => <span className="font-medium">{row.customerName}</span>,
  },
  {
    key: "vehicle",
    header: "Vehicle",
    cell: (row) => row.vehicleLabel,
  },
  {
    key: "package",
    header: "Package",
    cell: (row) => row.packageName,
  },
  {
    key: "branch",
    header: "Branch",
    cell: (row) => row.branchName,
  },
  {
    key: "status",
    header: "Status",
    cell: (row) => <StatusBadge status={row.status} kind="booking" />,
  },
];

export default function BookingsPage() {
  const { data: bookings, isLoading, isError, refetch } = useBookings();

  return (
    <div>
      <PageHeader
        title="Bookings"
        description="Upcoming and recent appointments across your branches."
      />

      {isError && <ErrorState onRetry={() => void refetch()} />}

      {isLoading && <TableSkeleton rows={6} cols={6} />}

      {!isLoading && !isError && bookings && bookings.length === 0 && (
        <EmptyState
          icon={CalendarDays}
          title="No bookings scheduled"
          description="When customers book online or by phone, they will appear here."
        />
      )}

      {!isLoading && !isError && bookings && bookings.length > 0 && (
        <DataTable
          columns={columns}
          data={bookings}
          getRowId={(row) => row.id}
        />
      )}
    </div>
  );
}
