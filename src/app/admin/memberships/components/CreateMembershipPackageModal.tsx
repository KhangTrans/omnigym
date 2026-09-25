"use client";

import React, { useState } from "react";
import {
  X,
  CreditCard,
  Plus,
  Loader2,
  AlertCircle,
  Calendar,
  CheckCircle2,
  Sparkles,
} from "lucide-react";
import { MembershipPackage } from "../types";

interface CreateMembershipPackageModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (newPackage: MembershipPackage) => void;
  getAccessToken: () => string | null;
  showToast: {
    success: (title: string, desc?: string) => void;
    error: (title: string, desc?: string) => void;
  };
}

const DURATION_PRESETS = [
  { label: "1 tháng", days: 30 },
  { label: "3 tháng", days: 90 },
  { label: "6 tháng", days: 180 },
  { label: "12 tháng (1 năm)", days: 365 },
];

export default function CreateMembershipPackageModal({
  isOpen,
  onClose,
  onSuccess,
  getAccessToken,
  showToast,
}: CreateMembershipPackageModalProps) {
  const [name, setName] = useState("");
  const [price, setPrice] = useState<number | "">("");
  const [durationDays, setDurationDays] = useState<number | "">(30);
  const [isActive, setIsActive] = useState<boolean>(true);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handlePriceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.replace(/[^0-9]/g, "");
    setPrice(val ? Number(val) : "");
  };

  const handleSelectPreset = (days: number) => {
    setDurationDays(days);
    // Auto-suggest name if empty
    if (!name.trim()) {
      if (days === 30) setName("Hội viên 1 tháng");
      else if (days === 90) setName("Hội viên 3 tháng");
      else if (days === 180) setName("Hội viên 6 tháng");
      else if (days === 365) setName("Hội viên 12 tháng");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    // Validation
    const trimmedName = name.trim();
    if (!trimmedName) {
      setFormError("Vui lòng nhập tên gói hội viên.");
      return;
    }

    if (price === "" || Number(price) <= 0) {
      setFormError("Giá gói tập phải lớn hơn 0 VNĐ (EX-02: Invalid Input Data).");
      return;
    }

    if (durationDays === "" || Number(durationDays) < 1) {
      setFormError("Thời hạn hiệu lực phải tối thiểu 1 ngày (BR-024).");
      return;
    }

    try {
      setIsSubmitting(true);
      const token = getAccessToken();

      const payload = {
        name: trimmedName,
        price: Number(price),
        durationDays: Number(durationDays),
        totalSessions: 0,
        isActive,
      };

      const res = await fetch("/api/packages/membership", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Tạo gói hội viên thất bại.");
      }

      showToast.success(
        "Tạo gói thành công",
        `Gói "${data.data?.name || trimmedName}" đã được đưa vào hệ thống.`
      );

      // Reset form
      setName("");
      setPrice("");
      setDurationDays(30);
      setIsActive(true);

      onSuccess(data.data);
      onClose();
    } catch (err: any) {
      setFormError(err.message || "Đã xảy ra lỗi khi tạo gói hội viên.");
      showToast.error("Không thể tạo gói", err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
      <div className="bg-[#0b1322] border border-zinc-800 rounded-2xl w-full max-w-xl overflow-hidden flex flex-col shadow-2xl animate-scale-up text-zinc-300">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-800/80 bg-[#0e172a]/60">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
              <CreditCard className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base md:text-lg font-extrabold text-white tracking-wide">
                Tạo gói hội viên mới
              </h2>
              <p className="text-xs text-zinc-400">
                Cấu hình thông tin thẻ tập, giá niêm yết và thời hạn sử dụng
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800/50 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto max-h-[80vh]">
          {/* Error Alert */}
          {formError && (
            <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span className="leading-relaxed">{formError}</span>
            </div>
          )}

          {/* 1. Tên gói */}
          <div>
            <label className="text-xs font-bold text-zinc-300 block mb-1.5">
              Tên gói hội viên <span className="text-rose-400">*</span>
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="VD: Hội viên 1 tháng, Hội viên sinh viên 6 tháng..."
              className="w-full bg-[#0d1627] border border-zinc-800 rounded-lg px-3.5 py-2.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500 transition-colors"
            />
          </div>

          {/* 2. Giá niêm yết */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-bold text-zinc-300">
                Giá niêm yết (VNĐ) <span className="text-rose-400">*</span>
              </label>
              {price !== "" && Number(price) > 0 && (
                <span className="text-xs font-bold text-emerald-400">
                  {Number(price).toLocaleString("vi-VN")} VNĐ
                </span>
              )}
            </div>
            <div className="relative">
              <input
                type="text"
                required
                value={price !== "" ? Number(price).toLocaleString("vi-VN") : ""}
                onChange={handlePriceChange}
                placeholder="VD: 600000"
                className="w-full bg-[#0d1627] border border-zinc-800 rounded-lg pl-3.5 pr-14 py-2.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500 transition-colors"
              />
              <span className="absolute right-3 top-2.5 text-xs text-zinc-400 font-bold pointer-events-none">
                VNĐ
              </span>
            </div>
          </div>

          {/* 3. Thời hạn sử dụng (Ngày) & Presets */}
          <div>
            <label className="text-xs font-bold text-zinc-300 block mb-1.5">
              Thời hạn hiệu lực (Số ngày) <span className="text-rose-400">*</span>
            </label>
            <div className="flex items-center gap-2 mb-2">
              <input
                type="number"
                min={1}
                required
                value={durationDays}
                onChange={(e) =>
                  setDurationDays(e.target.value ? Number(e.target.value) : "")
                }
                placeholder="VD: 30"
                className="flex-1 bg-[#0d1627] border border-zinc-800 rounded-lg px-3.5 py-2.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500 transition-colors"
              />
              <span className="text-xs text-zinc-400 font-medium px-2">ngày</span>
            </div>

            {/* Presets Button */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="text-[11px] text-zinc-500">Mẫu nhanh:</span>
              {DURATION_PRESETS.map((p) => (
                <button
                  type="button"
                  key={p.days}
                  onClick={() => handleSelectPreset(p.days)}
                  className={`text-[11px] px-2.5 py-1 rounded-md border transition-colors cursor-pointer ${
                    durationDays === p.days
                      ? "bg-emerald-500/10 border-emerald-500/50 text-emerald-400 font-bold"
                      : "bg-[#0d1627] border-zinc-800 text-zinc-400 hover:text-white hover:border-zinc-700"
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          {/* 4. Trạng thái phát hành */}
          <div>
            <label className="text-xs font-bold text-zinc-300 block mb-1.5">
              Trạng thái mở bán
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setIsActive(true)}
                className={`flex items-center justify-center gap-2 p-3 rounded-lg border text-xs font-bold transition-all cursor-pointer ${
                  isActive
                    ? "bg-[#07271e] border-emerald-800 text-emerald-400 shadow-sm"
                    : "bg-[#0d1627] border-zinc-800 text-zinc-400 hover:border-zinc-700 hover:text-white"
                }`}
              >
                <span className="w-2 h-2 rounded-full bg-emerald-400" />
                <span>Đang bán</span>
              </button>

              <button
                type="button"
                onClick={() => setIsActive(false)}
                className={`flex items-center justify-center gap-2 p-3 rounded-lg border text-xs font-bold transition-all cursor-pointer ${
                  !isActive
                    ? "bg-[#141e33] border-zinc-700 text-zinc-200 shadow-sm"
                    : "bg-[#0d1627] border-zinc-800 text-zinc-400 hover:border-zinc-700 hover:text-white"
                }`}
              >
                <span className="w-2 h-2 rounded-full bg-zinc-500" />
                <span>Ngừng bán</span>
              </button>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-zinc-800/80">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2 bg-[#101b30] hover:bg-[#162542] text-zinc-300 font-medium rounded-lg border border-zinc-800 transition-colors text-xs cursor-pointer"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex items-center gap-1.5 px-5 py-2 bg-[#22c55e] hover:bg-[#16a34a] text-zinc-950 font-bold rounded-lg transition-colors text-xs shadow-sm disabled:opacity-50 cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Đang xử lý...</span>
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4 stroke-[3]" />
                  <span>Lưu gói hội viên</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
