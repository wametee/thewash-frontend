import { TableSkeleton } from "@/components/shared/skeletons";

export default function EmployeesLoading() {
  return (
    <div className="space-y-6">
      <div className="h-8 w-40 animate-pulse rounded-lg bg-neutral-100" />
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <TableSkeleton rows={5} cols={5} />
        </div>
        <div className="h-64 animate-pulse rounded-lg bg-neutral-100" />
      </div>
    </div>
  );
}
