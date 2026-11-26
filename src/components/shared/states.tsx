import { AlertTriangle, Inbox, RefreshCw } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { GymLoader } from "@/components/ui/gym-loader";
import { cn } from "@/lib/utils";

export function EmptyState({
  title = "No data available",
  description = "New records will appear here once added.",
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

export function LoadingState({
  label = "Loading data...",
  className,
}: {
  rows?: number;
  label?: string;
  className?: string;
}) {
  return (
    <div className={cn("flex items-center justify-center px-6 py-14", className)}>
      <GymLoader size="md" label={label} />
    </div>
  );
}

export function ErrorState({
  title = "Failed to load data",
  description = "An error occurred while loading content. Please try again.",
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
          <RefreshCw size={14} /> Retry
        </Button>
      ) : null}
    </div>
  );
}
