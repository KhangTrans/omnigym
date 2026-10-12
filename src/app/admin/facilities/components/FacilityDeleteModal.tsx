"use client";

import React, { useState } from "react";
import {
  AlertTriangle,
  Trash2,
  X,
  Loader2,
  ShieldAlert,
  Hash,
  Building,
  MapPin,
} from "lucide-react";
import { Facility } from "../types";

interface FacilityDeleteModalProps {
  facility: Facility | null;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (deletedId: string) => void;
  getAccessToken: () => string | null | Promise<string | null>;
  showToast: {
    success: (title: string, desc?: string) => void;
    error: (title: string, desc?: string) => void;
  };
}

export default function FacilityDeleteModal({
  facility,
  isOpen,
  onClose,
  onSuccess,
  getAccessToken,
  showToast,
}: FacilityDeleteModalProps) {
  const [isDeleting, setIsDeleting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (!isOpen || !facility) return null;

  const handleDelete = async () => {
    try {
      setIsDeleting(true);
      setErrorMessage(null);
      const token = await getAccessToken();

      const res = await fetch(`/api/facilities/${facility.id}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(
          data.message || "Xóa thiết bị thất bại. Vui lòng thử lại sau."
        );
      }

      showToast.success(
        "Xóa thiết bị thành công",
        `Đã lưu trữ lịch sử và gỡ bỏ thiết bị: ${facility.name}`
      );

      onSuccess(facility.id);
      onClose();
    } catch (err: any) {
      setErrorMessage(err.message || "Đã xảy ra lỗi khi xóa thiết bị.");
      showToast.error("Lỗi khi xóa thiết bị", err.message);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
      <div className="bg-[#0f172a] border border-[#1e293b] rounded-2xl w-full max-w-md overflow-hidden flex flex-col shadow-2xl animate-scale-up text-zinc-300">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#1e293b] bg-[#1a1215]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-white tracking-wide">
                  Xác Nhận Xóa / Thanh Lý
                </h2>
              </div>
              <p className="text-xs text-zinc-400">Hành động gỡ bỏ tài sản khỏi danh mục hoạt động</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-4">
          {errorMessage && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          <p className="text-xs text-zinc-300 leading-relaxed">
            Bạn có chắc chắn muốn xóa thiết bị sau đây khỏi danh mục trang thiết bị hoạt động?
          </p>

          {/* Asset Recap Card */}
          <div className="bg-[#121c32] p-4 rounded-xl border border-[#1a2b4b] space-y-2.5">
            <div className="flex items-center gap-3">
              <img
                src={
                  facility.imageUrl ||
                  "https://images.unsplash.com/photo-1540497077202-7c8a3999166f?w=600"
                }
                alt={facility.name}
                className="w-12 h-12 rounded-lg object-cover bg-black/40 border border-[#1e293b]"
                onError={(e) => {
                  (e.target as HTMLImageElement).src =
                    "https://images.unsplash.com/photo-1540497077202-7c8a3999166f?w=600";
                }}
              />
              <div className="flex-1 min-w-0">
                <h4 className="text-sm font-bold text-white truncate">
                  {facility.name}
                </h4>
                <div className="flex items-center gap-2 mt-1 text-[11px] text-zinc-400">
                  {facility.serialNumber && (
                    <span className="font-mono bg-zinc-800 px-1.5 py-0.5 rounded border border-zinc-700">
                      {facility.serialNumber}
                    </span>
                  )}
                  {facility.manufacturer && (
                    <span className="truncate">{facility.manufacturer}</span>
                  )}
                </div>
              </div>
            </div>

            {facility.location && (
              <div className="text-[11px] text-zinc-400 flex items-center gap-1.5 pt-2 border-t border-[#1e293b]">
                <MapPin className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span className="truncate">Vị trí: {facility.location}</span>
              </div>
            )}
          </div>

          {/* Soft-Delete Data Integrity Guarantee Notice (BR-079, BR-080) */}
          <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-300 text-[11px] leading-relaxed flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-400" />
            <div>
              <strong className="font-semibold block text-amber-200 mb-0.5">
                Chính sách bảo toàn dữ liệu (Soft-delete):
              </strong>
              Thiết bị sẽ được đánh dấu ngừng hoạt động và ẩn khỏi danh sách. Toàn bộ nhật ký bảo trì và dữ liệu lịch sử được lưu trữ an toàn trong cơ sở dữ liệu.
            </div>
          </div>
        </div>

        {/* Modal Footer Actions */}
        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-[#1e293b] bg-[#131f37]">
          <button
            type="button"
            onClick={onClose}
            disabled={isDeleting}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-zinc-400 hover:text-white hover:bg-white/5 transition-colors"
          >
            Hủy Bỏ
          </button>

          <button
            type="button"
            onClick={handleDelete}
            disabled={isDeleting}
            className="px-4 py-2 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-500 text-white shadow-lg shadow-rose-600/25 disabled:opacity-50 flex items-center gap-1.5 transition-all"
          >
            {isDeleting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Đang xóa...
              </>
            ) : (
              <>
                <Trash2 className="w-4 h-4" />
                Xác Nhận Xóa Thiết Bị
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
