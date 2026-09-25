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
    <div className={cn("card-surface p-5 bg-[#0c1424]/70 border border-[#1a2438] rounded-2xl backdrop-blur-sm", className)}>
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-zinc-400">{label}</p>
        {Icon ? (
          <span className="grid size-8 place-items-center rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <Icon size={16} />
          </span>
        ) : (
          badge
        )}
      </div>
      <div className="mt-3 flex flex-wrap items-baseline gap-2">
        <p className="font-display text-2xl font-bold tracking-tight text-white">{value}</p>
        {trend ? (
          <span
            className={cn(
              "inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-xs font-semibold",
              trend.direction === "up"
                ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                : "bg-rose-500/10 text-rose-400 border border-rose-500/20",
            )}
          >
            {trend.direction === "up" ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
            {trend.value}
          </span>
        ) : null}
      </div>
      {hint ? <p className="mt-2 text-xs text-zinc-400">{hint}</p> : null}
    </div>
  );
}
