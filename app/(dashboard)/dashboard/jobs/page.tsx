"use client";

import { useMemo, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Plus, User } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/data-table";
import { TableSkeleton } from "@/components/shared/skeletons";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useCreateWalkIn, useJobs, useTransitionJob } from "@/lib/hooks";
import { useAuthStore, useUIStore } from "@/lib/stores";
import { cn, formatCurrency } from "@/lib/utils";
import type { Job, JobStatus } from "@/types";
import { Briefcase } from "lucide-react";

const COLUMNS: { status: JobStatus; title: string; hint: string }[] = [
  { status: "checked_in", title: "Checked in", hint: "Waiting bay" },
  { status: "in_progress", title: "In progress", hint: "Being washed" },
  { status: "completed", title: "Completed", hint: "Ready for payment" },
  { status: "paid", title: "Paid", hint: "Done today" },
];

const NEXT: Partial<Record<JobStatus, JobStatus>> = {
  checked_in: "in_progress",
  in_progress: "completed",
  completed: "paid",
};

const walkInSchema = z.object({
  customerName: z.string().min(2, "Customer name is required"),
  vehicleLabel: z.string().min(3, "Vehicle / plate is required"),
  packageName: z.string().min(1),
  totalAmount: z.number().min(1, "Amount is required"),
});

type WalkInForm = z.infer<typeof walkInSchema>;

function JobCard({
  job,
  onAdvance,
  isAdvancing,
}: {
  job: Job;
  onAdvance: (job: Job) => void;
  isAdvancing: boolean;
}) {
  const next = NEXT[job.status];
  return (
    <article
      className="rounded-lg border border-border bg-background p-3 shadow-sm focus-within:ring-2 focus-within:ring-ring"
      tabIndex={0}
      aria-label={`${job.customerName}, ${job.packageName}, ${job.status}`}
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-sm font-semibold text-foreground">{job.customerName}</p>
          <p className="mt-0.5 text-xs text-muted-foreground">{job.vehicleLabel}</p>
        </div>
        <Badge variant="secondary" className="shrink-0">
          {formatCurrency(job.totalAmount)}
        </Badge>
      </div>
      <p className="mt-2 text-xs font-medium text-primary-700">{job.packageName}</p>
      <div className="mt-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          {job.attendantName ? (
            <>
              <Avatar className="size-5">
                <AvatarFallback className="text-[9px]">
                  {job.attendantName
                    .split(" ")
                    .map((n) => n[0])
                    .join("")}
                </AvatarFallback>
              </Avatar>
              {job.attendantName.split(" ")[0]}
            </>
          ) : (
            <>
              <User className="size-3.5" aria-hidden />
              Unassigned
            </>
          )}
        </div>
        {next && (
          <Button
            size="sm"
            variant="outline"
            className="h-7 text-xs"
            disabled={isAdvancing}
            onClick={() => onAdvance(job)}
          >
            → {next.replace(/_/g, " ")}
          </Button>
        )}
      </div>
    </article>
  );
}

function JobsBoard() {
  const searchParams = useSearchParams();
  const [walkInOpen, setWalkInOpen] = useState(searchParams.get("action") === "walk-in");
  const [attendantFilter, setAttendantFilter] = useState<string>("all");

  const { data: jobs, isLoading, isError, refetch } = useJobs(
    attendantFilter === "all" ? undefined : { attendantId: attendantFilter }
  );
  const transition = useTransitionJob();
  const createWalkIn = useCreateWalkIn();
  const session = useAuthStore((s) => s.session);
  const activeBranchId = useUIStore((s) => s.activeBranchId);

  const form = useForm<WalkInForm>({
    resolver: zodResolver(walkInSchema),
    defaultValues: {
      customerName: "",
      vehicleLabel: "",
      packageName: "Express Wash",
      totalAmount: 800,
    },
  });

  const attendants = useMemo(() => {
    const map = new Map<string, string>();
    jobs?.forEach((j) => {
      if (j.attendantId && j.attendantName) map.set(j.attendantId, j.attendantName);
    });
    return Array.from(map.entries());
  }, [jobs]);

  const byStatus = useMemo(() => {
    const map: Record<string, Job[]> = {};
    COLUMNS.forEach((c) => {
      map[c.status] = [];
    });
    jobs?.forEach((j) => {
      if (map[j.status]) map[j.status].push(j);
    });
    return map;
  }, [jobs]);

  const handleAdvance = async (job: Job) => {
    const next = NEXT[job.status];
    if (!next) return;
    try {
      await transition.mutateAsync({ jobId: job.id, status: next });
      toast.success(`Moved to ${next.replace(/_/g, " ")}`);
    } catch {
      toast.error("Could not update job status");
    }
  };

  const onWalkIn = form.handleSubmit(async (values) => {
    if (!session) return;
    const branchId = activeBranchId ?? session.branches[0]?.id ?? "br_1";
    try {
      await createWalkIn.mutateAsync({
        orgId: session.org.id,
        branchId,
        ...values,
      });
      toast.success("Walk-in checked in");
      setWalkInOpen(false);
      form.reset();
    } catch {
      toast.error("Could not create walk-in");
    }
  });

  return (
    <div>
      <PageHeader
        title="Live job board"
        description="Move vehicles through the wash bay in real time."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Select value={attendantFilter} onValueChange={setAttendantFilter}>
              <SelectTrigger className="h-9 w-full sm:w-[160px]" aria-label="Filter by attendant">
                <SelectValue placeholder="All attendants" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All attendants</SelectItem>
                {attendants.map(([id, name]) => (
                  <SelectItem key={id} value={id}>
                    {name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button onClick={() => setWalkInOpen(true)}>
              <Plus className="size-4" />
              New walk-in
            </Button>
          </div>
        }
      />

      {isError && <ErrorState onRetry={() => void refetch()} />}

      {isLoading && <TableSkeleton rows={4} cols={4} />}

      {!isLoading && !isError && jobs && jobs.length === 0 && (
        <EmptyState
          icon={Briefcase}
          title="No jobs yet today"
          description="Check in a walk-in or convert a booking to get the board moving."
          actionLabel="New walk-in"
          onAction={() => setWalkInOpen(true)}
        />
      )}

      {!isLoading && !isError && jobs && jobs.length > 0 && (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {COLUMNS.map((col) => (
            <section
              key={col.status}
              aria-labelledby={`col-${col.status}`}
              className="flex min-h-[320px] flex-col rounded-lg border border-border bg-neutral-50/80"
            >
              <header className="flex items-center justify-between border-b border-border px-3 py-2.5">
                <div>
                  <h2 id={`col-${col.status}`} className="text-sm font-semibold">
                    {col.title}
                  </h2>
                  <p className="text-xs text-muted-foreground">{col.hint}</p>
                </div>
                <span
                  className={cn(
                    "flex size-6 items-center justify-center rounded-md text-xs font-semibold",
                    "bg-primary-50 text-primary-700"
                  )}
                >
                  {byStatus[col.status]?.length ?? 0}
                </span>
              </header>
              <div className="flex flex-1 flex-col gap-2 p-2">
                {(byStatus[col.status] ?? []).map((job) => (
                  <JobCard
                    key={job.id}
                    job={job}
                    onAdvance={handleAdvance}
                    isAdvancing={transition.isPending}
                  />
                ))}
                {(byStatus[col.status] ?? []).length === 0 && (
                  <p className="px-2 py-6 text-center text-xs text-muted-foreground">
                    No vehicles here
                  </p>
                )}
              </div>
            </section>
          ))}
        </div>
      )}

      <Dialog open={walkInOpen} onOpenChange={setWalkInOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>New walk-in</DialogTitle>
            <DialogDescription>
              Check a customer in without a prior booking.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={onWalkIn} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="customerName">Customer name</Label>
              <Input id="customerName" {...form.register("customerName")} />
              {form.formState.errors.customerName && (
                <p className="text-sm text-danger-600" role="alert">
                  {form.formState.errors.customerName.message}
                </p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="vehicleLabel">Vehicle / plate</Label>
              <Input
                id="vehicleLabel"
                placeholder="Toyota Wish · KDA 123A"
                {...form.register("vehicleLabel")}
              />
              {form.formState.errors.vehicleLabel && (
                <p className="text-sm text-danger-600" role="alert">
                  {form.formState.errors.vehicleLabel.message}
                </p>
              )}
            </div>
            <div className="space-y-2">
              <Label>Package</Label>
              <Select
                value={form.watch("packageName")}
                onValueChange={(v) => {
                  form.setValue("packageName", v);
                  const prices: Record<string, number> = {
                    "Express Wash": 800,
                    "Standard Detail": 1500,
                    "Premium Shine": 2800,
                    "Interior Only": 1200,
                  };
                  form.setValue("totalAmount", prices[v] ?? 800);
                }}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Express Wash">Express Wash</SelectItem>
                  <SelectItem value="Standard Detail">Standard Detail</SelectItem>
                  <SelectItem value="Premium Shine">Premium Shine</SelectItem>
                  <SelectItem value="Interior Only">Interior Only</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="totalAmount">Amount (KES)</Label>
              <Input
                id="totalAmount"
                type="number"
                {...form.register("totalAmount", { valueAsNumber: true })}
              />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setWalkInOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" isLoading={createWalkIn.isPending}>
                Check in
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default function JobsPage() {
  return (
    <Suspense fallback={<TableSkeleton rows={4} cols={4} />}>
      <JobsBoard />
    </Suspense>
  );
}
