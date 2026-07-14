"use client";

import { CreditCard } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { DataTable, ErrorState, type DataTableColumn } from "@/components/shared/data-table";
import { TableSkeleton } from "@/components/shared/skeletons";
import { StatusBadge } from "@/components/shared/status-badge";
import { usePayments } from "@/lib/hooks";
import { formatCurrency, formatDateTime } from "@/lib/utils";
import type { Payment, PaymentMethod } from "@/types";

const methodLabels: Record<PaymentMethod, string> = {
  cash: "Cash",
  mpesa: "M-Pesa",
  card: "Card",
  bank_transfer: "Bank transfer",
  loyalty_points: "Loyalty points",
};

const columns: DataTableColumn<Payment>[] = [
  {
    key: "createdAt",
    header: "Date",
    cell: (row) => (
      <span className="whitespace-nowrap">{formatDateTime(row.createdAt)}</span>
    ),
  },
  {
    key: "customer",
    header: "Customer",
    cell: (row) => <span className="font-medium">{row.customerName}</span>,
  },
  {
    key: "amount",
    header: "Amount",
    cell: (row) => (
      <span className="font-medium tabular-nums">{formatCurrency(row.amount)}</span>
    ),
  },
  {
    key: "method",
    header: "Method",
    cell: (row) => methodLabels[row.method],
  },
  {
    key: "reference",
    header: "Reference",
    cell: (row) => (
      <span className="text-muted-foreground">{row.reference ?? "—"}</span>
    ),
  },
  {
    key: "status",
    header: "Status",
    cell: (row) => <StatusBadge status={row.status} kind="payment" />,
  },
];

export default function PaymentsPage() {
  const { data: payments, isLoading, isError, refetch } = usePayments();

  return (
    <div>
      <PageHeader
        title="Payments"
        description="Completed and pending transactions for wash jobs."
      />

      {isError && <ErrorState onRetry={() => void refetch()} />}

      {isLoading && <TableSkeleton rows={6} cols={6} />}

      {!isLoading && !isError && payments && payments.length === 0 && (
        <EmptyState
          icon={CreditCard}
          title="No payments yet"
          description="Payments appear here when jobs are settled at the front desk."
        />
      )}

      {!isLoading && !isError && payments && payments.length > 0 && (
        <DataTable columns={columns} data={payments} getRowId={(row) => row.id} />
      )}
    </div>
  );
}
