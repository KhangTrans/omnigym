"use client";

import React, { useState, useMemo } from "react";
import useSWR from "swr";
import Link from "next/link";
import {
  Calendar,
  Clock,
  User,
  CheckCircle,
  XCircle,
  AlertCircle,
  ArrowRight,
  PlusCircle,
  RefreshCw,
  Phone,
} from "lucide-react";

import { OPage } from "@/components/ops/kit";
import { DataTable, type Column } from "@/components/shared/DataTable";
import { StatusBadge } from "@/components/shared/StatusBadge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { api } from "@/lib/api-client";
import { formatDateTime, formatTime } from "@/lib/format";
import { toast } from "@/lib/toast";

export interface RescheduleRequestItem {
  id: string;
  sessionId: string;
  customerId: string;
  customerName: string;
  customerCode: string;
  customerAvatar: string | null;
  customerPhone: string | null;
  packageName: string;
  planName: string;
  currentStartTime: string;
  currentEndTime: string;
  proposedStartTime: string | null;
  reason: string | null;
  rescheduleCount: number;
  status: string;
}

export function TrainerReschedules() {
  const { data, error, isLoading, mutate } = useSWR<{
    statusCode: number;
    message: string;
    data: RescheduleRequestItem[];
  }>("/api/workout-plans/trainer/reschedule-requests", (url: string) =>
    api.get(url)
  );

  const [activeSession, setActiveSession] =
    useState<RescheduleRequestItem | null>(null);
  const [modalType, setModalType] = useState<"ACCEPT" | "DECLINE" | null>(null);
  const [declineReason, setDeclineReason] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const requests: RescheduleRequestItem[] = useMemo(() => {
    const raw = data && "data" in data && data.data ? data.data : data;
    const arr = Array.isArray(raw) ? raw : [];
    return arr.map((item: any) => ({
      ...item,
      id: item.sessionId || item.id,
    }));
  }, [data]);

  const handleOpenAccept = (session: RescheduleRequestItem) => {
    setActiveSession(session);
    setModalType("ACCEPT");
  };

  const handleOpenDecline = (session: RescheduleRequestItem) => {
    setActiveSession(session);
    setDeclineReason("");
    setModalType("DECLINE");
  };

  const handleCloseModal = () => {
    setActiveSession(null);
    setModalType(null);
    setDeclineReason("");
  };

  const handleProcessReschedule = async () => {
    if (!activeSession || !modalType) return;

    try {
      setIsSubmitting(true);
      const payload: { action: "ACCEPT" | "DECLINE"; declineReason?: string } = {
        action: modalType,
      };

      if (modalType === "DECLINE" && declineReason.trim()) {
        payload.declineReason = declineReason.trim();
      }

      await api.post(
        `/api/workout-plans/sessions/${activeSession.sessionId}/trainer-reschedule-response`,
        payload
      );

      if (modalType === "ACCEPT") {
        toast.success("Reschedule request accepted successfully!");
      } else {
        toast.success("Reschedule request has been declined.");
      }

      handleCloseModal();
      mutate();
    } catch (err: any) {
      const msg =
        err?.data?.message ||
        err?.message ||
        "An error occurred while processing the reschedule request.";
      toast.error(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const cols: Column<RescheduleRequestItem>[] = [
    {
      key: "client",
      header: "Member",
      cell: (r) => (
        <div className="flex items-center gap-2.5 min-w-0 max-w-[200px]">
          <div className="relative size-8 shrink-0 rounded-full bg-emerald-950/40 border border-emerald-500/20 overflow-hidden flex items-center justify-center text-emerald-400 font-semibold text-xs">
            {r.customerAvatar ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={r.customerAvatar}
                alt={r.customerName}
                className="w-full h-full object-cover"
              />
            ) : (
              <User className="size-4" />
            )}
          </div>
          <div className="min-w-0 flex flex-col">
            <span
              className="font-medium text-zinc-100 truncate text-xs"
              title={r.customerName}
            >
              {r.customerName}
            </span>
            <div className="flex items-center gap-1.5 text-[11px] text-zinc-400">
              <span className="text-emerald-400 font-mono">{r.customerCode}</span>
              {r.customerPhone && (
                <span className="text-zinc-500 truncate" title={r.customerPhone}>
                  • {r.customerPhone}
                </span>
              )}
            </div>
          </div>
        </div>
      ),
      sortable: true,
    },
    {
      key: "plan",
      header: "Plan / Package",
      cell: (r) => (
        <div className="flex flex-col min-w-0 max-w-[170px]">
          <span
            className="text-xs font-medium text-zinc-200 truncate"
            title={r.planName}
          >
            {r.planName}
          </span>
          <span
            className="text-[11px] text-zinc-500 truncate"
            title={r.packageName}
          >
            {r.packageName}
          </span>
        </div>
      ),
    },
    {
      key: "schedule",
      header: "Schedule Change",
      cell: (r) => (
        <div className="flex flex-col gap-1 text-xs min-w-0">
          <div className="flex items-center gap-1.5 text-zinc-300">
            <span className="text-[10px] uppercase font-semibold text-zinc-500 w-11 shrink-0">
              From
            </span>
            <span className="truncate text-zinc-300">
              {formatDateTime(r.currentStartTime)}
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-emerald-400 font-medium">
            <span className="text-[10px] uppercase font-semibold text-emerald-500/80 w-11 shrink-0">
              To
            </span>
            <span className="bg-emerald-950/40 px-1.5 py-0.5 rounded border border-emerald-500/20 truncate font-semibold">
              {formatDateTime(r.proposedStartTime)}
            </span>
          </div>
        </div>
      ),
    },
    {
      key: "reason",
      header: "Reason",
      cell: (r) => (
        <div className="max-w-[170px] min-w-0">
          <p
            className="text-xs text-zinc-300 truncate"
            title={r.reason || "No detailed reason provided"}
          >
            {r.reason || (
              <span className="text-zinc-500 italic">No reason</span>
            )}
          </p>
          <div className="mt-0.5 text-[11px] text-zinc-400">
            <span>Quota: </span>
            <span className="font-medium text-amber-400">
              {r.rescheduleCount}/2
            </span>
          </div>
        </div>
      ),
    },
    {
      key: "status",
      header: "Status",
      cell: () => (
        <StatusBadge
          status="pending"
          label="Pending"
          className="bg-amber-500/10 text-amber-400 border-amber-500/20 text-[11px] px-2 py-0.5"
        />
      ),
    },
    {
      key: "actions",
      header: "Actions",
      className: "text-right",
      cell: (r) => (
        <div className="flex items-center gap-1.5 justify-end">
          <Button
            size="sm"
            onClick={() => handleOpenAccept(r)}
            className="h-7 px-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-medium"
          >
            <CheckCircle className="size-3.5 mr-1" />
            Accept
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => handleOpenDecline(r)}
            className="h-7 px-2.5 border-rose-500/30 text-rose-400 hover:bg-rose-950/30 text-xs font-medium"
          >
            <XCircle className="size-3.5 mr-1" />
            Decline
          </Button>
        </div>
      ),
    },
  ];

  return (
    <OPage
      area="trainer"
      title="Member Reschedule Requests"
      description="Review and respond to session rescheduling requests submitted by your assigned members."
      actions={
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => mutate()}
            disabled={isLoading}
            className="refresh-data-button h-9 gap-1.5 text-zinc-300 border-zinc-700"
          >
            <RefreshCw
              className={`size-4 ${isLoading ? "animate-spin" : ""}`}
            />
            Refresh
          </Button>
          <Link href="/trainer/reschedule/create">
            <Button
              size="sm"
              className="h-9 gap-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-medium"
            >
              <PlusCircle className="size-4" />
              Propose Reschedule
            </Button>
          </Link>
        </div>
      }
    >
      <div className="space-y-4">
        {error && (
          <div className="rounded-lg border border-rose-500/30 bg-rose-950/20 p-4 text-rose-300 text-sm flex items-center gap-2">
            <AlertCircle className="size-5 shrink-0" />
            <span>
              Unable to load reschedule requests: {error.message}
            </span>
          </div>
        )}

        <DataTable
          data={requests}
          columns={cols}
          searchPlaceholder="Search by member name, member code..."
          loading={isLoading}
          emptyTitle="No Reschedule Requests"
          emptyDescription="You currently have no pending rescheduling requests from members."
        />
      </div>

      {/* Confirmation Modal for ACCEPT */}
      <Dialog
        open={modalType === "ACCEPT"}
        onOpenChange={(open) => !open && handleCloseModal()}
      >
        <DialogContent className="max-w-md bg-zinc-900 border-zinc-800 text-zinc-100">
          <DialogHeader>
            <DialogTitle className="text-emerald-400 flex items-center gap-2">
              <CheckCircle className="size-5" />
              Confirm Reschedule Request
            </DialogTitle>
            <DialogDescription className="text-zinc-400 text-xs">
              The workout session will be moved to the proposed time slot and updated on both calendars.
            </DialogDescription>
          </DialogHeader>

          {activeSession && (
            <div className="space-y-3 py-2 text-sm">
              <div className="p-3 rounded-lg bg-zinc-800/60 border border-zinc-700/50 space-y-2">
                <div className="flex justify-between">
                  <span className="text-zinc-400">Member:</span>
                  <span className="font-semibold text-zinc-200">
                    {activeSession.customerName} ({activeSession.customerCode})
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-400">Plan:</span>
                  <span className="text-zinc-200">
                    {activeSession.planName}
                  </span>
                </div>
                <div className="flex justify-between text-xs pt-1 border-t border-zinc-700/40">
                  <span className="text-zinc-400">Current Schedule:</span>
                  <span className="text-zinc-300">
                    {formatDateTime(activeSession.currentStartTime)}
                  </span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-emerald-400 font-medium">Proposed Schedule:</span>
                  <span className="font-semibold text-emerald-400">
                    {formatDateTime(activeSession.proposedStartTime)}
                  </span>
                </div>
                {activeSession.reason && (
                  <div className="pt-1 text-xs text-zinc-300 italic border-t border-zinc-700/40">
                    &ldquo;{activeSession.reason}&rdquo;
                  </div>
                )}
              </div>
            </div>
          )}

          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              variant="outline"
              onClick={handleCloseModal}
              disabled={isSubmitting}
              className="border-zinc-700 text-zinc-300"
            >
              Cancel
            </Button>
            <Button
              onClick={handleProcessReschedule}
              disabled={isSubmitting}
              className="bg-emerald-600 hover:bg-emerald-500 text-white"
            >
              {isSubmitting ? "Processing..." : "Confirm Reschedule"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Confirmation Modal for DECLINE with reason */}
      <Dialog
        open={modalType === "DECLINE"}
        onOpenChange={(open) => !open && handleCloseModal()}
      >
        <DialogContent className="max-w-md bg-zinc-900 border-zinc-800 text-zinc-100">
          <DialogHeader>
            <DialogTitle className="text-rose-400 flex items-center gap-2">
              <XCircle className="size-5" />
              Decline Reschedule Request
            </DialogTitle>
            <DialogDescription className="text-zinc-400 text-xs">
              The workout session will remain in its original time slot. A notification will be sent to the member.
            </DialogDescription>
          </DialogHeader>

          {activeSession && (
            <div className="space-y-3 py-2 text-sm">
              <div className="text-xs text-zinc-300">
                Decline request from member{" "}
                <span className="font-semibold text-zinc-100">
                  {activeSession.customerName}
                </span>{" "}
                to reschedule to{" "}
                <span className="font-medium text-emerald-400">
                  {formatDateTime(activeSession.proposedStartTime)}
                </span>
                .
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">
                  Reason for decline (optional):
                </label>
                <Textarea
                  rows={3}
                  value={declineReason}
                  onChange={(e) => setDeclineReason(e.target.value)}
                  placeholder="e.g., The trainer is unavailable or has a prior scheduling conflict..."
                  className="bg-zinc-800/80 border-zinc-700 text-xs text-zinc-200 placeholder:text-zinc-500"
                />
              </div>
            </div>
          )}

          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              variant="outline"
              onClick={handleCloseModal}
              disabled={isSubmitting}
              className="border-zinc-700 text-zinc-300"
            >
              Go Back
            </Button>
            <Button
              variant="destructive"
              onClick={handleProcessReschedule}
              disabled={isSubmitting}
              className="bg-rose-600 hover:bg-rose-500 text-white"
            >
              {isSubmitting ? "Processing..." : "Confirm Decline"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </OPage>
  );
}

// Backward compatibility alias
export const TrainerRescheduleRequests = TrainerReschedules;
