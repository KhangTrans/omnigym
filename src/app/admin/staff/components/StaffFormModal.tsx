"use client";

import React, { useState, useEffect } from "react";
import {
  X,
  UserPlus,
  Save,
  Mail,
  Phone,
  Hash,
  Shield,
  KeyRound,
  Eye,
  EyeOff,
  Sparkles,
  Loader2,
} from "lucide-react";
import { Staff, AccountStatus } from "../types";

interface StaffFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (staffData: Staff, isEdit: boolean) => void;
  staffToEdit?: Staff | null;
  getAccessToken: () => string | null;
  showToast: {
    success: (title: string, message?: string) => void;
    error: (title: string, message?: string) => void;
  };
}

export default function StaffFormModal({
  isOpen,
  onClose,
  onSuccess,
  staffToEdit,
  getAccessToken,
  showToast,
}: StaffFormModalProps) {
  const isEdit = !!staffToEdit;

  const [formData, setFormData] = useState({
    fullName: "",
    staffCode: "",
    email: "",
    phone: "",
    password: "",
    status: "ACTIVE" as AccountStatus,
  });

  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Sinh mã nhân viên ngẫu nhiên tiện lợi
  const generateRandomStaffCode = () => {
    const currentYear = new Date().getFullYear();
    const rand = Math.floor(100 + Math.random() * 900);
    return `STF-${currentYear}-${rand}`;
  };

  // Sinh mật khẩu mạnh ngẫu nhiên
  const generateRandomPassword = () => {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#$%";
    let pass = "Gym@";
    for (let i = 0; i < 6; i++) {
      pass += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setFormData((prev) => ({ ...prev, password: pass }));
    setShowPassword(true);
  };

  useEffect(() => {
    if (staffToEdit) {
      setFormData({
        fullName: staffToEdit.fullName || "",
        staffCode: staffToEdit.staffCode || "",
        email: staffToEdit.email || "",
        phone: staffToEdit.phone || "",
        password: "",
        status: staffToEdit.status || "ACTIVE",
      });
    } else {
      setFormData({
        fullName: "",
        staffCode: generateRandomStaffCode(),
        email: "",
        phone: "",
        password: "",
        status: "ACTIVE",
      });
    }
    setFormError(null);
    setIsSubmitting(false);
  }, [staffToEdit, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    // Client-side Validation (EX-02, EX-04)
    const trimmedFullName = formData.fullName.trim();
    if (!trimmedFullName) {
      setFormError("Vui lòng nhập họ và tên nhân viên.");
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
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.email.trim() || !emailRegex.test(formData.email.trim())) {
      setFormError("Địa chỉ email không đúng định dạng.");
      return;
    }
    if (formData.phone.trim()) {
      const vnPhoneRegex = /^(0|\+84)[35789][0-9]{8}$/;
      if (!vnPhoneRegex.test(formData.phone.trim())) {
        setFormError(
          "Số điện thoại không đúng định dạng di động Việt Nam (Ví dụ: 0901234567 hoặc +84901234567)."
        );
        return;
      }
    }
    if (formData.staffCode.trim()) {
      const staffCodeRegex = /^[A-Za-z0-9_-]+$/;
      if (!staffCodeRegex.test(formData.staffCode.trim())) {
        setFormError("Mã nhân viên chỉ được chứa chữ cái, số, dấu '-' hoặc '_'.");
        return;
      }
    }
    if (isEdit && formData.password && formData.password.length < 8) {
      setFormError("Mật khẩu mới phải có ít nhất 8 ký tự nếu muốn thay đổi.");
      return;
    }

    try {
      setIsSubmitting(true);
      const token = getAccessToken();

      if (!isEdit) {
        // UC-54.1: Gọi API tạo nhân viên mới trên NestJS Backend
        const payload = {
          fullName: formData.fullName.trim(),
          email: formData.email.trim(),
          phone: formData.phone.trim() || undefined,
          staffCode: formData.staffCode.trim() || undefined,
          status: formData.status,
        };

        const res = await fetch("/api/staff", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: JSON.stringify(payload),
        });

        const result = await res.json().catch(() => ({}));

        if (!res.ok) {
          const errMsg =
            Array.isArray(result.message)
              ? result.message.join(", ")
              : result.message || "Không thể khởi tạo nhân viên mới.";
          throw new Error(errMsg);
        }

        const newStaffRecord: Staff = {
          staff_id: result.data.staff_id,
          staffCode: result.data.staffCode,
          fullName: result.data.fullName,
          email: result.data.email,
          phone: result.data.phone || "",
          status: result.data.status,
          createdAt: result.data.createdAt,
          avatarUrl: result.data.avatarUrl,
        };

        showToast.success(
          "Tạo nhân viên thành công",
          `Mật khẩu đăng nhập ngẫu nhiên đã được gửi trực tiếp đến hòm thư ${newStaffRecord.email}.`
        );
        onSuccess(newStaffRecord, false);
        onClose();
      } else {
        // UC-54.2: Gọi API cập nhật nhân viên trên NestJS Backend
        const payload = {
          fullName: formData.fullName.trim(),
          email: formData.email.trim(),
          phone: formData.phone.trim() || undefined,
          staffCode: formData.staffCode.trim() || undefined,
          ...(formData.password && formData.password.trim().length >= 8
            ? { password: formData.password.trim() }
            : {}),
          status: formData.status,
        };

        const res = await fetch(`/api/staff/${staffToEdit.staff_id}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: JSON.stringify(payload),
        });

        const result = await res.json().catch(() => ({}));

        if (!res.ok) {
          const errMsg =
            Array.isArray(result.message)
              ? result.message.join(", ")
              : result.message || "Không thể cập nhật thông tin nhân viên.";
          throw new Error(errMsg);
        }

        const updatedStaff: Staff = {
          staff_id: result.data.staff_id,
          fullName: result.data.fullName,
          staffCode: result.data.staffCode,
          email: result.data.email,
          phone: result.data.phone || "",
          status: result.data.status,
          createdAt: result.data.createdAt,
          avatarUrl: result.data.avatarUrl,
        };

        showToast.success(
          "Cập nhật thành công",
          `Hồ sơ của ${updatedStaff.fullName} đã được cập nhật.`
        );
        onSuccess(updatedStaff, true);
        onClose();
      }
    } catch (err: any) {
      setFormError(err.message || "Đã xảy ra lỗi khi lưu thông tin.");
      showToast.error("Thao tác thất bại", err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in overflow-y-auto">
      <div className="bg-[#121c32] border border-[#1a2b4b] rounded-2xl w-full max-w-xl flex flex-col shadow-2xl overflow-hidden my-auto text-left text-zinc-100">
        {/* Header */}
        <div className="p-5 border-b border-[#1a2b4b] flex items-center justify-between bg-[#0c1424]">
          <h3 className="text-sm font-black uppercase tracking-wider text-white flex items-center gap-2">
            <span className="p-1 rounded-lg bg-emerald-500/10 text-emerald-400">
              <UserPlus className="w-4 h-4" />
            </span>
            {isEdit ? "Cập Nhật Hồ Sơ Nhân Viên" : "Tạo Mới Nhân Viên Lễ Tân"}
          </h3>
          <button
            onClick={onClose}
            disabled={isSubmitting}
            className="p-1 text-zinc-400 hover:text-white rounded-lg hover:bg-[#1a2b4b] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {formError && (
            <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-400 font-medium">
              {formError}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Staff Code */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-[11px] font-bold text-zinc-400 uppercase tracking-wider">
                  Mã Nhân Viên <span className="text-red-400">*</span>
                </label>
                {!isEdit && (
                  <button
                    type="button"
                    onClick={() =>
                      setFormData((p) => ({ ...p, staffCode: generateRandomStaffCode() }))
                    }
                    className="text-[10px] text-emerald-400 hover:text-emerald-300 font-semibold flex items-center gap-1"
                  >
                    <Sparkles className="w-3 h-3" /> Sinh mã
                  </button>
                )}
              </div>
              <input
                type="text"
                required
                value={formData.staffCode}
                onChange={(e) => setFormData({ ...formData, staffCode: e.target.value })}
                placeholder="VD: STF-2026-001"
                className="w-full px-3.5 py-2.5 bg-[#0c1424] border border-[#1a2b4b] rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500 font-mono"
              />
            </div>

            {/* Full Name */}
            <div>
              <label className="block text-[11px] font-bold text-zinc-400 uppercase tracking-wider mb-1.5">
                Họ và tên <span className="text-red-400">*</span>
              </label>
              <input
                type="text"
                required
                value={formData.fullName}
                onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                placeholder="VD: Nguyễn Văn An"
                className="w-full px-3.5 py-2.5 bg-[#0c1424] border border-[#1a2b4b] rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500"
              />
            </div>

            {/* Email */}
            <div>
              <label className="block text-[11px] font-bold text-zinc-400 uppercase tracking-wider mb-1.5">
                Địa chỉ Email <span className="text-red-400">*</span>
              </label>
              <input
                type="email"
                required
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="VD: an.nguyen@omnigym.vn"
                className="w-full px-3.5 py-2.5 bg-[#0c1424] border border-[#1a2b4b] rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500"
              />
            </div>

            {/* Phone */}
            <div>
              <label className="block text-[11px] font-bold text-zinc-400 uppercase tracking-wider mb-1.5">
                Số điện thoại
              </label>
              <input
                type="text"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                placeholder="0901234567"
                className="w-full px-3.5 py-2.5 bg-[#0c1424] border border-[#1a2b4b] rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500 font-mono"
              />
            </div>

            {/* Password Field / Notification */}
            <div className="sm:col-span-2">
              {isEdit ? (
                <>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-[11px] font-bold text-zinc-400 uppercase tracking-wider">
                      Mật khẩu mới (Bỏ trống nếu giữ nguyên)
                    </label>
                    <button
                      type="button"
                      onClick={generateRandomPassword}
                      className="text-[10px] text-sky-400 hover:text-sky-300 font-semibold flex items-center gap-1"
                    >
                      <Sparkles className="w-3 h-3" /> Mật khẩu ngẫu nhiên
                    </button>
                  </div>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      minLength={8}
                      value={formData.password}
                      onChange={(e) =>
                        setFormData({ ...formData, password: e.target.value })
                      }
                      placeholder="Nhập mật khẩu mới nếu muốn đặt lại..."
                      className="w-full pl-3.5 pr-10 py-2.5 bg-[#0c1424] border border-[#1a2b4b] rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500 font-mono"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white"
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                  <span className="text-[10px] text-zinc-500 mt-1 block">
                    Mật khẩu được mã hóa an toàn bằng thuật toán bcrypt trước khi lưu trữ.
                  </span>
                </>
              ) : (
                <div className="flex items-start gap-3 p-3.5 bg-emerald-500/10 border border-emerald-500/20 rounded-xl">
                  <div className="p-1.5 rounded-lg bg-emerald-500/20 text-emerald-400 shrink-0 mt-0.5">
                    <Mail className="w-4 h-4" />
                  </div>
                  <div className="space-y-1 text-xs">
                    <p className="font-semibold text-emerald-300">
                      Cấp phát mật khẩu tự động qua Email
                    </p>
                    <p className="text-zinc-300 text-[11px] leading-relaxed">
                      Mật khẩu khởi tạo sẽ được hệ thống sinh ngẫu nhiên an toàn và gửi trực tiếp đến địa chỉ email của nhân viên ngay sau khi tạo tài khoản.
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Account Status */}
            <div className="sm:col-span-2">
              <label className="block text-[11px] font-bold text-zinc-400 uppercase tracking-wider mb-1.5">
                Trạng thái tài khoản ban đầu
              </label>
              <select
                value={formData.status}
                onChange={(e) =>
                  setFormData({ ...formData, status: e.target.value as AccountStatus })
                }
                className="w-full px-3.5 py-2.5 bg-[#0c1424] border border-[#1a2b4b] rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500 cursor-pointer"
              >
                <option value="ACTIVE" className="bg-[#121c32]">
                  ACTIVE - Đang hoạt động
                </option>
                <option value="LOCKED" className="bg-[#121c32]">
                  LOCKED - Đã khoá
                </option>
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-[#1a2b4b]">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2 text-xs font-bold text-zinc-400 hover:text-white bg-[#0c1424] border border-[#1a2b4b] rounded-xl hover:bg-[#1a2b4b] transition-colors"
            >
              Huỷ
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2 text-xs font-black rounded-xl bg-emerald-500 hover:bg-emerald-600 disabled:opacity-50 disabled:cursor-not-allowed text-zinc-950 shadow-md shadow-emerald-500/20 transition-all flex items-center gap-2"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Đang xử lý...</span>
                </>
              ) : isEdit ? (
                "Lưu thay đổi"
              ) : (
                "Tạo nhân viên mới"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
