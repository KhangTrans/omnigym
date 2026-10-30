import type { ReactNode } from "react";
import { PageHeader } from "@/components/shared/PageHeader";
import { cn } from "@/lib/utils";

export function CPage({
  title,
  description,
  parent,
  actions,
  children,
}: {
  title: string;
  description?: string;
  parent?: { label: string; to: string };
  actions?: ReactNode;
  children: ReactNode;
}) {
  const crumbs = [
    { label: "Member Portal", to: "/customer/dashboard" },
    ...(parent ? [parent] : []),
    { label: title },
  ];
  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <PageHeader title={title} breadcrumbs={crumbs} {...(description ? { description } : {})} {...(actions ? { actions } : {})} />
      {children}
    </div>
  );
}

export function Panel({
  title,
  action,
  children,
  className,
}: {
  title?: ReactNode;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("p-4 sm:p-5 bg-[#111622] border border-white/[0.07] rounded-xl shadow-xs", className)}>
      {title ? (
        <header className="mb-3.5 flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-white/[0.06]">
          <h2 className="font-semibold text-white text-sm sm:text-base">{title}</h2>
          {action}
        </header>
      ) : null}
      {children}
    </section>
  );
}

export function ProgressBar({ value, className }: { value: number; className?: string }) {
  return (
    <div className={cn("h-2 overflow-hidden rounded-full bg-zinc-800", className)}>
      <div className="h-full rounded-full bg-emerald-500 transition-all duration-300" style={{ width: `${Math.min(100, Math.max(0, value))}%` }} />
    </div>
  );
}

export function daysBetween(a: string | Date, b: string | Date) {
  return Math.ceil((new Date(b).getTime() - new Date(a).getTime()) / 86400000);
}

/** Ngày hiện tại cố định cho dữ liệu mẫu. */
export const TODAY = "2026-09-25";

export function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
  return (
    <div className="space-y-1.5">
      <label className="text-xs font-semibold text-zinc-300">{label}</label>
      {children}
      {hint ? <p className="text-[11px] text-zinc-500">{hint}</p> : null}
    </div>
  );
}
