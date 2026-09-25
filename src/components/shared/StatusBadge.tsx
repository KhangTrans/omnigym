import { cn } from "@/lib/utils";

export type StatusTone = "success" | "warning" | "danger" | "neutral" | "info";

const toneClass: Record<StatusTone, string> = {
  success: "bg-emerald-500/10 text-emerald-400 border-emerald-500/30",
  warning: "bg-amber-500/10 text-amber-400 border-amber-500/30",
  danger: "bg-rose-500/10 text-rose-400 border-rose-500/30",
  neutral: "bg-zinc-800 text-zinc-400 border-zinc-700",
  info: "bg-cyan-500/10 text-cyan-400 border-cyan-500/30",
};

/** Bản đồ trạng thái nghiệp vụ -> nhãn tiếng Việt + màu. */
export const STATUS_MAP: Record<string, { label: string; tone: StatusTone }> = {
  active: { label: "Đang hoạt động", tone: "success" },
  approved: { label: "Đã duyệt", tone: "success" },
  completed: { label: "Hoàn thành", tone: "success" },
  paid: { label: "Đã thanh toán", tone: "success" },
  pending: { label: "Chờ xử lý", tone: "warning" },
  warning: { label: "Cần chú ý", tone: "warning" },
  processing: { label: "Đang xử lý", tone: "warning" },
  rejected: { label: "Bị từ chối", tone: "danger" },
  failed: { label: "Thất bại", tone: "danger" },
  cancelled: { label: "Đã huỷ", tone: "danger" },
  locked: { label: "Đã khoá", tone: "danger" },
  draft: { label: "Bản nháp", tone: "neutral" },
  inactive: { label: "Không hoạt động", tone: "neutral" },
  expired: { label: "Hết hạn", tone: "neutral" },
  scheduled: { label: "Sắp diễn ra", tone: "info" },
  refunded: { label: "Đã hoàn tiền", tone: "neutral" },
  upcoming: { label: "Sắp tới", tone: "neutral" },
  unread: { label: "Chưa đọc", tone: "info" },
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
  const finalLabel = label ?? mapped?.label ?? status ?? "Không rõ";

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
