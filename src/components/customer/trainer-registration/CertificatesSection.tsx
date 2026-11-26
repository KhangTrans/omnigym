"use client";

import React from "react";
import {
  Award,
  Plus,
  FileCheck,
  Trash2,
  Check,
  UploadCloud,
  Loader2,
} from "lucide-react";
import { CertificateItem } from "./types";

interface CertificatesSectionProps {
  certificates: CertificateItem[];
  onAddCertificate: () => void;
  onRemoveCertificate: (id: string) => void;
  onCertChange: (
    id: string,
    field: keyof Omit<CertificateItem, "id" | "isUploading">,
    value: string
  ) => void;
  onCertFile: (id: string, e: React.ChangeEvent<HTMLInputElement>) => void;
}

export function CertificatesSection({
  certificates,
  onAddCertificate,
  onRemoveCertificate,
  onCertChange,
  onCertFile,
}: CertificatesSectionProps) {
  const certsListRef = React.useRef<HTMLDivElement>(null);

  const handleAddCertificateWithScroll = () => {
    onAddCertificate();
    setTimeout(() => {
      if (certsListRef.current) {
        certsListRef.current.scrollTo({
          top: certsListRef.current.scrollHeight,
          behavior: "smooth",
        });
      }
    }, 100);
  };

  return (
    <div className="bg-zinc-900/60 border border-zinc-800 rounded-xl sm:rounded-2xl p-4 sm:p-6 backdrop-blur-md">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5 sm:mb-6 pb-4 border-b border-zinc-800">
        <div className="flex items-start sm:items-center gap-3">
          <div className="w-9 h-9 shrink-0 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20 flex items-center justify-center">
            <Award className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-bold text-white flex flex-wrap items-center gap-2">
              4. Fitness Certifications & Diplomas
              <span className="text-[11px] px-2 py-0.5 rounded bg-red-500/10 text-red-400 border border-red-500/30">
                Required
              </span>
            </h3>
            <p className="text-xs text-zinc-400 mt-0.5">
              Minimum 1 valid certified credential required (NASM, ACE, FISAF, CSCS or equivalent)
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleAddCertificateWithScroll}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-3.5 py-2 sm:py-1.5 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 text-xs font-semibold transition cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5 shrink-0" /> Add Another Certificate
        </button>
      </div>

      {/* Certificates list */}
      <div
        ref={certsListRef}
        className="space-y-4 max-h-[360px] sm:max-h-[380px] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-zinc-700 scrollbar-track-zinc-900/60 rounded-xl scroll-smooth"
      >
        {certificates.map((cert, index) => (
          <div
            key={cert.id}
            className="bg-zinc-950/50 border border-zinc-800/80 rounded-xl p-3.5 sm:p-4 relative transition hover:border-zinc-700"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold text-emerald-400 flex items-center gap-1.5">
                <FileCheck className="w-4 h-4 shrink-0" /> Certificate #{index + 1}
              </span>
              {certificates.length > 1 && (
                <button
                  type="button"
                  onClick={() => onRemoveCertificate(cert.id)}
                  className="text-zinc-500 hover:text-red-400 transition p-1 cursor-pointer"
                  title="Remove certificate"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
              <div>
                <label className="block text-[11px] font-semibold text-zinc-300 mb-1">
                  Certificate / Degree Name <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={cert.certificate_name}
                  onChange={(e) =>
                    onCertChange(cert.id, "certificate_name", e.target.value)
                  }
                  placeholder="e.g. NASM Certified Personal Trainer"
                  className="w-full px-3 py-2.5 sm:py-2 bg-zinc-900 border border-zinc-700/50 rounded-lg text-base sm:text-xs text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-zinc-300 mb-1">
                  Issuing Organization <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={cert.issuingOrg}
                  onChange={(e) =>
                    onCertChange(cert.id, "issuingOrg", e.target.value)
                  }
                  placeholder="e.g. National Academy of Sports Medicine"
                  className="w-full px-3 py-2.5 sm:py-2 bg-zinc-900 border border-zinc-700/50 rounded-lg text-base sm:text-xs text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
              <div>
                <label className="block text-[11px] font-semibold text-zinc-300 mb-1">
                  Issue Date <span className="text-red-400">*</span>
                </label>
                <input
                  type="date"
                  required
                  max={new Date().toISOString().split("T")[0]}
                  value={cert.issueDate}
                  onChange={(e) =>
                    onCertChange(cert.id, "issueDate", e.target.value)
                  }
                  className="w-full px-3 py-2.5 sm:py-2 bg-zinc-900 border border-zinc-700/50 rounded-lg text-base sm:text-xs text-zinc-100 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-zinc-300 mb-1">
                  Expiry Date (if applicable)
                </label>
                <input
                  type="date"
                  min={cert.issueDate || undefined}
                  value={cert.expiryDate}
                  onChange={(e) =>
                    onCertChange(cert.id, "expiryDate", e.target.value)
                  }
                  className="w-full px-3 py-2.5 sm:py-2 bg-zinc-900 border border-zinc-700/50 rounded-lg text-base sm:text-xs text-zinc-100 focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            {/* Document Upload */}
            <div className="pt-2.5 border-t border-white/[0.07]">
              <div className="flex items-center justify-between mb-2">
                <label className="text-[11px] font-semibold text-zinc-300">
                  Scanned Diploma / Certificate Document
                </label>
                {cert.certificate_url && (
                  <span className="text-[10px] text-emerald-400 flex items-center gap-1 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                    <Check className="w-3 h-3 shrink-0" /> Uploaded
                  </span>
                )}
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3">
                <label className="cursor-pointer inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-zinc-900 hover:bg-zinc-800 border border-zinc-700/60 rounded-lg text-xs font-semibold text-zinc-200 transition w-full sm:w-auto">
                  {cert.isUploading ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-emerald-400 shrink-0" />
                      <span>Uploading...</span>
                    </>
                  ) : (
                    <>
                      <UploadCloud className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      <span>
                        {cert.certificate_url
                          ? "Select Another File"
                          : "Upload File From Device"}
                      </span>
                    </>
                  )}
                  <input
                    type="file"
                    accept="image/*,application/pdf"
                    className="hidden"
                    disabled={cert.isUploading}
                    onChange={(e) => onCertFile(cert.id, e)}
                  />
                </label>

                {cert.certificate_url && (
                  <a
                    href={cert.certificate_url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs text-emerald-400 hover:underline truncate max-w-full sm:max-w-xs block text-center sm:text-left"
                  >
                    View Uploaded Document ↗
                  </a>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}