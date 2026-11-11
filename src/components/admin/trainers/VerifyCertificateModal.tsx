"use client";

import React, { useState, useEffect, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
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

const emptySubscribe = () => () => {};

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

  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  // Prevent background scroll when modal is open
  useEffect(() => {
    if (isOpen) {
      const originalStyle = window.getComputedStyle(document.body).overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = originalStyle;
      };
    }
  }, [isOpen]);

  if (!isOpen || !cert || !isClient) return null;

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
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReject = async () => {
    if (!rejectReason.trim()) {
      setErrorMsg("Please provide a rejection reason.");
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

  const modalContent = (
    <div
      onClick={onClose}
      className="fixed inset-0 z-[9999] flex items-center justify-center p-4 sm:p-6 bg-black/40 backdrop-blur-[2px] animate-fade-in"
      style={{ isolation: "isolate" }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-[#111622] border border-white/[0.08] rounded-2xl w-full max-w-2xl max-h-[82vh] flex flex-col overflow-hidden shadow-2xl text-left text-zinc-100"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-white/[0.07] shrink-0 bg-[#111622]">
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
        <div className="p-6 space-y-4 overflow-y-auto flex-1 min-h-0 overscroll-contain custom-scrollbar">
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
              <span className="text-zinc-500 block">Issuing Organization:</span>
              <span className="text-zinc-300">{cert.issuingOrg}</span>
            </div>
            <div>
              <span className="text-zinc-500 block">Issue Date:</span>
              <span className="text-zinc-300">{cert.issueDate ? new Date(cert.issueDate).toLocaleDateString() : "N/A"}</span>
            </div>
            <div>
              <span className="text-zinc-500 block">Expiry Date:</span>
              <span className="text-zinc-300">{cert.expiryDate ? new Date(cert.expiryDate).toLocaleDateString() : "Lifetime"}</span>
            </div>
          </div>

          {/* Xem ảnh / file chứng chỉ */}
          {cert.certificateUrl && (
            <div className="space-y-2">
              <span className="text-xs font-semibold text-zinc-400">Attached Certificate File:</span>
              <div className="rounded-xl border border-white/[0.08] bg-[#090d14] p-3 flex items-center justify-between">
                <span className="text-xs text-zinc-300 truncate max-w-[300px]">
                  {cert.certificateUrl.split("/").pop() || "certificate_file"}
                </span>
                <a
                  href={cert.certificateUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white/[0.06] hover:bg-white/[0.1] text-zinc-200 transition-colors"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  View Original Document
                </a>
              </div>
              {/* Preview image if image URL */}
              {/\.(jpe?g|png|webp|gif)$/i.test(cert.certificateUrl) && (
                <div className="mt-2 rounded-xl overflow-hidden border border-white/[0.08] max-h-56 flex items-center justify-center bg-black/40">
                  <img src={cert.certificateUrl} alt="Certificate preview" className="max-h-56 object-contain" />
                </div>
              )}
            </div>
          )}

          {/* Nhập lý do từ chối nếu rejectMode */}
          {rejectMode && (
            <div className="space-y-1.5 pt-2 border-t border-white/[0.07]">
              <label className="text-xs font-semibold text-rose-400">
                Rejection Reason (required):
              </label>
              <textarea
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder="Specify reason for certificate rejection..."
                rows={3}
                className="w-full p-3 rounded-xl bg-[#090d14] border border-white/[0.08] text-white text-xs focus:outline-none focus:border-rose-500 transition-colors"
              />
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-[#111622] border-t border-white/[0.07] flex items-center justify-end gap-2.5 shrink-0">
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

  return createPortal(modalContent, document.body);
}
