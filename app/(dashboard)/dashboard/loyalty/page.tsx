"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Gift } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { DataTable, ErrorState, type DataTableColumn } from "@/components/shared/data-table";
import { TableSkeleton } from "@/components/shared/skeletons";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  useLoyaltyProgram,
  useLoyaltyTransactions,
  useUpdateLoyaltyProgram,
} from "@/lib/hooks";
import { formatDateTime } from "@/lib/utils";
import type { LoyaltyTransaction } from "@/types";

const programSchema = z.object({
  pointsPerCurrency: z.number().min(0.01, "Must be greater than zero"),
  redemptionThreshold: z.number().int().min(1, "At least 1 point"),
  redemptionValue: z.number().min(1, "Redemption value required"),
});

type ProgramForm = z.infer<typeof programSchema>;

const txnColumns: DataTableColumn<LoyaltyTransaction>[] = [
  {
    key: "date",
    header: "Date",
    cell: (row) => formatDateTime(row.createdAt),
  },
  {
    key: "customer",
    header: "Customer",
    cell: (row) => <span className="font-medium">{row.customerName}</span>,
  },
  {
    key: "type",
    header: "Type",
    cell: (row) => (
      <span className="capitalize text-muted-foreground">{row.type}</span>
    ),
  },
  {
    key: "points",
    header: "Points",
    cell: (row) => (
      <span
        className={
          row.points >= 0 ? "font-medium text-success-600" : "font-medium text-danger-600"
        }
      >
        {row.points >= 0 ? "+" : ""}
        {row.points}
      </span>
    ),
  },
  {
    key: "description",
    header: "Description",
    cell: (row) => row.description,
  },
];

export default function LoyaltyPage() {
  const { data: program, isLoading, isError, refetch } = useLoyaltyProgram();
  const {
    data: transactions,
    isLoading: txLoading,
    isError: txError,
    refetch: refetchTx,
  } = useLoyaltyTransactions();
  const updateProgram = useUpdateLoyaltyProgram();

  const form = useForm<ProgramForm>({
    resolver: zodResolver(programSchema),
    defaultValues: {
      pointsPerCurrency: 1,
      redemptionThreshold: 100,
      redemptionValue: 50,
    },
  });

  useEffect(() => {
    if (program) {
      form.reset({
        pointsPerCurrency: program.pointsPerCurrency,
        redemptionThreshold: program.redemptionThreshold,
        redemptionValue: program.redemptionValue,
      });
    }
  }, [program, form]);

  const onSave = form.handleSubmit(async (values) => {
    try {
      await updateProgram.mutateAsync(values);
      toast.success("Loyalty program updated");
    } catch {
      toast.error("Could not save program settings");
    }
  });

  return (
    <div>
      <PageHeader
        title="Loyalty"
        description="Configure earn rules and review point activity."
      />

      <div className="mb-8 grid gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">Program settings</CardTitle>
            <CardDescription>
              Points earned per currency unit and redemption rules.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isError && <ErrorState onRetry={() => void refetch()} />}
            {isLoading && (
              <div className="space-y-4">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="h-10 animate-pulse rounded-lg bg-neutral-100" />
                ))}
              </div>
            )}
            {!isLoading && !isError && program && (
              <form onSubmit={onSave} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="pointsPerCurrency">Points per KES spent</Label>
                  <Input
                    id="pointsPerCurrency"
                    type="number"
                    step="0.01"
                    {...form.register("pointsPerCurrency", { valueAsNumber: true })}
                  />
                  {form.formState.errors.pointsPerCurrency && (
                    <p className="text-sm text-danger-600" role="alert">
                      {form.formState.errors.pointsPerCurrency.message}
                    </p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="redemptionThreshold">Redemption threshold (points)</Label>
                  <Input
                    id="redemptionThreshold"
                    type="number"
                    {...form.register("redemptionThreshold", { valueAsNumber: true })}
                  />
                  {form.formState.errors.redemptionThreshold && (
                    <p className="text-sm text-danger-600" role="alert">
                      {form.formState.errors.redemptionThreshold.message}
                    </p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="redemptionValue">Redemption value (KES)</Label>
                  <Input
                    id="redemptionValue"
                    type="number"
                    {...form.register("redemptionValue", { valueAsNumber: true })}
                  />
                  {form.formState.errors.redemptionValue && (
                    <p className="text-sm text-danger-600" role="alert">
                      {form.formState.errors.redemptionValue.message}
                    </p>
                  )}
                </div>
                <Button type="submit" isLoading={updateProgram.isPending}>
                  Save changes
                </Button>
              </form>
            )}
          </CardContent>
        </Card>

        <div className="lg:col-span-3">
          <h2 className="mb-3 text-sm font-semibold text-foreground">Transaction log</h2>
          {txError && <ErrorState onRetry={() => void refetchTx()} />}
          {txLoading && <TableSkeleton rows={5} cols={5} />}
          {!txLoading && !txError && transactions && transactions.length === 0 && (
            <EmptyState
              icon={Gift}
              title="No loyalty activity"
              description="Earn and redeem events will show up here as customers wash."
            />
          )}
          {!txLoading && !txError && transactions && transactions.length > 0 && (
            <DataTable
              columns={txnColumns}
              data={transactions}
              getRowId={(row) => row.id}
            />
          )}
        </div>
      </div>
    </div>
  );
}
