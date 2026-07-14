import { TableSkeleton } from "@/components/shared/skeletons";

export default function BookingsLoading() {
  return (
    <div className="space-y-6">
      <div className="h-8 w-40 animate-pulse rounded-lg bg-neutral-100" />
      <TableSkeleton rows={6} cols={6} />
    </div>
  );
}
