import { cn } from "@/lib/utils";
import type { BookingStatus, JobStatus, PaymentStatus, SubscriptionStatus } from "@/types";

type StatusTone = "default" | "success" | "warning" | "danger" | "secondary";

const toneClasses: Record<StatusTone, string> = {
  default: "bg-primary-50 text-primary-700 border-transparent",
  success: "bg-emerald-50 text-success-600 border-transparent",
  warning: "bg-amber-50 text-amber-800 border-transparent",
  danger: "bg-rose-50 text-danger-600 border-transparent",
  secondary: "bg-neutral-100 text-neutral-600 border-transparent",
};

const jobStatusMap: Record<JobStatus, { label: string; tone: StatusTone }> = {
  checked_in: { label: "Checked in", tone: "secondary" },
  in_progress: { label: "In progress", tone: "default" },
  completed: { label: "Completed", tone: "success" },
  paid: { label: "Paid", tone: "success" },
  cancelled: { label: "Cancelled", tone: "danger" },
};

const bookingStatusMap: Record<BookingStatus, { label: string; tone: StatusTone }> = {
  scheduled: { label: "Scheduled", tone: "secondary" },
  confirmed: { label: "Confirmed", tone: "default" },
  checked_in: { label: "Checked in", tone: "success" },
  cancelled: { label: "Cancelled", tone: "danger" },
  no_show: { label: "No show", tone: "warning" },
};

const paymentStatusMap: Record<PaymentStatus, { label: string; tone: StatusTone }> = {
  pending: { label: "Pending", tone: "warning" },
  completed: { label: "Paid", tone: "success" },
  failed: { label: "Failed", tone: "danger" },
  refunded: { label: "Refunded", tone: "secondary" },
};

const subscriptionStatusMap: Record<SubscriptionStatus, { label: string; tone: StatusTone }> = {
  trialing: { label: "Trial", tone: "warning" },
  active: { label: "Active", tone: "success" },
  past_due: { label: "Past due", tone: "warning" },
  suspended: { label: "Suspended", tone: "danger" },
  cancelled: { label: "Cancelled", tone: "secondary" },
};

interface StatusBadgeProps {
  status: JobStatus | BookingStatus | PaymentStatus | SubscriptionStatus;
  kind: "job" | "booking" | "payment" | "subscription";
  className?: string;
}

export function StatusBadge({ status, kind, className }: StatusBadgeProps) {
  const map =
    kind === "job"
      ? jobStatusMap
      : kind === "booking"
        ? bookingStatusMap
        : kind === "payment"
          ? paymentStatusMap
          : subscriptionStatusMap;

  const config = (map as Record<string, { label: string; tone: StatusTone }>)[status] ?? {
    label: String(status),
    tone: "secondary" as const,
  };

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium",
        toneClasses[config.tone],
        className
      )}
    >
      {config.label}
    </span>
  );
}
