"use client";

import { UserCog } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { DataTable, ErrorState, type DataTableColumn } from "@/components/shared/data-table";
import { TableSkeleton } from "@/components/shared/skeletons";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useCommissions, useEmployees } from "@/lib/hooks";
import { cn, formatCurrency, formatDate } from "@/lib/utils";
import type { PayModel, User, UserRole } from "@/types";

const roleLabels: Record<UserRole, string> = {
  owner: "Owner",
  branch_admin: "Branch admin",
  front_desk: "Front desk",
  attendant: "Attendant",
  accountant: "Accountant",
};

const payModelLabels: Record<PayModel, string> = {
  salary: "Salary",
  commission: "Commission",
  hybrid: "Salary + commission",
};

const columns: DataTableColumn<User>[] = [
  {
    key: "name",
    header: "Name",
    cell: (row) => (
      <span className="font-medium">
        {row.firstName} {row.lastName}
      </span>
    ),
  },
  {
    key: "role",
    header: "Role",
    cell: (row) => (
      <Badge variant="secondary" className="capitalize">
        {roleLabels[row.role]}
      </Badge>
    ),
  },
  {
    key: "pay",
    header: "Pay model",
    cell: (row) => (row.payModel ? payModelLabels[row.payModel] : "—"),
  },
  {
    key: "rate",
    header: "Commission",
    cell: (row) =>
      row.commissionRate != null ? `${(row.commissionRate * 100).toFixed(0)}%` : "—",
  },
  {
    key: "status",
    header: "Status",
    cell: (row) => (
      <span className={row.isActive ? "text-success-600" : "text-muted-foreground"}>
        {row.isActive ? "Active" : "Inactive"}
      </span>
    ),
  },
];

export default function EmployeesPage() {
  const { data: employees, isLoading, isError, refetch } = useEmployees();
  const {
    data: commissions,
    isLoading: commissionsLoading,
    isError: commissionsError,
    refetch: refetchCommissions,
  } = useCommissions();

  const commissionTotal =
    commissions?.reduce((sum, entry) => sum + entry.amount, 0) ?? 0;

  return (
    <div>
      <PageHeader
        title="Employees"
        description="Staff roles, pay models, and commission payouts."
      />

      {isError && <ErrorState onRetry={() => void refetch()} />}

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          {isLoading && <TableSkeleton rows={5} cols={5} />}

          {!isLoading && !isError && employees && employees.length === 0 && (
            <EmptyState
              icon={UserCog}
              title="No staff on this branch"
              description="Invite team members from settings or switch to another branch."
            />
          )}

          {!isLoading && !isError && employees && employees.length > 0 && (
            <DataTable columns={columns} data={employees} getRowId={(row) => row.id} />
          )}
        </div>

        <aside>
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Commission summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {commissionsError && (
                <ErrorState
                  message="Could not load commissions."
                  onRetry={() => void refetchCommissions()}
                />
              )}
              {commissionsLoading && (
                <div className="space-y-2">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <div key={i} className="h-8 animate-pulse rounded bg-neutral-100" />
                  ))}
                </div>
              )}
              {!commissionsLoading && !commissionsError && commissions && (
                <>
                  <div className="rounded-lg bg-primary-50 px-3 py-2">
                    <p className="text-xs text-muted-foreground">Total paid (period)</p>
                    <p className="text-xl font-semibold text-primary-700">
                      {formatCurrency(commissionTotal)}
                    </p>
                  </div>
                  <ul className="max-h-64 space-y-2 overflow-y-auto text-sm">
                    {commissions.length === 0 && (
                      <li className="text-muted-foreground">No commission entries yet.</li>
                    )}
                    {commissions.slice(0, 8).map((entry) => (
                      <li
                        key={entry.id}
                        className="flex items-start justify-between gap-2 border-b border-border pb-2 last:border-0"
                      >
                        <div>
                          <p className="font-medium">{entry.employeeName}</p>
                          <p className="text-xs text-muted-foreground">
                            {formatDate(entry.createdAt)} · {(entry.rate * 100).toFixed(0)}%
                          </p>
                        </div>
                        <span className={cn("shrink-0 font-medium tabular-nums")}>
                          {formatCurrency(entry.amount)}
                        </span>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  );
}
