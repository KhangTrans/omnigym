"use client";

import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Building2,
  Copy,
  User,
  Dumbbell,
  FileText,
  X,
  ShieldCheck,
  ShieldAlert,
  Loader2,
  QrCode,
} from "lucide-react";
import { useAuth } from "@/app/AuthProvider";
import { api, ApiError } from "@/lib/api-client";
import { toast } from "@/lib/toast";
import { formatCurrency, formatDate, formatDateTime } from "@/lib/format";
import { RefundDetail } from "./types";
import { VietQrModal } from "./VietQrModal";

interface RefundDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  refundId: string | null;
  onReviewed?: () => void;
}

export function RefundDetailModal({
  isOpen,
  onClose,
  refundId,
  onReviewed,
}: RefundDetailModalProps) {
  const { user } = useAuth();
  const role = (user?.role || "").toUpperCase();
  const roles = (user?.roles || []).map((r) => r.toUpperCase());
  const allRoles = Array.from(new Set([role, ...roles]));
  const isAdmin = allRoles.includes("ADMIN") || allRoles.includes("SYSTEM_ADMIN");

  const [detail, setDetail] = useState<RefundDetail | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [showImagePreview, setShowImagePreview] = useState<boolean>(false);
  const [showVietQrModal, setShowVietQrModal] = useState<boolean>(false);

  // Inputs
  const [bankRef, setBankRef] = useState<string>("");
  const [noteText, setNoteText] = useState<string>("");
  const [submittingAction, setSubmittingAction] = useState<"APPROVE" | "REJECT" | null>(null);
  const [submittingDisbursement, setSubmittingDisbursement] = useState<"PROCESS" | "REJECT" | null>(null);

  useEffect(() => {
    if (!isOpen || !refundId) {
      setDetail(null);
      setError(null);
      setBankRef("");
      setNoteText("");
      setSubmittingAction(null);
      setSubmittingDisbursement(null);
      setShowVietQrModal(false);
      return;
    }

    const fetchDetail = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await api.get<RefundDetail | { data: RefundDetail }>(
          `/api/payments/refund-requests/${refundId}`,
        );
        const data = res && "data" in res && res.data ? res.data : (res as RefundDetail);
        setDetail(data);
      } catch (err) {
        const msg =
          err instanceof ApiError ? err.message : "Failed to load refund details.";
        setError(msg);
      } finally {
        setLoading(false);
      }
    };

    fetchDetail();
  }, [isOpen, refundId]);

  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast.success(`Copied ${label}: ${text}`);
  };

  // UC-58.3: Pre-Approve (Dành riêng cho Quản lý sơ duyệt PENDING)
  const handleReview = async (action: "APPROVE" | "REJECT") => {
    if (!detail || !refundId) return;

    const trimmed = noteText.trim();
    if (action === "REJECT" && trimmed.length < 10) {
      toast.error("Please enter a rejection reason (minimum 10 characters).");
      return;
    }

    setSubmittingAction(action);
    try {
      const payload = {
        action,
        managerNote: action === "APPROVE" ? (trimmed || undefined) : undefined,
        rejectionReason: action === "REJECT" ? trimmed : undefined,
      };

      const res = await api.patch<RefundDetail | { data: RefundDetail }>(
        `/api/payments/refund-requests/${refundId}/review`,
        payload,
      );
      const updated = res && "data" in res && res.data ? res.data : (res as RefundDetail);

      setDetail(updated);
      setNoteText("");

      if (action === "APPROVE") {
        toast.success("Refund request pre-approved successfully.");
      } else {
        toast.warning("Refund request rejected. Customer has been notified.");
      }

      onReviewed?.();
    } catch (err) {
      const msg =
        err instanceof ApiError
          ? err.message
          : "Failed to process review. Please try again.";
      toast.error(msg);
    } finally {
      setSubmittingAction(null);
    }
  };

  // UC-58.4: Disbursement (Dành cho Admin: giải ngân hoặc từ chối)
  const handleDisburse = async (action: "PROCESS" | "REJECT") => {
    if (!detail || !refundId) return;

    const cleanBankRef = bankRef.trim();
    const cleanNote = noteText.trim();

    if (action === "PROCESS") {
      if (cleanBankRef.length < 3) {
        toast.error("Please enter a valid bank transaction reference code (minimum 3 characters).");
        return;
      }
    } else {
      if (cleanNote.length < 10) {
        toast.error("Please enter a rejection reason (minimum 10 characters).");
        return;
      }
    }

    setSubmittingDisbursement(action);
    try {
      const payload = {
        action,
        bankRef: action === "PROCESS" ? cleanBankRef : undefined,
        rejectionReason: action === "REJECT" ? cleanNote : undefined,
        adminNote: action === "PROCESS" ? (cleanNote || undefined) : undefined,
      };

      const res = await api.post<RefundDetail | { data: RefundDetail }>(
        `/api/payments/refund-requests/${refundId}/process`,
        payload,
      );
      const updated = res && "data" in res && res.data ? res.data : (res as RefundDetail);

      setDetail(updated);
      setBankRef("");
      setNoteText("");

      if (action === "PROCESS") {
        toast.success("Refund payout disbursed successfully. Member contract cancelled.");
      } else {
        toast.warning("Refund payout rejected.");
      }

      onReviewed?.();
    } catch (err) {
      const msg =
        err instanceof ApiError
          ? err.message
          : "Failed to process payout. Please try again.";
      toast.error(msg);
    } finally {
      setSubmittingDisbursement(null);
    }
  };

  const isPending = detail?.status === "PENDING";
  const isApproved = detail?.status === "APPROVED";
  const isBusy = Boolean(submittingAction || submittingDisbursement);

  return (
    <>
      <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
        <DialogContent className="max-w-2xl w-[95vw] bg-zinc-950 border-zinc-800 text-zinc-100 p-0 overflow-hidden shadow-2xl rounded-2xl">
          {/* Header */}
          <div className="p-5 pb-4 border-b border-zinc-800/80 bg-zinc-900/40">
            <DialogHeader>
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold px-2.5 py-1 rounded bg-zinc-800 text-zinc-200 border border-zinc-700">
                    {detail?.refundCode || "Loading..."}
                  </span>
                  {detail && (
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                        detail.status === "PENDING"
                          ? "bg-amber-500/15 text-amber-400 border border-amber-500/30"
                          : detail.status === "APPROVED"
                            ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                            : detail.status === "PROCESSED"
                              ? "bg-teal-500/15 text-teal-300 border border-teal-500/30"
                              : "bg-rose-500/15 text-rose-400 border border-rose-500/30"
                      }`}
                    >
                      {detail.status === "PENDING" && <Clock className="w-3 h-3 animate-pulse" />}
                      {detail.status === "APPROVED" && <CheckCircle2 className="w-3 h-3" />}
                      {detail.status === "PROCESSED" && <CheckCircle2 className="w-3 h-3" />}
                      {detail.status === "REJECTED" && <XCircle className="w-3 h-3" />}
                      <span>{detail.status}</span>
                    </span>
                  )}
                </div>
                {detail && (
                  <span className="text-[11px] text-zinc-400">
                    Submitted {formatDateTime(detail.createdAt)}
                  </span>
                )}
              </div>
              <DialogTitle className="text-base sm:text-lg font-bold text-white mt-1.5">
                Refund Request Audit & Details
              </DialogTitle>
              <DialogDescription className="text-xs text-zinc-400">
                Audit member contract, usage log, financial settlement, and execute disbursement.
              </DialogDescription>
            </DialogHeader>
          </div>

          {/* Body */}
          <div className="p-5 space-y-3 max-h-[75vh] overflow-y-auto text-xs">
            {loading ? (
              <div className="py-16 flex flex-col items-center justify-center gap-2 text-zinc-400">
                <Loader2 className="w-6 h-6 animate-spin text-emerald-400" />
                <span>Loading refund dossier...</span>
              </div>
            ) : error ? (
              <div className="p-4 bg-rose-500/10 border border-rose-500/30 rounded-xl text-rose-300 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            ) : detail ? (
              <>
                {/* 1. Audit Verification Checklist */}
                <div
                  className={`border rounded-xl p-3.5 space-y-2.5 ${
                    detail.isAuditPassed
                      ? "bg-emerald-950/20 border-emerald-500/30"
                      : "bg-amber-950/20 border-amber-500/30"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-zinc-200 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                      {detail.isAuditPassed ? (
                        <ShieldCheck className="w-4 h-4 text-emerald-400" />
                      ) : (
                        <ShieldAlert className="w-4 h-4 text-amber-400" />
                      )}
                      Audit Verification Checklist
                    </span>
                    <span
                      className={`font-bold px-2 py-0.5 rounded text-[10px] ${
                        detail.isAuditPassed
                          ? "bg-emerald-500/20 text-emerald-300"
                          : "bg-amber-500/20 text-amber-300"
                      }`}
                    >
                      {detail.isAuditPassed ? "Passed All Rules" : "Requires Verification"}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-zinc-300 pt-1 border-t border-white/[0.06]">
                    <div className="flex items-center gap-2">
                      {detail.isWithin30Days ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      ) : (
                        <XCircle className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                      )}
                      <span>
                        Purchased {detail.daysSincePurchase} days ago (Eligible window: 30 days)
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      {detail.isUnused ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      ) : (
                        <XCircle className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                      )}
                      <span>
                        {detail.packageType === "PT"
                          ? `Used sessions: ${detail.usedSessions} / ${detail.totalSessions}`
                          : `Gym check-in visits: ${detail.workoutSessionsCount}`}
                      </span>
                    </div>
                  </div>
                </div>

                {/* 2. Customer & Package Details */}
                <div className="bg-zinc-900/60 border border-zinc-800/80 rounded-xl p-3.5 space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {/* Customer */}
                    <div className="space-y-1">
                      <span className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider flex items-center gap-1">
                        <User className="w-3 h-3" /> Member Profile
                      </span>
                      <p className="font-bold text-white text-sm">{detail.customerName}</p>
                      <p className="text-zinc-400 font-mono text-[11px]">
                        ID: {detail.customerCode} • {detail.customerPhone || "No phone"}
                      </p>
                      {detail.customerEmail && (
                        <p className="text-zinc-500 text-[11px] truncate">{detail.customerEmail}</p>
                      )}
                    </div>

                    {/* Package */}
                    <div className="space-y-1">
                      <span className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider flex items-center gap-1">
                        <Dumbbell className="w-3 h-3" /> Package Purchased
                      </span>
                      <p className="font-bold text-white text-sm">{detail.packageName}</p>
                      <p className="text-zinc-400 text-[11px]">
                        Type: <span className="font-semibold text-zinc-200">{detail.packageType === "PT" ? "1:1 PT" : "Membership"}</span>
                      </p>
                      {detail.purchaseDate && (
                        <p className="text-zinc-500 text-[11px]">
                          Purchased on {formatDate(detail.purchaseDate)}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                {/* 3. Financial Settlement Breakdown */}
                <div className="bg-zinc-900/60 border border-zinc-800/80 rounded-xl p-3.5 space-y-2">
                  <h4 className="font-semibold text-zinc-400 uppercase tracking-wider text-[11px]">
                    Financial Settlement
                  </h4>
                  <div className="flex justify-between text-zinc-300">
                    <span>Original Package Price:</span>
                    <span className="font-medium text-white">{formatCurrency(detail.originalAmount)}</span>
                  </div>
                  <div className="flex justify-between text-rose-400">
                    <span>Administrative Fee (15%):</span>
                    <span>- {formatCurrency(detail.adminFeeAmount)}</span>
                  </div>
                  <div className="pt-2 border-t border-zinc-800 flex justify-between font-bold">
                    <span className="text-zinc-200">Net Refund Payable:</span>
                    <span className="text-emerald-400 text-sm">{formatCurrency(detail.refundAmount)}</span>
                  </div>
                </div>

                {/* 4. Beneficiary Bank Account & VietQR Action */}
                <div className="bg-zinc-900/60 border border-zinc-800/80 rounded-xl p-3.5 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <h4 className="font-semibold text-zinc-400 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                      <Building2 className="w-3.5 h-3.5 text-zinc-400" /> Beneficiary Bank Account
                    </h4>
                    {isAdmin && (
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => setShowVietQrModal(true)}
                        className="h-6 px-2.5 text-[10px] font-semibold border-emerald-500/40 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 gap-1.5 cursor-pointer rounded-md"
                      >
                        <QrCode className="w-3 h-3 text-emerald-400" />
                        <span>VietQR Payout</span>
                      </Button>
                    )}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <div>
                      <span className="text-zinc-400 block text-[10px]">Bank Name</span>
                      <span className="font-medium text-zinc-200 text-xs">{detail.bankName}</span>
                    </div>
                    <div>
                      <span className="text-zinc-400 block text-[10px]">Account Number</span>
                      <div className="flex items-center gap-1">
                        <span className="font-mono font-bold text-emerald-400 text-xs">
                          {detail.bankAccountNumber}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleCopy(detail.bankAccountNumber, "Account Number")}
                          className="text-zinc-400 hover:text-white p-0.5 transition cursor-pointer"
                          title="Copy account number"
                        >
                          <Copy size={12} />
                        </button>
                      </div>
                    </div>
                    <div>
                      <span className="text-zinc-400 block text-[10px]">Account Holder</span>
                      <span className="font-medium text-zinc-200 uppercase text-xs">
                        {detail.bankAccountHolder}
                      </span>
                    </div>
                  </div>
                </div>

                {/* 5. Reason & Evidence */}
                <div className="bg-zinc-900/60 border border-zinc-800/80 rounded-xl p-3.5 space-y-2">
                  <h4 className="font-semibold text-zinc-400 uppercase tracking-wider text-[11px]">
                    Customer Statement & Evidence
                  </h4>
                  <p className="text-zinc-300 bg-zinc-950/60 border border-zinc-800/60 rounded-lg p-2.5 whitespace-pre-wrap leading-relaxed">
                    {detail.reason}
                  </p>
                  {detail.proofUrl && (
                    <div className="pt-1">
                      <span className="text-[10px] text-zinc-400 block mb-1">
                        Supporting Evidence (Click to inspect):
                      </span>
                      {detail.proofUrl.startsWith("data:image/") || detail.proofUrl.includes("http") ? (
                        <button
                          type="button"
                          onClick={() => setShowImagePreview(true)}
                          className="relative rounded-lg overflow-hidden border border-zinc-700 hover:border-emerald-500 transition block cursor-pointer group"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={detail.proofUrl}
                            alt="Evidence document"
                            className="w-24 h-24 object-cover"
                          />
                          <span className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition text-[10px] text-white font-medium">
                            Enlarge
                          </span>
                        </button>
                      ) : (
                        <div className="flex items-center gap-1.5 p-2 bg-zinc-950 border border-zinc-800 rounded-lg text-zinc-300">
                          <FileText className="w-3.5 h-3.5 text-emerald-400" /> Attached Evidence File
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* 6. Review & Payout History (Chỉ hiện khi đơn đã qua xử lý) */}
                {!isPending && (detail.rejectionReason || detail.bankRef || detail.managerNote) && (
                  <div className="bg-zinc-900/60 border border-zinc-800/80 rounded-xl p-3.5 space-y-1.5">
                    <h4 className="font-semibold text-zinc-400 uppercase tracking-wider text-[11px]">
                      Review & Audit History
                    </h4>
                    {detail.rejectionReason && (
                      <p className="text-rose-300 leading-relaxed">
                        Rejection reason: <span className="font-medium text-rose-200">{detail.rejectionReason}</span>
                      </p>
                    )}
                    {detail.managerNote && (
                      <p className="text-zinc-400">
                        Audit note: <span className="text-zinc-200 whitespace-pre-wrap">{detail.managerNote}</span>
                      </p>
                    )}
                    {detail.reviewedAt && (
                      <p className="text-[11px] text-zinc-500">
                        Reviewed at: {formatDateTime(detail.reviewedAt)}
                      </p>
                    )}
                    {detail.bankRef && (
                      <p className="text-emerald-400">
                        Bank reference: <span className="font-mono text-white">{detail.bankRef}</span>
                      </p>
                    )}
                    {detail.processedAt && (
                      <p className="text-[11px] text-zinc-500">
                        Disbursed at: {formatDateTime(detail.processedAt)}
                      </p>
                    )}
                  </div>
                )}

                {/* 7A. Tier 1 Review Note for MANAGER when PENDING */}
                {isPending && !isAdmin && (
                  <div className="bg-zinc-900/60 border border-zinc-800/80 rounded-xl p-3.5 space-y-2">
                    <label className="font-semibold text-zinc-300 text-[11px] uppercase tracking-wider block">
                      Review Note / Rejection Reason
                    </label>
                    <Textarea
                      value={noteText}
                      onChange={(e) => setNoteText(e.target.value)}
                      placeholder="Enter review note (optional if Approve, required min 10 chars if Reject)..."
                      className="h-16 bg-zinc-950/80 border-zinc-700/80 text-xs text-zinc-100 placeholder:text-zinc-500 focus:border-emerald-500 rounded-lg resize-none"
                    />
                  </div>
                )}

                {/* 7B. Streamlined Admin Inputs (Khi ADMIN xem đơn PENDING hoặc APPROVED) */}
                {(isPending || isApproved) && isAdmin && (
                  <div className="bg-zinc-900/60 border border-zinc-800/80 rounded-xl p-3.5 space-y-2.5">
                    <div className="space-y-1">
                      <label className="text-[11px] font-semibold text-zinc-300">
                        Bank Reference Code <span className="text-rose-400">*</span>
                      </label>
                      <Input
                        value={bankRef}
                        onChange={(e) => setBankRef(e.target.value)}
                        placeholder="Enter bank transaction code (e.g. FT241108...)"
                        className="h-8.5 bg-zinc-950/80 border-zinc-700/80 text-xs text-zinc-100 placeholder:text-zinc-500 focus-visible:ring-emerald-500 rounded-lg font-mono"
                      />
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                        <label className="text-[11px] font-semibold text-zinc-300">
                          Note / Rejection Reason
                        </label>
                        <span className="text-[10px] text-zinc-500">
                          {noteText.length > 0 && `${noteText.length} chars`}
                        </span>
                      </div>
                      <Textarea
                        value={noteText}
                        onChange={(e) => setNoteText(e.target.value)}
                        placeholder="Optional note for payout, or reason if rejecting (min 10 chars)..."
                        className="h-16 bg-zinc-950/80 border-zinc-700/80 text-xs text-zinc-100 placeholder:text-zinc-500 focus:border-emerald-500 rounded-lg resize-none"
                      />
                    </div>
                  </div>
                )}

                {/* Notice for Manager if already APPROVED */}
                {isApproved && !isAdmin && (
                  <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-3 text-amber-300 text-xs flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>
                      This refund request has been pre-approved and is awaiting Admin disbursement (Tier 2 payout).
                    </span>
                  </div>
                )}
              </>
            ) : null}
          </div>

          {/* Footer Actions */}
          {/* Footer for Manager when PENDING */}
          {isPending && !isAdmin && (
            <div className="p-4 border-t border-zinc-800/80 bg-zinc-900/40 flex items-center justify-end gap-2.5">
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={isBusy}
                onClick={() => handleReview("REJECT")}
                className="h-8.5 px-3.5 text-xs font-semibold border-rose-500/40 bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 hover:text-rose-200 gap-1.5 cursor-pointer rounded-lg"
              >
                {submittingAction === "REJECT" ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <XCircle className="w-3.5 h-3.5" />
                )}
                <span>Reject</span>
              </Button>
              <Button
                type="button"
                size="sm"
                disabled={isBusy}
                onClick={() => handleReview("APPROVE")}
                className="h-8.5 px-4 text-xs bg-emerald-600 hover:bg-emerald-500 text-white font-semibold gap-1.5 cursor-pointer rounded-lg shadow-sm shadow-emerald-950"
              >
                {submittingAction === "APPROVE" ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <CheckCircle2 className="w-3.5 h-3.5" />
                )}
                <span>Approve</span>
              </Button>
            </div>
          )}

          {/* Footer for Admin (Cả khi PENDING hoặc APPROVED): Tối giản chỉ có Reject và Disburse Payout */}
          {(isPending || isApproved) && isAdmin && (
            <div className="p-4 border-t border-zinc-800/80 bg-zinc-900/40 flex items-center justify-end gap-2.5">
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={isBusy}
                onClick={() => handleDisburse("REJECT")}
                className="h-8.5 px-3.5 text-xs font-semibold border-rose-500/40 bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 hover:text-rose-200 gap-1.5 cursor-pointer rounded-lg"
              >
                {submittingDisbursement === "REJECT" ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <XCircle className="w-3.5 h-3.5" />
                )}
                <span>Reject</span>
              </Button>
              <Button
                type="button"
                size="sm"
                disabled={isBusy}
                onClick={() => handleDisburse("PROCESS")}
                className="h-8.5 px-4 text-xs bg-emerald-600 hover:bg-emerald-500 text-white font-semibold gap-1.5 cursor-pointer rounded-lg shadow-sm shadow-emerald-950"
              >
                {submittingDisbursement === "PROCESS" ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <CheckCircle2 className="w-3.5 h-3.5" />
                )}
                <span>Disburse Payout</span>
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* VietQR Quick Payout Modal */}
      <VietQrModal
        isOpen={showVietQrModal}
        onClose={() => setShowVietQrModal(false)}
        detail={detail}
      />

      {/* Lightbox Modal */}
      {showImagePreview && detail?.proofUrl && (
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
              aria-label="Close image"
            >
              <X className="w-5 h-5" />
            </button>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={detail.proofUrl}
              alt="Evidence enlarged"
              className="max-w-full max-h-[85vh] object-contain"
            />
          </div>
        </div>
      )}
    </>
  );
}
