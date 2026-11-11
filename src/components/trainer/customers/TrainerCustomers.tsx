"use client";

import React from "react";
import useSWR from "swr";
import { RefreshCw, Sparkles, Calendar, PackagePlus } from "lucide-react";

import { Avatar, ButtonLink, OPage, TextLink } from "@/components/ops/kit";
import { DataTable, type Column } from "@/components/shared/DataTable";
import { ErrorState } from "@/components/shared/states";
import { formatDate } from "@/lib/format";
import { Button } from "@/components/ui/button";

import type { MyTrainerCustomer } from "./types";
import { CustomerProgressCell } from "./CustomerProgressCell";
import { CustomerStatusBadge } from "./CustomerStatusBadge";
import { TrainerPlateauAlertsSection } from "./TrainerPlateauAlertsSection";

export function TrainerCustomers() {
  const {
    data: customers = [],
    error,
    isLoading,
    isValidating,
    mutate,
  } = useSWR<MyTrainerCustomer[]>("/api/trainers/me/customers");

  const cols: Column<MyTrainerCustomer>[] = [
    {
      key: "customer",
      header: "Client",
      className: "min-w-[190px]",
      sortable: true,
      value: (c) => c.fullName,
      cell: (c) => (
        <div className="flex items-center gap-3">
          <Avatar name={c.fullName} className="size-8 text-xs shrink-0" />
          <div className="flex flex-col min-w-0">
            <TextLink to="/trainer/customers/$id" params={{ id: c.customerId }} className="truncate font-semibold">
              {c.fullName}
            </TextLink>
            <span className="text-[11px] font-mono text-zinc-400">
              {c.customerCode}
            </span>
          </div>
        </div>
      ),
    },
    {
      key: "package",
      header: "Package",
      className: "min-w-[220px]",
      value: (c) => c.packageName,
      cell: (c) => {
        const hasExtra =
          c.additionalPackages && c.additionalPackages.length > 0;
        const extraTooltip = hasExtra
          ? c.additionalPackages!
              .map(
                (p) =>
                  `• ${p.packageName} (${p.remainingSessions}/${p.totalSessions} sessions left - Exp: ${formatDate(p.endDate)})`
              )
              .join("\n")
          : "";

        return (
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-medium text-zinc-200">{c.packageName}</span>
            {hasExtra && (
              <span
                title={extraTooltip}
                className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 cursor-help shrink-0"
              >
                <PackagePlus className="w-2.5 h-2.5" />
                <span>+{c.additionalPackages!.length} more</span>
              </span>
            )}
          </div>
        );
      },
    },
    {
      key: "progress",
      header: "Progress",
      sortable: true,
      value: (c) => c.progressPercentage,
      cell: (c) => (
        <CustomerProgressCell
          completedSessions={c.completedSessions}
          totalSessions={c.totalSessions}
          progressPercentage={c.progressPercentage}
        />
      ),
    },
    {
      key: "duration",
      header: "Duration",
      className: "whitespace-nowrap min-w-[190px]",
      sortable: true,
      value: (c) => c.startDate,
      cell: (c) => (
        <div className="text-xs text-zinc-300 whitespace-nowrap">
          <span>{formatDate(c.startDate)}</span>
          <span className="mx-1 text-zinc-500">➔</span>
          <span>{formatDate(c.endDate)}</span>
        </div>
      ),
    },
    {
      key: "weight",
      header: "Weight",
      className: "whitespace-nowrap",
      sortable: true,
      value: (c) => c.latestWeight ?? 0,
      cell: (c) => (
        <span className="text-xs text-zinc-300 whitespace-nowrap">
          {c.latestWeight != null
            ? `${c.latestWeight.toFixed(1)} kg`
            : "Not recorded"}
        </span>
      ),
    },
    {
      key: "lastSession",
      header: "Last Session",
      className: "whitespace-nowrap",
      sortable: true,
      value: (c) => c.lastSessionDate || "",
      cell: (c) => (
        <span className="text-xs text-zinc-300 whitespace-nowrap">
          {c.lastSessionDate ? formatDate(c.lastSessionDate) : "No sessions yet"}
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      className: "whitespace-nowrap",
      cell: (c) => (
        <CustomerStatusBadge
          status={c.status}
          remainingSessions={c.remainingSessions}
        />
      ),
    },
    {
      key: "actions",
      header: "Actions",
      className: "whitespace-nowrap min-w-[170px]",
      cell: (c) => (
        <div className="flex items-center gap-1.5 whitespace-nowrap">
          <ButtonLink
            to="/trainer/customers/$id"
            params={{ id: c.customerId }}
            variant="outline"
            className="h-7 px-2 border-emerald-500/30 bg-emerald-950/20 text-emerald-300 hover:bg-emerald-500/20 hover:text-emerald-200 text-xs flex items-center gap-1 shrink-0"
          >
            <Calendar className="size-3 text-emerald-400" />
            <span>Schedule</span>
          </ButtonLink>
          <ButtonLink
            to="/trainer/customers/$id/ai-plan"
            params={{ id: c.customerId }}
            variant="outline"
            className="h-7 px-2 border-cyan-500/30 bg-cyan-950/20 text-cyan-300 hover:bg-cyan-500/20 hover:text-cyan-200 text-xs flex items-center gap-1 shrink-0"
          >
            <Sparkles className="size-3 text-cyan-400" />
            <span>AI Plan</span>
          </ButtonLink>
        </div>
      ),
    },
  ];

  return (
    <OPage
      area="trainer"
      title="Client Directory"
      description={`${customers.length} clients under your guidance.`}
      actions={
        <Button
          variant="outline"
          size="sm"
          onClick={() => mutate()}
          disabled={isLoading || isValidating}
          className="border-white/[0.08] bg-[#090d14] text-zinc-300 hover:bg-white/[0.06] hover:text-white rounded-lg text-xs"
        >
          <RefreshCw
            className={`mr-1.5 size-3.5 ${isValidating ? "animate-spin" : ""}`}
          />
          Refresh
        </Button>
      }
    >
      {error ? (
        <ErrorState
          title="Failed to load client list"
          description="An error occurred while connecting to the server. Please check your connection and try again."
          onRetry={() => mutate()}
        />
      ) : (
        <div className="space-y-4">
          <TrainerPlateauAlertsSection />
          <DataTable
            data={customers}
            columns={cols}
            loading={isLoading}
            searchPlaceholder="Search by name or client code..."
            emptyTitle="No clients assigned"
            emptyDescription="You currently do not have any active personal training contracts assigned."
            filters={[
              {
                key: "st",
                label: "Status",
                options: [
                  { label: "Active", value: "ACTIVE" },
                  { label: "Expired", value: "EXPIRED" },
                  { label: "Pending Activation", value: "PENDING" },
                  { label: "Cancelled", value: "CANCELLED" },
                ],
                match: (c, v) => c.status === v,
              },
            ]}
          />
        </div>
      )}
    </OPage>
  );
}
