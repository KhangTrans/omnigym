"use client";

import React, { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import useSWR from "swr";
import { RefreshCw, PackagePlus } from "lucide-react";

import { Avatar, ButtonLink, OPage, TextLink } from "@/components/ops/kit";
import { DataTable, type Column } from "@/components/shared/DataTable";
import { ErrorState } from "@/components/shared/states";
import { formatDate } from "@/lib/format";
import { Button } from "@/components/ui/button";

import type { MyTrainerCustomer } from "./types";
import { CustomerProgressCell } from "./CustomerProgressCell";
import { CustomerStatusBadge } from "./CustomerStatusBadge";

export function TrainerCustomers() {
  const searchParams = useSearchParams();
  const highlightParam = searchParams?.get("highlight");

  const [highlightId, setHighlightId] = useState<string | null>(() => {
    if (typeof window !== "undefined") {
      return new URLSearchParams(window.location.search).get("highlight");
    }
    return null;
  });

  const {
    data: customers = [],
    error,
    isLoading,
    isValidating,
    mutate,
  } = useSWR<MyTrainerCustomer[]>("/api/trainers/me/customers");

  // Sync highlight parameter from URL
  useEffect(() => {
    if (highlightParam) {
      setHighlightId(highlightParam);
    }
  }, [highlightParam]);

  const clearHighlight = () => {
    setHighlightId(null);
    setTimeout(() => {
      try {
        const url = new URL(window.location.href);
        if (url.searchParams.has("highlight")) {
          url.searchParams.delete("highlight");
          window.history.replaceState({}, "", url.pathname + (url.search ? url.search : ""));
        }
      } catch {}
    }, 400);
  };

  // Auto-scroll to highlighted customer row when loaded
  useEffect(() => {
    if (highlightId && customers.length > 0) {
      const matched = customers.find(
        (c) =>
          c.customerCode?.toLowerCase() === highlightId.toLowerCase() ||
          c.customerId?.toLowerCase() === highlightId.toLowerCase() ||
          c.fullName?.toLowerCase().includes(highlightId.toLowerCase())
      );
      if (matched) {
        const timer = setTimeout(() => {
          const el = document.getElementById(`customer-row-${matched.customerCode || matched.customerId}`);
          if (el) {
            el.scrollIntoView({ behavior: "smooth", block: "center" });
          }
        }, 300);
        return () => clearTimeout(timer);
      }
    }
  }, [highlightId, customers]);

  // Auto-dismiss highlight after 8 seconds
  useEffect(() => {
    if (highlightId) {
      const timer = setTimeout(() => {
        setHighlightId(null);
      }, 8000);
      return () => clearTimeout(timer);
    }
  }, [highlightId]);

  const isContractActive = (c: MyTrainerCustomer) => {
    return (
      c.status === "ACTIVE" &&
      (c.remainingSessions ?? 0) > 0 &&
      new Date(c.endDate) >= new Date()
    );
  };

  const cols: Column<MyTrainerCustomer>[] = [
    {
      key: "customer",
      header: "Client",
      className: "w-[18%] min-w-0",
      sortable: true,
      value: (c) => c.fullName,
      cell: (c) => (
        <div className="flex items-center gap-3">
          <Avatar name={c.fullName} className="size-8 text-xs shrink-0" />
          <div className="flex flex-col min-w-0">
            {isContractActive(c) ? (
              <TextLink to="/trainer/customers/$id" params={{ id: c.customerId || c.id }} className="block truncate font-semibold">
                {c.fullName}
              </TextLink>
            ) : (
              <span className="block truncate font-semibold text-zinc-400" title="Training contract has ended">
                {c.fullName}
              </span>
            )}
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
      className: "w-[18%] min-w-0",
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
            <span className="min-w-0 break-words font-medium text-zinc-200">{c.packageName}</span>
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
      className: "w-[18%] min-w-0",
      sortable: true,
      value: (c) => c.progressPercentage,
      cell: (c) => (
        <CustomerProgressCell
          completedSessions={c.completedSessions}
          totalSessions={c.totalSessions}
          progressPercentage={c.progressPercentage}
          className="w-full min-w-0"
        />
      ),
    },
    {
      key: "duration",
      header: "Duration",
      className: "w-[18%] min-w-0",
      sortable: true,
      value: (c) => c.startDate,
      cell: (c) => (
        <div className="text-xs text-zinc-300 break-words">
          <span>{formatDate(c.startDate)}</span>
          <span className="mx-1 text-zinc-500">➔</span>
          <span>{formatDate(c.endDate)}</span>
        </div>
      ),
    },
    {
      key: "status",
      header: "Status",
      className: "w-[12%] min-w-0",
      cell: (c) => (
        <div className="flex flex-wrap gap-1 min-w-0">
          <CustomerStatusBadge
            status={c.status}
            remainingSessions={c.remainingSessions}
          />
          {c.hasCompletedAssessment === false && (
            <span
              title="Pending Health Assessment"
              className="inline-flex items-center rounded-md bg-amber-500/10 border border-amber-500/25 px-2 py-0.5 text-[10px] font-semibold text-amber-300 whitespace-nowrap"
            >
              Pending Assessment
            </span>
          )}
        </div>
      ),
    },
    {
      key: "actions",
      header: "Actions",
      className: "w-[12%] min-w-0",
      cell: (c) => {
        const customerId = c.customerId || c.id;
        const active = isContractActive(c);
        const assessmentPending = c.hasCompletedAssessment === false;
        return (
          <div className="flex flex-wrap items-center gap-1.5">
            {active ? (
              assessmentPending ? (
                <Button
                  type="button"
                  variant="outline"
                  disabled
                  title="Member must complete Health Assessment first"
                  className="h-7 px-2 border-zinc-700/60 bg-zinc-900/50 text-zinc-500 text-xs flex items-center gap-1 shrink-0 cursor-not-allowed"
                >
                  <span>AI Plan</span>
                </Button>
              ) : (
                <ButtonLink
                  to="/trainer/customers/$id/ai-plan"
                  params={{ id: customerId }}
                  variant="outline"
                  className="h-7 px-2 border-cyan-500/30 bg-cyan-950/20 text-cyan-300 hover:bg-cyan-500/20 hover:text-cyan-200 text-xs flex items-center gap-1 shrink-0 cursor-pointer"
                >
                  <span>AI Plan</span>
                </ButtonLink>
              )
            ) : (
              <span className="text-[11px] text-zinc-500 italic">Ended</span>
            )}
          </div>
        );
      },
    },
  ];

  const activeCount = customers.filter(isContractActive).length;

  return (
    <OPage
      area="trainer"
      title="Client Directory"
      description={`${activeCount} active clients under your guidance (${customers.length} total history).`}
      actions={
        <Button
          variant="outline"
          size="sm"
          onClick={() => mutate()}
          disabled={isLoading || isValidating}
          className="refresh-data-button border-white/[0.08] bg-[#090d14] text-zinc-300 hover:bg-white/[0.06] hover:text-white rounded-lg text-xs"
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
          <DataTable
            data={customers}
            columns={cols}
            loading={isLoading}
            searchPlaceholder="Search by name or client code..."
            emptyTitle="No clients assigned"
            emptyDescription="You currently do not have any active personal training contracts assigned."
            initialFilters={{ st: "ACTIVE" }}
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
            fitToContainer
            rowId={(c) => `customer-row-${c.customerCode || c.customerId}`}
            rowClassName={(c) => {
              const isMatch = highlightId && (
                c.customerCode?.toLowerCase() === highlightId.toLowerCase() ||
                c.customerId?.toLowerCase() === highlightId.toLowerCase() ||
                c.fullName?.toLowerCase().includes(highlightId.toLowerCase())
              );
              return isMatch
                ? "bg-emerald-500/15 ring-2 ring-emerald-500/80 transition-all duration-500"
                : undefined;
            }}
          />
        </div>
      )}
    </OPage>
  );
}
