import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function StatCard({
  label,
  value,
  hint,
  trend,
  icon: Icon,
  badge,
  className,
}: {
  label: string;
  value: string;
  hint?: string;
  trend?: { value: string; direction: "up" | "down" };
  icon?: LucideIcon;
  badge?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "card-surface p-3.5 sm:p-5 bg-[#0c1424]/70 border border-[#1a2438] rounded-2xl backdrop-blur-sm min-w-0 overflow-hidden transition-all",
        className
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <p className="text-xs sm:text-sm font-medium text-zinc-400 truncate">{label}</p>
        {Icon ? (
          <span className="grid size-7 sm:size-8 shrink-0 place-items-center rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <Icon size={14} className="sm:size-4" />
          </span>
        ) : (
          badge
        )}
      </div>
      <div className="mt-2 sm:mt-3 flex flex-wrap items-baseline gap-1.5 sm:gap-2">
        <p className="font-display text-lg sm:text-2xl font-bold tracking-tight text-white truncate">
          {value}
        </p>
        {trend ? (
          <span
            className={cn(
              "inline-flex items-center gap-0.5 sm:gap-1 rounded-md px-1.5 py-0.5 text-[10px] sm:text-xs font-semibold shrink-0",
              trend.direction === "up"
                ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                : "bg-rose-500/10 text-rose-400 border border-rose-500/20",
            )}
          >
            {trend.direction === "up" ? <ArrowUpRight size={11} /> : <ArrowDownRight size={11} />}
            {trend.value}
          </span>
        ) : null}
      </div>
      {hint ? <p className="mt-1.5 text-[11px] sm:text-xs text-zinc-400 truncate">{hint}</p> : null}
    </div>
  );
}
