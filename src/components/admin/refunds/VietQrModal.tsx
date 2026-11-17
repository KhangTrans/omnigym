"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { QrCode, Copy, Check, ExternalLink, Building2 } from "lucide-react";
import { useState } from "react";
import { toast } from "@/lib/toast";
import { formatCurrency } from "@/lib/format";
import { RefundDetail } from "./types";
import { generateVietQrUrl } from "./vietqr-helper";

interface VietQrModalProps {
  isOpen: boolean;
  onClose: () => void;
  detail: RefundDetail | null;
}

export function VietQrModal({ isOpen, onClose, detail }: VietQrModalProps) {
  const [copiedField, setCopiedField] = useState<string | null>(null);

  if (!detail) return null;

  const memo = `HOAN TIEN ${detail.refundCode}`;
  const qrUrl = generateVietQrUrl({
    bankNameOrCode: detail.bankName,
    accountNumber: detail.bankAccountNumber,
    amount: detail.refundAmount,
    memo,
    accountHolder: detail.bankAccountHolder,
  });

  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(label);
    toast.success(`Copied ${label}: ${text}`);
    setTimeout(() => {
      setCopiedField(null);
    }, 2000);
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-md w-[95vw] bg-zinc-950 border-zinc-800 text-zinc-100 p-0 overflow-hidden shadow-2xl rounded-2xl">
        {/* Header */}
        <div className="p-5 pb-4 border-b border-zinc-800/80 bg-zinc-900/40">
          <DialogHeader>
            <div className="flex items-center gap-2">
              <span className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                <QrCode className="w-4 h-4" />
              </span>
              <DialogTitle className="text-base font-bold text-white">
                VietQR Quick Payout (NAPAS 24/7)
              </DialogTitle>
            </div>
            <DialogDescription className="text-xs text-zinc-400 mt-1">
              Use the QR to fill transfer details in a banking app. Transfer manually and verify the bank transaction; the QR does not confirm payment.
            </DialogDescription>
          </DialogHeader>
        </div>

        {/* Content */}
        <div className="p-5 space-y-4 text-xs">
          {/* QR Image Container */}
          <div className="flex flex-col items-center justify-center p-3.5 bg-white rounded-xl shadow-inner border border-zinc-200">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={qrUrl}
              alt="VietQR Payment Code"
              className="w-56 h-auto max-h-72 object-contain"
            />
            <p className="text-[10px] text-zinc-600 font-medium mt-1">
              NAPAS 24/7 Quick Transfer • VietQR Standard
            </p>
          </div>

          {/* Transfer Details Breakdown */}
          <div className="bg-zinc-900/70 border border-zinc-800/80 rounded-xl p-3.5 space-y-2">
            {/* Bank Name */}
            <div className="flex items-center justify-between py-1 border-b border-zinc-800/60">
              <span className="text-zinc-400 flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5 text-zinc-500" /> Bank
              </span>
              <span className="font-semibold text-zinc-200">{detail.bankName}</span>
            </div>

            {/* Account Number */}
            <div className="flex items-center justify-between py-1 border-b border-zinc-800/60">
              <span className="text-zinc-400">Account Number</span>
              <div className="flex items-center gap-1.5">
                <span className="font-mono font-bold text-emerald-400 text-sm">
                  {detail.bankAccountNumber}
                </span>
                <button
                  type="button"
                  onClick={() => handleCopy(detail.bankAccountNumber, "Account Number")}
                  className="text-zinc-400 hover:text-white p-1 rounded hover:bg-zinc-800 transition cursor-pointer"
                  title="Copy account number"
                >
                  {copiedField === "Account Number" ? (
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
            </div>

            {/* Account Holder */}
            <div className="flex items-center justify-between py-1 border-b border-zinc-800/60">
              <span className="text-zinc-400">Account Holder</span>
              <span className="font-semibold text-zinc-200 uppercase">
                {detail.bankAccountHolder}
              </span>
            </div>

            {/* Payout Amount */}
            <div className="flex items-center justify-between py-1 border-b border-zinc-800/60">
              <span className="text-zinc-400">Disbursement Amount</span>
              <span className="font-bold text-emerald-400 text-sm">
                {formatCurrency(detail.refundAmount)}
              </span>
            </div>

            {/* Transfer Memo */}
            <div className="flex items-center justify-between py-1">
              <span className="text-zinc-400">Transfer Memo</span>
              <div className="flex items-center gap-1.5">
                <span className="font-mono text-zinc-200 font-medium text-[11px]">
                  {memo}
                </span>
                <button
                  type="button"
                  onClick={() => handleCopy(memo, "Transfer Memo")}
                  className="text-zinc-400 hover:text-white p-1 rounded hover:bg-zinc-800 transition cursor-pointer"
                  title="Copy transfer memo"
                >
                  {copiedField === "Transfer Memo" ? (
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-zinc-800/80 bg-zinc-900/40 flex items-center justify-between">
          <a
            href={qrUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[11px] text-zinc-400 hover:text-emerald-400 flex items-center gap-1 transition"
          >
            <ExternalLink className="w-3 h-3" /> Open QR in new tab
          </a>
          <Button
            type="button"
            size="sm"
            onClick={onClose}
            className="h-8 px-5 text-xs bg-emerald-600 hover:bg-emerald-500 text-white font-semibold cursor-pointer rounded-lg shadow-sm shadow-emerald-950 transition-colors"
          >
            Done
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
