import { TableSkeleton } from "@/components/shared/skeletons";

export default function LoyaltyLoading() {
  return (
    <div className="space-y-6">
      <div className="h-8 w-28 animate-pulse rounded-lg bg-neutral-100" />
      <div className="grid gap-6 lg:grid-cols-5">
        <div className="h-72 animate-pulse rounded-lg bg-neutral-100 lg:col-span-2" />
        <div className="lg:col-span-3">
          <TableSkeleton rows={5} cols={5} />
        </div>
      </div>
    </div>
  );
}
