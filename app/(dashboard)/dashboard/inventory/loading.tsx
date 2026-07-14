import { TableSkeleton } from "@/components/shared/skeletons";

export default function InventoryLoading() {
  return (
    <div className="space-y-6">
      <div className="h-8 w-36 animate-pulse rounded-lg bg-neutral-100" />
      <div className="h-10 w-56 animate-pulse rounded-lg bg-neutral-100" />
      <TableSkeleton rows={5} cols={6} />
    </div>
  );
}
