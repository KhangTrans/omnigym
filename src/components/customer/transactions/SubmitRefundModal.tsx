"use client";

import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { toast } from "@/lib/toast";
import { api, ApiError } from "@/lib/api-client";
import { formatCurrency } from "@/lib/format";
import { PurchasedPackageItem } from "./types";
import { GymLoader } from "@/components/ui/gym-loader";
import {
  CreditCard,
  ShieldAlert,
  Loader2,
  ChevronDown,
  Upload,
  X,
  FileText,
  Image as ImageIcon,
} from "lucide-react";

interface SubmitRefundModalProps {
  isOpen: boolean;
  onClose: () => void;
  packageItem: PurchasedPackageItem | null;
  onSuccess: () => void;
}

const COMMON_REASONS = [
  "Relocated / Moving to another city",
  "Medical condition / Doctor advice against workouts",
  "Severe sports injury requiring long-term recovery",
  "Unexpected personal emergency / Family circumstances",
  "Other unavoidable circumstances",
];

const VIETNAM_BANKS = [
  "Vietcombank",
  "MB Bank",
  "Techcombank",
  "BIDV",
  "VietinBank",
  "ACB",
  "TPBank",
  "VPBank",
  "Sacombank",
  "VIB",
  "Agribank",
  "HDBank",
  "SeABank",
  "OCB",
];

export function SubmitRefundModal({
  isOpen,
  onClose,
  packageItem,
  onSuccess,
}: SubmitRefundModalProps) {
  const [selectedReasonCategory, setSelectedReasonCategory] = useState<string>(
    COMMON_REASONS[0]
  );
  const [detailedReason, setDetailedReason] = useState<string>("");
  const [bankName, setBankName] = useState<string>("Vietcombank");
  const [bankAccountNumber, setBankAccountNumber] = useState<string>("");
  const [bankAccountHolder, setBankAccountHolder] = useState<string>("");
  const [proofFile, setProofFile] = useState<string | null>(null);
  const [proofFileName, setProofFileName] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  if (!packageItem) return null;

  // Compute financial breakdown
  const originalAmount = packageItem.actualPrice || 0;
  const adminFeeRate = 0.15; // 15%
  const adminFeeAmount = Math.round(originalAmount * adminFeeRate);
  const estimatedRefundAmount = Math.max(0, originalAmount - adminFeeAmount);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Attachment file size must not exceed 5 MB.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setProofFile(reader.result as string);
      setProofFileName(file.name);
      toast.success("Evidence document attached successfully.");
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveFile = () => {
    setProofFile(null);
    setProofFileName("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const fullReason =
      selectedReasonCategory === "Other unavoidable circumstances"
        ? detailedReason.trim()
        : `${selectedReasonCategory}: ${detailedReason.trim()}`;

    if (fullReason.length < 10) {
      toast.error("Please provide at least 10 characters explaining your circumstances.");
      return;
    }

    if (!bankName.trim()) {
      toast.error("Please select or enter your beneficiary bank.");
      return;
    }

    if (!bankAccountNumber.trim() || bankAccountNumber.length < 6) {
      toast.error("Please enter a valid bank account number (at least 6 digits).");
      return;
    }

    if (!bankAccountHolder.trim() || bankAccountHolder.length < 3) {
      toast.error("Please enter the beneficiary account holder full name.");
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = {
        cpkgId: packageItem.id,
        reason: fullReason,
        proofUrl: proofFile || undefined,
        bankName: bankName.trim(),
        bankAccountNumber: bankAccountNumber.trim(),
        bankAccountHolder: bankAccountHolder.trim().toUpperCase(),
      };

      const res = await api.post<{
        refundCode: string;
        message: string;
      }>("/api/payments/refund-requests", payload);

      toast.success(
        res?.message ||
          "Refund request submitted successfully and forwarded to Gym Management!"
      );
      onSuccess();
      onClose();
    } catch (err: unknown) {
      const msg =
        err instanceof ApiError
          ? err.message
          : err instanceof Error
          ? err.message
          : "Failed to submit refund request";
      toast.error(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto bg-[#0d121d] border border-white/[0.1] text-white p-5 sm:p-6 rounded-2xl shadow-2xl">
        <DialogHeader className="space-y-1.5 pb-3 border-b border-white/[0.08]">
          <div className="flex items-center gap-2 text-rose-400">
            <span className="grid size-8 place-items-center rounded-lg bg-rose-500/10 border border-rose-500/20">
              <ShieldAlert className="size-4" />
            </span>
            <DialogTitle className="text-lg font-bold text-white tracking-tight">
              Request Package Refund
            </DialogTitle>
          </div>
          <DialogDescription className="text-xs text-zinc-400 leading-relaxed">
            Submit a formal cancellation request for your unused package due to force majeure circumstances. Gym Management will review your submission within 48 hours.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 pt-2">
          {/* Section 1: Financial Breakdown */}
          <div className="bg-[#131926] border border-white/[0.06] rounded-xl p-3.5 space-y-2.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-zinc-400">Package Contract:</span>
              <span className="font-bold text-white text-sm">
                {packageItem.packageName}
              </span>
            </div>
            <div className="flex items-center justify-between text-zinc-300">
              <span className="text-zinc-400">Purchased Value:</span>
              <span className="font-semibold tabular-nums">
                {formatCurrency(originalAmount)}
              </span>
            </div>
            <div className="flex items-center justify-between text-zinc-400">
              <span>Administrative Fee (15%):</span>
              <span className="text-amber-400 font-medium tabular-nums">
                - {formatCurrency(adminFeeAmount)}
              </span>
            </div>
            <div className="pt-2 border-t border-white/[0.06] flex items-center justify-between">
              <span className="font-semibold text-zinc-200">
                Estimated Refund Payout:
              </span>
              <span className="font-bold text-emerald-400 text-base tabular-nums">
                {formatCurrency(estimatedRefundAmount)}
              </span>
            </div>
          </div>

          {/* Section 2: Reason for Cancellation */}
          <div className="space-y-2.5 text-xs">
            <div className="space-y-1">
              <label className="font-semibold text-zinc-200 flex items-center gap-1.5">
                <span>Primary Reason (Force Majeure)</span>
                <span className="text-rose-400">*</span>
              </label>
              <div className="relative w-full">
                <select
                  value={selectedReasonCategory}
                  onChange={(e) => setSelectedReasonCategory(e.target.value)}
                  className="w-full h-9 bg-[#131926] border border-white/[0.1] rounded-lg pl-3 pr-9 text-xs text-white appearance-none focus:outline-none focus:border-emerald-500 cursor-pointer"
                >
                  {COMMON_REASONS.map((r) => (
                    <option key={r} value={r} className="bg-[#0d121d] text-white">
                      {r}
                    </option>
                  ))}
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3 text-zinc-400">
                  <ChevronDown className="size-4 shrink-0" />
                </div>
              </div>
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-zinc-200 block">
                Detailed Explanation <span className="text-rose-400">*</span>
              </label>
              <Textarea
                value={detailedReason}
                onChange={(e) => setDetailedReason(e.target.value)}
                placeholder="Please describe your specific circumstances and why you cannot continue training..."
                rows={3}
                maxLength={1000}
                className="bg-[#131926] border-white/[0.1] text-xs text-white placeholder:text-zinc-600 focus-visible:ring-emerald-500 resize-none"
              />
              <span className="text-[10px] text-zinc-500 block text-right">
                {detailedReason.length} / 1000 characters (minimum 10)
              </span>
            </div>

            {/* Evidence Document / Image Upload (Optional) */}
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <label className="font-semibold text-zinc-200 flex items-center gap-1.5">
                  <FileText className="size-3.5 text-zinc-400" />
                  <span>Supporting Evidence (Medical Note, Relocation, etc.)</span>
                </label>
                <span className="text-[10px] text-zinc-500">Optional</span>
              </div>

              {!proofFile ? (
                <label className="flex items-center justify-center gap-2 w-full h-11 px-3 bg-[#131926] hover:bg-[#182030] border border-dashed border-white/[0.15] hover:border-emerald-500/50 rounded-lg cursor-pointer transition-colors text-zinc-400 hover:text-zinc-200">
                  <Upload className="size-3.5" />
                  <span className="text-[11px] font-medium">Attach evidence document (PNG, JPG, PDF up to 5MB)</span>
                  <input
                    type="file"
                    accept="image/*,application/pdf"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>
              ) : (
                <div className="flex items-center justify-between px-3 py-2 bg-[#131926] border border-emerald-500/30 rounded-lg text-xs">
                  <div className="flex items-center gap-2 text-emerald-400 truncate max-w-[80%]">
                    <ImageIcon className="size-4 shrink-0" />
                    <span className="truncate text-[11px] font-medium">{proofFileName || "Attached Evidence"}</span>
                  </div>
                  <button
                    type="button"
                    onClick={handleRemoveFile}
                    className="text-zinc-400 hover:text-rose-400 p-1 cursor-pointer transition-colors"
                    title="Remove file"
                  >
                    <X className="size-3.5" />
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Section 3: Beneficiary Bank Account Information */}
          <div className="bg-[#131926]/60 border border-white/[0.06] rounded-xl p-3.5 space-y-3 text-xs">
            <div className="flex items-center gap-1.5 text-zinc-300 font-semibold border-b border-white/[0.06] pb-2">
              <CreditCard className="size-3.5 text-emerald-400" />
              <span>Receiving Bank Account Details</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Bank Name */}
              <div className="space-y-1">
                <label className="text-zinc-400 text-[11px] block">
                  Bank Name <span className="text-rose-400">*</span>
                </label>
                <div className="relative w-full">
                  <select
                    value={bankName}
                    onChange={(e) => setBankName(e.target.value)}
                    className="w-full h-9 bg-[#0d121d] border border-white/[0.1] rounded-lg pl-3 pr-9 text-xs text-white appearance-none focus:outline-none focus:border-emerald-500 cursor-pointer"
                  >
                    {VIETNAM_BANKS.map((b) => (
                      <option key={b} value={b} className="bg-[#0d121d] text-white">
                        {b}
                      </option>
                    ))}
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3 text-zinc-400">
                    <ChevronDown className="size-4 shrink-0" />
                  </div>
                </div>
              </div>

              {/* Account Number */}
              <div className="space-y-1">
                <label className="text-zinc-400 text-[11px] block">
                  Account Number <span className="text-rose-400">*</span>
                </label>
                <Input
                  value={bankAccountNumber}
                  onChange={(e) => setBankAccountNumber(e.target.value.replace(/\s+/g, ""))}
                  placeholder="e.g. 0123456789"
                  maxLength={30}
                  className="bg-[#0d121d] border-white/[0.1] text-xs text-white h-9 focus-visible:ring-emerald-500 font-mono"
                />
              </div>

              {/* Account Holder Name */}
              <div className="sm:col-span-2 space-y-1">
                <label className="text-zinc-400 text-[11px] block">
                  Account Holder Full Name <span className="text-rose-400">*</span>
                </label>
                <Input
                  value={bankAccountHolder}
                  onChange={(e) => setBankAccountHolder(e.target.value.toUpperCase())}
                  placeholder="e.g. NGUYEN VAN A"
                  maxLength={100}
                  className="bg-[#0d121d] border-white/[0.1] text-xs text-white uppercase h-9 focus-visible:ring-emerald-500 font-mono tracking-wider"
                />
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-white/[0.08]">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isSubmitting}
              className="h-9 px-4 text-xs bg-zinc-900 border-zinc-800 text-zinc-300 hover:bg-zinc-800 hover:text-white"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="h-9 px-5 text-xs font-semibold bg-rose-600 hover:bg-rose-500 !text-white shadow-md shadow-rose-600/20 gap-1.5"
            >
              {isSubmitting ? (
                <>
                  <GymLoader size="sm" variant="plate" />
                  <span>Submitting...</span>
                </>
              ) : (
                <span>Submit Request</span>
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
