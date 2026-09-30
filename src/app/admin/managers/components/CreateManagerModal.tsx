"use client";

import React, { useState, useEffect } from "react";
import { X, Loader2 } from "lucide-react";
import { Manager } from "../types";
import ProvinceSelect from "@/components/ProvinceSelect";

interface CreateManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (newManager: Manager) => void;
  getAccessToken: () => string | null;
  showToast: {
    success: (title: string, message?: string) => void;
    error: (title: string, message?: string) => void;
  };
}

export default function CreateManagerModal({
  isOpen,
  onClose,
  onSuccess,
  getAccessToken,
  showToast,
}: CreateManagerModalProps) {
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    gender: "MALE" as "MALE" | "FEMALE",
    dob: "",
    hometown: "",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setFormData({
        fullName: "",
        email: "",
        phone: "",
        gender: "MALE",
        dob: "",
        hometown: "",
      });
      setFormError(null);
      setIsSubmitting(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    // Client-side validations (Không được để trống bất kỳ trường nào)
    const trimmedFullName = formData.fullName.trim();
    if (!trimmedFullName) {
      setFormError("Vui lòng nhập họ và tên quản lý.");
      return;
    }
    // Chỉ cho phép chữ cái tiếng Việt/quốc tế, mỗi từ cách nhau đúng 1 dấu cách, không số, không ký tự đặc biệt
    const fullNameRegex = /^[\p{L}]+( [\p{L}]+)*$/u;
    if (!fullNameRegex.test(trimmedFullName)) {
      setFormError(
        "Họ và tên chỉ được chứa chữ cái, mỗi từ chỉ cách nhau đúng 1 khoảng trắng, không được chứa số hoặc ký tự đặc biệt."
      );
      return;
    }

    if (!formData.email.trim()) {
      setFormError("Vui lòng nhập địa chỉ email công vụ.");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email.trim())) {
      setFormError("Định dạng email không hợp lệ.");
      return;
    }

    if (!formData.phone.trim()) {
      setFormError("Vui lòng nhập số điện thoại liên lạc.");
      return;
    }

    const phoneRegex = /^(0|\+84)[3|5|7|8|9][0-9]{8}$/;
    if (!phoneRegex.test(formData.phone.trim())) {
      setFormError("Số điện thoại không đúng định dạng số di động Việt Nam (10 số, bắt đầu bằng 03, 05, 07, 08, 09).");
      return;
    }

    if (!formData.gender) {
      setFormError("Vui lòng chọn giới tính.");
      return;
    }

    if (!formData.dob) {
      setFormError("Vui lòng chọn ngày tháng năm sinh.");
      return;
    }
    const birthDate = new Date(formData.dob);
    if (isNaN(birthDate.getTime())) {
      setFormError("Ngày sinh không hợp lệ.");
      return;
    }
    const today = new Date();
    const currentYear = today.getFullYear();
    const minBirthYear = currentYear - 65 + 1; // Nhỏ hơn 65 tuổi
    const maxBirthYear = currentYear - 18;     // Từ đủ 18 tuổi trở lên

    let age = currentYear - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    if (age < 18 || age >= 65) {
      setFormError(`Năm sinh của quản lý phải từ năm ${minBirthYear} đến năm ${maxBirthYear} (từ 18 đến dưới 65 tuổi).`);
      return;
    }

    if (!formData.hometown.trim()) {
      setFormError("Vui lòng chọn quê quán.");
      return;
    }

    try {
      setIsSubmitting(true);
      const token = getAccessToken();

      const payload = {
        fullName: formData.fullName.trim(),
        email: formData.email.trim().toLowerCase(),
        phone: formData.phone.trim(),
        gender: formData.gender,
        dob: formData.dob,
        hometown: formData.hometown.trim(),
      };

      const res = await fetch("/api/managers", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(payload),
      });

      const result = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(result.message || "Tạo tài khoản quản lý thất bại.");
      }

      showToast.success(
        "Tạo tài khoản quản lý thành công",
        "Mật khẩu tạm thời đã được tự động gửi qua email quản lý."
      );

      onSuccess(result.data);
      onClose();
    } catch (err: any) {
      setFormError(err.message || "Đã xảy ra lỗi khi tạo tài khoản quản lý.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fade-in">
      <div
        className="relative w-full max-w-lg rounded-2xl border border-[#1e293b] bg-[#0b1329] p-6 shadow-2xl transition-all"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header: Title + Close button */}
        <div className="flex items-center justify-between pb-3">
          <h2 className="text-lg font-bold text-white tracking-tight">
            Tạo tài khoản quản lý
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-zinc-400 hover:text-white hover:bg-[#121c32] transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Subtitle */}
        <p className="text-xs text-zinc-400 mb-5 font-normal">
          Thông tin tài khoản
        </p>

        {/* Error notification */}
        {formError && (
          <div className="mb-4 rounded-lg bg-rose-500/10 border border-rose-500/30 p-3 text-xs text-rose-400">
            {formError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Row 1: Họ và tên & Email */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-zinc-200 mb-1.5">
                Họ và tên <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={formData.fullName}
                onChange={(e) =>
                  setFormData({ ...formData, fullName: e.target.value })
                }
                placeholder="Nhập họ và tên..."
                className="w-full h-10 px-3.5 rounded-lg bg-[#0f172a] border border-emerald-500/50 text-white text-xs placeholder:text-zinc-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 transition-all"
                autoFocus
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-200 mb-1.5">
                Email <span className="text-rose-500">*</span>
              </label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) =>
                  setFormData({ ...formData, email: e.target.value })
                }
                placeholder="email@omnigym.com"
                className="w-full h-10 px-3.5 rounded-lg bg-[#0f172a] border border-[#1e293b] text-white text-xs placeholder:text-zinc-500 focus:outline-none focus:border-emerald-500 transition-all"
              />
            </div>
          </div>

          {/* Row 2: Số điện thoại & Giới tính */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-zinc-200 mb-1.5">
                Số điện thoại <span className="text-rose-500">*</span>
              </label>
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) =>
                  setFormData({ ...formData, phone: e.target.value })
                }
                placeholder="0901234567"
                className="w-full h-10 px-3.5 rounded-lg bg-[#0f172a] border border-[#1e293b] text-white text-xs placeholder:text-zinc-500 focus:outline-none focus:border-emerald-500 transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-200 mb-1.5">
                Giới tính <span className="text-rose-500">*</span>
              </label>
              <select
                value={formData.gender}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    gender: e.target.value as "MALE" | "FEMALE",
                  })
                }
                className="w-full h-10 px-3.5 rounded-lg bg-[#0f172a] border border-[#1e293b] text-white text-xs focus:outline-none focus:border-emerald-500 transition-all cursor-pointer"
              >
                <option value="MALE" className="bg-[#0b1329] text-white">Nam</option>
                <option value="FEMALE" className="bg-[#0b1329] text-white">Nữ</option>
              </select>
            </div>
          </div>

          {/* Row 3: Ngày tháng năm sinh & Quê quán */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-zinc-200 mb-1.5">
                Ngày sinh <span className="text-rose-500">*</span>
              </label>
              <input
                type="date"
                value={formData.dob}
                onChange={(e) =>
                  setFormData({ ...formData, dob: e.target.value })
                }
                className="w-full h-10 px-3.5 rounded-lg bg-[#0f172a] border border-[#1e293b] text-white text-xs placeholder:text-zinc-500 focus:outline-none focus:border-emerald-500 transition-all scheme-dark"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-200 mb-1.5">
                Quê quán <span className="text-rose-500">*</span>
              </label>
              <ProvinceSelect
                value={formData.hometown}
                onChange={(val) =>
                  setFormData({ ...formData, hometown: val })
                }
              />
            </div>
          </div>

          {/* Bottom Security Note */}
          <p className="text-[11px] text-zinc-400 pt-1 leading-relaxed">
            Mật khẩu tạm được gửi qua email. Tài khoản ở trạng thái &ldquo;Chưa xác minh&rdquo; cho tới khi quản lý kích hoạt.
          </p>

          {/* Action Buttons: Hủy & Tạo tài khoản */}
          <div className="flex items-center justify-end gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-5 py-2 rounded-lg border border-[#1e293b] bg-[#121c32] hover:bg-[#1a2b4b] text-xs font-medium text-zinc-300 hover:text-white transition-colors cursor-pointer"
            >
              Huỷ
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center justify-center gap-1.5 px-5 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-600 disabled:opacity-50 text-zinc-950 font-bold text-xs shadow-md transition-all cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <Loader2 size={13} className="animate-spin" />
                  <span>Đang xử lý...</span>
                </>
              ) : (
                <span>Tạo tài khoản</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
