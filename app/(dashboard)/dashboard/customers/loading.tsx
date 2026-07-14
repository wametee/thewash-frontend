import { TableSkeleton } from "@/components/shared/skeletons";

export default function CustomersLoading() {
  return (
    <div className="space-y-6">
      <div className="h-8 w-44 animate-pulse rounded-lg bg-neutral-100" />
      <TableSkeleton rows={6} cols={5} />
    </div>
  );
}
