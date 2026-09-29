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
              4. Bằng cấp & Chứng chỉ thể hình
              <span className="text-[11px] px-2 py-0.5 rounded bg-red-500/10 text-red-400 border border-red-500/30">
                Bắt buộc
              </span>
            </h3>
            <p className="text-xs text-zinc-400 mt-0.5">
              Bắt buộc tối thiểu 1 chứng chỉ hợp lệ (NASM, ACE, FISAF hoặc tương
              đương)
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleAddCertificateWithScroll}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-3.5 py-2 sm:py-1.5 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 text-xs font-semibold transition cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5 shrink-0" /> Thêm chứng chỉ khác
        </button>
      </div>

      {/* Danh sách chứng chỉ - Giới hạn chiều cao và cuộn dọc mượt mà khi thêm nhiều */}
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
                <FileCheck className="w-4 h-4 shrink-0" /> Chứng chỉ #{index + 1}
              </span>
              {certificates.length > 1 && (
                <button
                  type="button"
                  onClick={() => onRemoveCertificate(cert.id)}
                  className="text-zinc-500 hover:text-red-400 transition p-1 cursor-pointer"
                  title="Xóa chứng chỉ này"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
              <div>
                <label className="block text-[11px] font-semibold text-zinc-300 mb-1">
                  Tên chứng chỉ / bằng cấp <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={cert.certificate_name}
                  onChange={(e) =>
                    onCertChange(cert.id, "certificate_name", e.target.value)
                  }
                  placeholder="VD: NASM Certified Personal Trainer"
                  className="w-full px-3 py-2.5 sm:py-2 bg-zinc-900 border border-zinc-700/50 rounded-lg text-base sm:text-xs text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-zinc-300 mb-1">
                  Tổ chức cấp bằng <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={cert.issuingOrg}
                  onChange={(e) =>
                    onCertChange(cert.id, "issuingOrg", e.target.value)
                  }
                  placeholder="VD: National Academy of Sports Medicine"
                  className="w-full px-3 py-2.5 sm:py-2 bg-zinc-900 border border-zinc-700/50 rounded-lg text-base sm:text-xs text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
              <div>
                <label className="block text-[11px] font-semibold text-zinc-300 mb-1">
                  Ngày cấp <span className="text-red-400">*</span>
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
                  Ngày hết hạn (nếu có)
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

            {/* Upload File Bằng cấp từ thiết bị */}
            <div className="pt-2.5 border-t border-zinc-850">
              <div className="flex items-center justify-between mb-2">
                <label className="text-[11px] font-semibold text-zinc-300">
                  Tệp chứng chỉ / văn bằng scan
                </label>
                {cert.certificate_url && (
                  <span className="text-[10px] text-emerald-400 flex items-center gap-1 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                    <Check className="w-3 h-3 shrink-0" /> Đã tải lên
                  </span>
                )}
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3">
                <label className="cursor-pointer inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-zinc-900 hover:bg-zinc-800 border border-zinc-700/60 rounded-lg text-xs font-semibold text-zinc-200 transition w-full sm:w-auto">
                  {cert.isUploading ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-emerald-400 shrink-0" />
                      <span>Đang upload...</span>
                    </>
                  ) : (
                    <>
                      <UploadCloud className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      <span>
                        {cert.certificate_url
                          ? "Chọn lại tệp khác"
                          : "Tải tệp từ thiết bị"}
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
                    Xem tệp đã tải lên ↗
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
