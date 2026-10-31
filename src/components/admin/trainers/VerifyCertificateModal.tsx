"use client";

import React, { useState } from "react";
import {
  X,
  Award,
  CheckCircle2,
  XCircle,
  ExternalLink,
  AlertCircle,
  Loader2,
} from "lucide-react";
import { api } from "@/lib/api-client";

export interface PendingCertItem {
  id: string;
  certificateName: string;
  issuingOrg: string;
  certificateUrl: string | null;
  issueDate: string;
  expiryDate: string | null;
  status: string;
  trainer: {
    id: string;
    fullName: string;
    email?: string;
    phone?: string;
    avatarUrl?: string | null;
    specialization?: string | null;
  };
}
interface Props {
  cert: PendingCertItem | null;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export default function VerifyCertificateModal({
  cert,
  isOpen,
  onClose,
  onSuccess,
}: Props) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [rejectMode, setRejectMode] = useState(false);
  const [rejectReason, setRejectReason] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  if (!isOpen || !cert) return null;

  const handleApprove = async () => {
    setIsSubmitting(true);
    setErrorMsg("");
    try {
        await api.patch(`/api/trainers/admin/certificates/${cert.id}/verify`, {
        status: "APPROVED",
        });
        onSuccess();
        onClose();
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      setErrorMsg(error.response?.data?.message || "Error approving certificate.");
    }finally{
              setIsSubmitting(false);

    }
  };

  const handleReject = async () => {
    if (!rejectReason.trim()) {
      setErrorMsg("Please enter a rejection reason.");
      return;
    }
    setIsSubmitting(true);
    setErrorMsg("");
    try {
      await api.patch(`/api/trainers/admin/certificates/${cert.id}/verify`, {
        status: "REJECTED",
        reason: rejectReason.trim(),
      });
      onSuccess();
      onClose();
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      setErrorMsg(error.response?.data?.message || "Error rejecting certificate.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
      <div className="bg-[#111622] border border-white/[0.08] rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-white/[0.07]">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-white/[0.06] text-white border border-white/[0.08]">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-white text-base">PT Certificate Verification</h3>
              <p className="text-xs text-zinc-400">Trainer: {cert.trainer.fullName} ({cert.trainer.email})</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Thông tin chứng chỉ */}
          <div className="grid grid-cols-2 gap-3 p-4 rounded-xl bg-[#090d14] border border-white/[0.08] text-xs">
            <div>
              <span className="text-zinc-500 block">Certificate Name:</span>
              <span className="font-bold text-white">{cert.certificateName}</span>
            </div>
            <div>
              <span className="text-zinc-500 block">Issuing Body:</span>
              <span className="font-bold text-white">{cert.issuingOrg}</span>
            </div>
            <div>
              <span className="text-zinc-500 block">Issued Date:</span>
              <span className="text-zinc-300 tabular-nums">{new Date(cert.issueDate).toLocaleDateString("en-US")}</span>
            </div>
            <div>
              <span className="text-zinc-500 block">Expiry Date:</span>
              <span className="text-zinc-300 tabular-nums">{cert.expiryDate ? new Date(cert.expiryDate).toLocaleDateString("en-US") : "Lifetime / No Expiry"}</span>
            </div>
          </div>

          {/* Ảnh chứng chỉ */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-semibold text-zinc-300">Original Certificate Scan:</label>
              {cert.certificateUrl && (
                <a href={cert.certificateUrl} target="_blank" rel="noreferrer" className="text-[11px] text-zinc-300 hover:text-white hover:underline flex items-center gap-1">
                  Open Full Image <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>
            {cert.certificateUrl ? (
              <div className="relative rounded-xl overflow-hidden border border-white/[0.08] bg-[#090d14] max-h-80 flex items-center justify-center">
                <img src={cert.certificateUrl} alt={cert.certificateName} className="max-h-80 w-auto object-contain" />
              </div>
            ) : (
              <p className="text-xs text-zinc-500 italic">No image attached.</p>
            )}
          </div>

          {/* Ô nhập lý do từ chối nếu bấm từ chối */}
          {rejectMode && (
            <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 space-y-2">
              <label className="text-xs font-semibold text-rose-300 block">Rejection reason (*):</label>
              <textarea
                rows={3}
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder="Enter detailed reason to inform the trainer..."
                className="w-full bg-[#090d14] border border-white/[0.08] rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-rose-500"
              />
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="p-4 bg-[#111622] border-t border-white/[0.07] flex items-center justify-end gap-2.5">
          <button type="button" onClick={onClose} disabled={isSubmitting} className="px-4 py-2 rounded-xl text-xs font-medium text-zinc-300 hover:text-white bg-[#090d14] hover:bg-white/[0.06] border border-white/[0.08] transition-colors cursor-pointer">
            Close
          </button>

          {!rejectMode ? (
            <>
              <button
                type="button"
                onClick={() => setRejectMode(true)}
                disabled={isSubmitting}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-rose-400 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <XCircle className="w-4 h-4" />
                Reject
              </button>
              <button
                type="button"
                onClick={handleApprove}
                disabled={isSubmitting}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-zinc-950 bg-emerald-500 hover:bg-emerald-400 shadow-xs flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                Approve
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={handleReject}
              disabled={isSubmitting}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-rose-600 hover:bg-rose-500 flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
              Confirm Rejection
            </button>
          )}
        </div>
      </div>
    </div>
  );

}
