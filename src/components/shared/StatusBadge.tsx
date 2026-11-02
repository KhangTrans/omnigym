import { cn } from "@/lib/utils";

export type StatusTone = "success" | "warning" | "danger" | "neutral" | "info";

const toneClass: Record<StatusTone, string> = {
  success: "bg-emerald-500/10 text-emerald-400 border-emerald-500/30",
  warning: "bg-amber-500/10 text-amber-400 border-amber-500/30",
  danger: "bg-rose-500/10 text-rose-400 border-rose-500/30",
  neutral: "bg-zinc-800 text-zinc-400 border-zinc-700",
  info: "bg-cyan-500/10 text-cyan-400 border-cyan-500/30",
};

/** Business status map -> English label + color tone. */
export const STATUS_MAP: Record<string, { label: string; tone: StatusTone }> = {
  active: { label: "Active", tone: "success" },
  approved: { label: "Approved", tone: "success" },
  completed: { label: "Completed", tone: "success" },
  paid: { label: "Paid", tone: "success" },
  pending: { label: "Pending", tone: "warning" },
  warning: { label: "Needs Attention", tone: "warning" },
  processing: { label: "Processing", tone: "warning" },
  rejected: { label: "Rejected", tone: "danger" },
  failed: { label: "Failed", tone: "danger" },
  cancelled: { label: "Cancelled", tone: "danger" },
  locked: { label: "Locked", tone: "danger" },
  draft: { label: "Draft", tone: "neutral" },
  inactive: { label: "Inactive", tone: "neutral" },
  expired: { label: "Expired", tone: "neutral" },
  scheduled: { label: "Scheduled", tone: "info" },
  refunded: { label: "Refunded", tone: "neutral" },
  upcoming: { label: "Upcoming", tone: "neutral" },
  unread: { label: "Unread", tone: "info" },
};

export function StatusBadge({
  status,
  label,
  tone,
  className,
}: {
  status?: string | undefined;
  label?: string | undefined;
  tone?: StatusTone | undefined;
  className?: string | undefined;
}) {
  const mapped = status ? STATUS_MAP[status] : undefined;
  const finalTone = tone ?? mapped?.tone ?? "neutral";
  const finalLabel = label ?? mapped?.label ?? status ?? "Unknown";

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-semibold",
        toneClass[finalTone],
        className,
      )}
    >
      <span className="size-1.5 rounded-full bg-current" />
      {finalLabel}
    </span>
  );
}
