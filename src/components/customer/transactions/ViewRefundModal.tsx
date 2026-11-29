"use client";

import React, { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api-client";
import { formatCurrency, formatDateTime } from "@/lib/format";
import { PurchasedPackageItem, RefundRequestInfo } from "./types";
import {
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Building2,
  FileText,
  Receipt,
  X,
} from "lucide-react";

interface ViewRefundModalProps {
  isOpen: boolean;
  onClose: () => void;
  packageItem: PurchasedPackageItem | null;
  onResubmit?: (item: PurchasedPackageItem) => void;
}

export function ViewRefundModal({
  isOpen,
  onClose,
  packageItem,
  onResubmit,
}: ViewRefundModalProps) {
  const [showImagePreview, setShowImagePreview] = useState<boolean>(false);
  const [refundDetail, setRefundDetail] = useState<RefundRequestInfo | null>(null);

  useEffect(() => {
    const refundId = packageItem?.refundRequest?.id;

    if (!isOpen || !refundId) {
      return;
    }

    let cancelled = false;

    const fetchRefundDetail = async () => {
      setRefundDetail(null);

      try {
        const response = await api.get<
          RefundRequestInfo | { data: RefundRequestInfo }
        >(`/api/payments/refund-requests/${refundId}`);

        if (cancelled) return;

        const detail =
          response && "data" in response && response.data
            ? response.data
            : (response as RefundRequestInfo);

        setRefundDetail(detail);
      } catch {
        // Keep the already-loaded package data as a graceful fallback.
      }
    };

    void fetchRefundDetail();

    return () => {
      cancelled = true;
    };
  }, [isOpen, packageItem?.refundRequest?.id]);

  if (!packageItem || !packageItem.refundRequest) return null;

  const rf = refundDetail ?? packageItem.refundRequest;
  const status = rf.status;

  const originalPrice = rf.originalAmount ?? packageItem.actualPrice ?? 0;
  const adminFee = rf.adminFeeAmount ?? Math.round(originalPrice * 0.15);
  const refundAmount = rf.refundAmount ?? Math.max(0, originalPrice - adminFee);

  const purchaseDate = new Date(packageItem.latestInvoice?.paymentTime || packageItem.startDate);
  const diffDays = (new Date().getTime() - purchaseDate.getTime()) / (1000 * 60 * 60 * 24);
  const isUnused =
    packageItem.packageType === "PT"
      ? packageItem.usedSessions === 0
      : (packageItem.workoutSessionsCount || 0) === 0;
  const canResubmit =
    rf.isResubmittable ??
    (status === "REJECTED" && diffDays <= 30 && isUnused);

  return (
    <>
      <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
        <DialogContent
          overlayClassName="bg-transparent backdrop-blur-0"
          showClose={false}
          className="max-w-xl w-[calc(100vw-1.5rem)] max-h-[calc(100vh-2rem)] grid-rows-[auto_minmax(0,1fr)_auto] overflow-hidden rounded-2xl border-white/[0.1] bg-[#0d121d] p-0 text-white shadow-2xl"
        >
          {/* Header */}
          <div className="border-b border-white/[0.08] bg-transparent p-5 pb-4 sm:p-6 sm:pb-4">
            <DialogHeader>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-xs font-semibold px-2.5 py-1 rounded bg-zinc-800 text-zinc-300 border border-zinc-700">
                  {rf.refundCode}
                </span>
                {status === "PENDING" && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-500/15 text-amber-400 border border-amber-500/30">
                    <Clock className="w-3.5 h-3.5" /> Pending Audit
                  </span>
                )}
                {status === "APPROVED" && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-sky-500/15 text-sky-400 border border-sky-500/30">
                    <Clock className="w-3.5 h-3.5" /> Approved - Awaiting Payout
                  </span>
                )}
                {status === "PROCESSED" && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Disbursed
                  </span>
                )}
                {status === "REJECTED" && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-500/15 text-rose-400 border border-rose-500/30">
                    <XCircle className="w-3.5 h-3.5" /> Declined
                  </span>
                )}
              </div>
              <DialogTitle className="text-lg font-bold text-white mt-2">
                Refund Request Details
              </DialogTitle>
              <DialogDescription className="text-xs text-zinc-400">
                Package: <strong className="text-zinc-200">{packageItem.packageName}</strong> • Submitted {formatDateTime(rf.createdAt)}
              </DialogDescription>
            </DialogHeader>
          </div>

          {/* Scrollable Body */}
          <div className="min-h-0 space-y-4 overflow-y-auto p-5 sm:p-6">
            {/* 1. Review & Payout Lifecycle Stepper */}
            <div className="bg-transparent border border-white/[0.06] rounded-xl p-4">
              <h4 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-3">
                Review & Payout Lifecycle
              </h4>
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="flex flex-col items-center space-y-1">
                  <div className="w-7 h-7 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 flex items-center justify-center">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                  <span className="text-xs font-medium text-zinc-200">Submitted</span>
                  <span className="text-[10px] text-zinc-400">Received</span>
                </div>
                <div className="flex flex-col items-center space-y-1">
                  {status === "PENDING" ? (
                    <div className="w-7 h-7 rounded-full bg-amber-500/20 text-amber-400 border border-amber-500/40 flex items-center justify-center animate-pulse">
                      <Clock className="w-4 h-4" />
                    </div>
                  ) : status === "REJECTED" ? (
                    <div className="w-7 h-7 rounded-full bg-rose-500/20 text-rose-400 border border-rose-500/40 flex items-center justify-center">
                      <XCircle className="w-4 h-4" />
                    </div>
                  ) : (
                    <div className="w-7 h-7 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 flex items-center justify-center">
                      <CheckCircle2 className="w-4 h-4" />
                    </div>
                  )}
                  <span className="text-xs font-medium text-zinc-200">Manager Audit</span>
                  <span className="text-[10px] text-zinc-400">
                    {status === "PENDING" ? "In review" : status === "REJECTED" ? "Declined" : "Approved"}
                  </span>
                </div>
                <div className="flex flex-col items-center space-y-1">
                  {status === "PROCESSED" ? (
                    <div className="w-7 h-7 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 flex items-center justify-center">
                      <CheckCircle2 className="w-4 h-4" />
                    </div>
                  ) : status === "APPROVED" ? (
                    <div className="w-7 h-7 rounded-full bg-sky-500/20 text-sky-400 border border-sky-500/40 flex items-center justify-center animate-pulse">
                      <Clock className="w-4 h-4" />
                    </div>
                  ) : (
                    <div className="w-7 h-7 rounded-full bg-zinc-800 text-zinc-400 border border-zinc-700 flex items-center justify-center">
                      <Receipt className="w-4 h-4" />
                    </div>
                  )}
                  <span className="text-xs font-medium text-zinc-200">Disbursement</span>
                  <span className="text-[10px] text-zinc-400">
                    {status === "PROCESSED" ? "Completed" : status === "APPROVED" ? "Processing" : "Pending"}
                  </span>
                </div>
              </div>
            </div>

            {/* Rejection Alert */}
            {status === "REJECTED" && (
              <div className="bg-rose-500/10 border border-rose-500/30 rounded-xl p-3.5 text-rose-300 space-y-1">
                <div className="flex items-center gap-1.5 font-bold text-xs text-rose-200">
                  <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
                  <span>Request Declined by Management</span>
                </div>
                <p className="text-xs leading-relaxed text-rose-300/90 pl-5.5">
                  {rf.rejectionReason || "Your request did not satisfy policy conditions."}
                </p>
                {rf.reviewedAt && (
                  <p className="text-[10px] text-rose-400/80 pl-5.5 pt-0.5">Reviewed on {formatDateTime(rf.reviewedAt)}</p>
                )}
              </div>
            )}

            {/* Disbursement Info */}
            {status === "PROCESSED" && (
              <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-xl p-3.5 text-emerald-300 space-y-1 text-xs">
                <div className="flex items-center gap-1.5 font-bold text-emerald-200">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Bank Disbursement Successful</span>
                </div>
                {rf.bankRef && (
                  <p className="pl-5.5">Reference: <strong className="font-mono text-white">{rf.bankRef}</strong></p>
                )}
                {rf.processedAt && (
                  <p className="text-[11px] text-emerald-400/80 pl-5.5">Disbursed on {formatDateTime(rf.processedAt)}</p>
                )}
              </div>
            )}

            {/* 2. Financial Breakdown */}
            <div className="bg-transparent border border-white/[0.06] rounded-xl p-3.5 space-y-2 text-xs">
              <h4 className="font-semibold text-zinc-400 uppercase tracking-wider text-[11px]">Financial Settlement</h4>
              <div className="flex justify-between text-zinc-300">
                <span>Original Price:</span>
                <span className="font-medium text-white">{formatCurrency(originalPrice)}</span>
              </div>
              <div className="flex justify-between text-rose-400">
                <span>Administrative Cancellation Fee (15%):</span>
                <span>- {formatCurrency(adminFee)}</span>
              </div>
              <div className="pt-2 border-t border-zinc-800 flex justify-between font-bold">
                <span className="text-zinc-200">Net Refund Amount:</span>
                <span className="text-emerald-400 text-sm">{formatCurrency(refundAmount)}</span>
              </div>
            </div>

            {/* 3. Beneficiary Bank Account */}
            <div className="bg-transparent border border-white/[0.06] rounded-xl p-3.5 space-y-2 text-xs">
              <h4 className="font-semibold text-zinc-400 uppercase tracking-wider text-[11px] flex items-center gap-1">
                <Building2 className="w-3.5 h-3.5" /> Beneficiary Bank Account
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <div>
                  <span className="text-zinc-400 block text-[10px]">Bank</span>
                  <span className="font-medium text-zinc-200">{rf.bankName || "—"}</span>
                </div>
                <div>
                  <span className="text-zinc-400 block text-[10px]">Account Number</span>
                  <span className="font-mono font-medium text-emerald-400">{rf.bankAccountNumber || "—"}</span>
                </div>
                <div>
                  <span className="text-zinc-400 block text-[10px]">Account Holder</span>
                  <span className="font-medium text-zinc-200 uppercase">{rf.bankAccountHolder || "—"}</span>
                </div>
              </div>
            </div>

            {/* 4. Reason & Evidence */}
            <div className="bg-transparent border border-white/[0.06] rounded-xl p-3.5 space-y-2 text-xs">
              <h4 className="font-semibold text-zinc-400 uppercase tracking-wider text-[11px]">Reason & Evidence</h4>
              <p className="text-zinc-300 bg-transparent border border-white/[0.06] rounded-lg p-2.5 whitespace-pre-wrap leading-relaxed">
                {rf.reason}
              </p>
              {rf.proofUrl && (
                <div className="pt-1">
                  <span className="text-[10px] text-zinc-400 block mb-1">Supporting Evidence:</span>
                  {rf.proofUrl.startsWith("data:image/") || rf.proofUrl.includes("http") ? (
                    <button
                      type="button"
                      onClick={() => setShowImagePreview(true)}
                      className="relative rounded-lg overflow-hidden border border-zinc-700 hover:border-emerald-500 transition block cursor-pointer group"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={rf.proofUrl} alt="Evidence" className="w-20 h-20 object-cover" />
                      <span className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition text-[9px] text-white">
                        View
                      </span>
                    </button>
                  ) : (
                    <div className="flex items-center gap-1.5 p-2 bg-transparent border border-white/[0.06] rounded-lg text-zinc-300">
                      <FileText className="w-3.5 h-3.5 text-emerald-400" /> Attached Document
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Footer */}
          <div className="flex shrink-0 flex-col gap-2 border-t border-white/[0.08] bg-transparent p-4 sm:flex-row sm:items-center sm:justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="min-h-10 w-full min-w-0 border-white/[0.12] bg-white/[0.04] text-xs text-zinc-300 hover:bg-white/[0.08] hover:text-white sm:w-auto"
            >
              Close
            </Button>
            {canResubmit && onResubmit && (
              <Button
                type="button"
                onClick={() => {
                  onClose();
                  onResubmit(packageItem);
                }}
                className="min-h-10 w-full min-w-0 bg-emerald-500 text-xs font-semibold text-zinc-950 hover:bg-emerald-400 sm:w-auto"
              >
                <span className="truncate">Resubmit Request</span>
              </Button>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Lightbox Modal */}
      {showImagePreview && rf.proofUrl && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4 backdrop-blur-sm"
          onClick={() => setShowImagePreview(false)}
        >
          <div className="relative max-w-3xl max-h-[90vh] overflow-hidden rounded-xl border border-zinc-800">
            <button
              type="button"
              onClick={() => setShowImagePreview(false)}
              className="absolute top-3 right-3 p-1.5 rounded-full bg-zinc-900/80 text-zinc-300 hover:text-white border border-zinc-700 transition cursor-pointer z-10"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={rf.proofUrl} alt="Evidence enlarged" className="max-w-full max-h-[85vh] object-contain" />
          </div>
        </div>
      )}
    </>
  );
}
