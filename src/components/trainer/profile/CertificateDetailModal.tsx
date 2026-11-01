"use client";

import React from "react";
import {
  Award,
  X,
  ZoomIn,
  ExternalLink,
  ShieldCheck,
  Clock,
  AlertCircle,
} from "lucide-react";
import { formatDate } from "@/lib/format";
import { CertificateItem } from "./types";

interface CertificateDetailModalProps {
  cert: CertificateItem | null;
  onClose: () => void;
  onOpenLightbox: (url: string, title: string) => void;
}

export function CertificateDetailModal({
  cert,
  onClose,
  onOpenLightbox,
}: CertificateDetailModalProps) {
  if (!cert) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl overflow-hidden rounded-2xl border border-zinc-800 bg-[#0c1220] p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-4 border-b border-zinc-800">
          <h3 className="font-bold text-base text-white flex items-center gap-2">
            <Award className="size-5 text-primary" />
            Diploma & Certificate Details
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-white transition-colors cursor-pointer"
          >
            <X className="size-5" />
          </button>
        </div>

        <div className="mt-5 grid gap-6 md:grid-cols-2">
          {/* Left Column: Image scan */}
          <div>
            <span className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">
              Certificate Scan
            </span>
            {cert.certificateUrl ? (
              <div className="group relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950 flex items-center justify-center">
                <img
                  src={cert.certificateUrl}
                  alt={cert.name}
                  className="size-full object-contain"
                />
                <div className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      onOpenLightbox(
                        cert.certificateUrl!,
                        `Certificate: ${cert.name}`
                      )
                    }
                    className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-900/90 border border-zinc-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-zinc-800 cursor-pointer"
                  >
                    <ZoomIn className="size-3.5" /> Zoom
                  </button>
                  <a
                    href={cert.certificateUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-bold text-black hover:bg-primary/90"
                  >
                    <ExternalLink className="size-3.5" /> Open original
                  </a>
                </div>
              </div>
            ) : (
              <div className="aspect-[4/3] w-full rounded-xl border border-dashed border-zinc-800 bg-zinc-950/60 flex flex-col items-center justify-center text-zinc-600 text-xs gap-2">
                <Award className="size-8" />
                <span>No image attached</span>
              </div>
            )}
          </div>

          {/* Right Column: Info */}
          <div className="space-y-4">
            <div>
              <span className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">
                Certificate / Diploma Name
              </span>
              <p className="mt-1 text-sm font-bold text-white leading-snug">
                {cert.name}
              </p>
            </div>

            <div>
              <span className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">
                Issuing Organization
              </span>
              <p className="mt-0.5 text-xs text-zinc-300">{cert.issuer}</p>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2 border-t border-zinc-800/60">
              <div>
                <span className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">
                  Issue Date
                </span>
                <p className="mt-0.5 text-xs font-mono font-medium text-zinc-200">
                  {formatDate(cert.issueDate)}
                </p>
              </div>
              <div>
                <span className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">
                  Expiry Date
                </span>
                <p className="mt-0.5 text-xs font-mono font-medium text-zinc-200">
                  {cert.expiryDate
                    ? formatDate(cert.expiryDate)
                    : "Permanent / No Expiry"}
                </p>
              </div>
            </div>

            <div className="pt-2 border-t border-zinc-800/60">
              <span className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider block mb-1.5">
                Verification Status
              </span>
              {cert.status === "APPROVED" && (
                <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-3">
                  <div className="flex items-center gap-2 text-xs font-bold text-emerald-400">
                    <ShieldCheck className="size-4" />
                    Verified & Endorsed
                  </div>
                  <p className="mt-1 text-[11px] text-zinc-400 leading-relaxed">
                    This certificate has been verified by gym administrators and
                    is publicly displayed on your profile.
                  </p>
                  {cert.reviewedBy && (
                    <p className="mt-1.5 text-[11px] font-semibold text-emerald-300">
                      Reviewer: {cert.reviewedBy}
                    </p>
                  )}
                </div>
              )}
              {cert.status === "PENDING" && (
                <div className="rounded-xl border border-amber-500/20 bg-amber-500/10 p-3">
                  <div className="flex items-center gap-2 text-xs font-bold text-amber-400">
                    <Clock className="size-4" />
                    Pending Approval
                  </div>
                  <p className="mt-1 text-[11px] text-zinc-400 leading-relaxed">
                    This certificate is currently undergoing credentials
                    verification by gym management.
                  </p>
                </div>
              )}
              {cert.status === "REJECTED" && (
                <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-3">
                  <div className="flex items-center gap-2 text-xs font-bold text-red-400">
                    <AlertCircle className="size-4" />
                    Requirements Not Met
                  </div>
                  <p className="mt-1 text-[11px] text-zinc-400 leading-relaxed">
                    This certificate does not meet gym verification standards or
                    the scanned image is unclear.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="mt-6 flex justify-end border-t border-zinc-800 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-zinc-700 bg-zinc-800 px-4 py-2 text-xs font-semibold text-zinc-200 hover:bg-zinc-700 transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
