import { AlertTriangle, Inbox, RefreshCw } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export function EmptyState({
  title = "Chưa có dữ liệu",
  description = "Dữ liệu sẽ xuất hiện tại đây khi có bản ghi mới.",
  icon: Icon = Inbox,
  action,
  className,
}: {
  title?: string;
  description?: string;
  icon?: LucideIcon;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col items-center gap-3 px-6 py-14 text-center", className)}>
      <span className="grid size-12 place-items-center rounded-xl bg-zinc-800 text-zinc-400">
        <Icon size={22} />
      </span>
      <div className="space-y-1">
        <p className="font-semibold text-zinc-200">{title}</p>
        <p className="mx-auto max-w-sm text-sm text-zinc-400">{description}</p>
      </div>
      {action}
    </div>
  );
}

export function LoadingState({ rows = 4, className }: { rows?: number; className?: string }) {
  return (
    <div className={cn("space-y-3 p-5", className)} aria-label="Đang tải dữ liệu">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex items-center gap-4">
          <Skeleton className="size-10 rounded-lg" />
          <Skeleton className="h-4 flex-1" />
          <Skeleton className="h-4 w-24" />
        </div>
      ))}
      <p className="pt-1 text-center text-xs text-zinc-400">Đang tải dữ liệu…</p>
    </div>
  );
}

export function ErrorState({
  title = "Không tải được dữ liệu",
  description = "Đã xảy ra lỗi khi tải nội dung. Vui lòng thử lại.",
  onRetry,
  className,
}: {
  title?: string;
  description?: string;
  onRetry?: () => void;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col items-center gap-3 px-6 py-14 text-center", className)}>
      <span className="grid size-12 place-items-center rounded-xl bg-rose-500/10 text-rose-400 border border-rose-500/20">
        <AlertTriangle size={22} />
      </span>
      <div className="space-y-1">
        <p className="font-semibold text-white">{title}</p>
        <p className="mx-auto max-w-sm text-sm text-zinc-400">{description}</p>
      </div>
      {onRetry ? (
        <Button variant="outline" onClick={onRetry}>
          <RefreshCw size={14} /> Thử lại
        </Button>
      ) : null}
    </div>
  );
}
