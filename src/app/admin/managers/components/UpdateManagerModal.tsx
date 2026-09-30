"use client";

import React, { useState, useEffect } from "react";
import { X, Mail, Loader2, KeyRound } from "lucide-react";
import { Manager, AccountStatus, Gender } from "../types";
import ProvinceSelect from "@/components/ProvinceSelect";
import { normalizeProvince } from "@/constants/provinces";

interface UpdateManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (updatedManager: Manager) => void;
  managerToEdit: Manager | null;
  getAccessToken: () => string | null;
  showToast: {
    success: (title: string, message?: string) => void;
    error: (title: string, message?: string) => void;
  };
}

export default function UpdateManagerModal({
  isOpen,
  onClose,
  onSuccess,
  managerToEdit,
  getAccessToken,
  showToast,
}: UpdateManagerModalProps) {
  const [formData, setFormData] = useState({
    fullName: "",
    managerCode: "",
    email: "",
    phone: "",
    gender: "MALE" as Gender,
    dob: "",
    hometown: "",
    status: "ACTIVE" as AccountStatus,
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isResettingPassword, setIsResettingPassword] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (managerToEdit && isOpen) {
      // 1. Format date sang chuỗi YYYY-MM-DD để gán vào input type="date"
      let formattedDob = "";
      if (managerToEdit.dob) {
        try {
          const rawDob = String(managerToEdit.dob).trim();
          if (rawDob.includes("T")) {
            formattedDob = rawDob.split("T")[0];
          } else if (/^\d{4}-\d{2}-\d{2}$/.test(rawDob)) {
            formattedDob = rawDob;
          } else {
            const d = new Date(rawDob);
            if (!isNaN(d.getTime())) {
              const year = d.getFullYear();
              const month = String(d.getMonth() + 1).padStart(2, "0");
              const day = String(d.getDate()).padStart(2, "0");
              formattedDob = `${year}-${month}-${day}`;
            }
          }
        } catch {
          formattedDob = "";
        }
      }

      setFormData({
        fullName: managerToEdit.fullName || "",
        managerCode: managerToEdit.managerCode || "",
        email: managerToEdit.email || "",
        phone: managerToEdit.phone || "",
        gender: (managerToEdit.gender as Gender) || "MALE",
        dob: formattedDob,
        hometown: normalizeProvince(managerToEdit.hometown),
        status: (managerToEdit.status as AccountStatus) || "ACTIVE",
      });
      setFormError(null);
      setIsSubmitting(false);
      setIsResettingPassword(false);

      // 2. Fetch chi tiết mới nhất từ Server để đảm bảo không bị thiếu Ngày sinh & Quê quán
      const fetchFreshDetail = async () => {
        try {
          const token = getAccessToken();
          const res = await fetch(`/api/managers/${managerToEdit.mgr_id}`, {
            headers: {
              ...(token ? { Authorization: `Bearer ${token}` } : {}),
            },
          });
          if (res.ok) {
            const json = await res.json();
            if (json?.data) {
              const fresh = json.data;
              let fDob = "";
              if (fresh.dob) {
                const s = String(fresh.dob).trim();
                fDob = s.includes("T") ? s.split("T")[0] : s;
              }
              setFormData((prev) => ({
                ...prev,
                fullName: fresh.fullName || prev.fullName,
                managerCode: fresh.managerCode || prev.managerCode,
                email: fresh.email || prev.email,
                phone: fresh.phone || prev.phone,
                gender: (fresh.gender as Gender) || prev.gender,
                dob: fDob || prev.dob,
                hometown: normalizeProvince(fresh.hometown) || prev.hometown,
                status: (fresh.status as AccountStatus) || prev.status,
              }));
            }
          }
        } catch {
          // Bỏ qua lỗi mạng
        }
      };

      fetchFreshDetail();
    }
  }, [managerToEdit, isOpen, getAccessToken]);

  if (!isOpen || !managerToEdit) return null;

  // Xử lý Cấp lại mật khẩu ngẫu nhiên qua Email
  const handleResetPassword = async () => {
    try {
      setIsResettingPassword(true);
      const token = getAccessToken();
      const res = await fetch(`/api/managers/${managerToEdit.mgr_id}/reset-password`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });

      const result = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(result.message || "Không thể cấp lại mật khẩu.");
      }

      showToast.success(
        "Cấp lại mật khẩu thành công",
        `Mật khẩu mới đã được gửi trực tiếp đến email ${managerToEdit.email}.`
      );
    } catch (err: any) {
      showToast.error("Lỗi cấp lại mật khẩu", err.message);
    } finally {
      setIsResettingPassword(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    // Client-side validations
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

    if (!formData.managerCode.trim()) {
      setFormError("Vui lòng nhập mã quản lý.");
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
    if (formData.phone.trim()) {
      const phoneRegex = /^(0|\+84)[3|5|7|8|9][0-9]{8}$/;
      if (!phoneRegex.test(formData.phone.trim())) {
        setFormError(
          "Số điện thoại không đúng định dạng số di động Việt Nam (10 số, bắt đầu bằng 03, 05, 07, 08, 09)."
        );
        return;
      }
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
        managerCode: formData.managerCode.trim(),
        email: formData.email.trim().toLowerCase(),
        phone: formData.phone.trim() || undefined,
        gender: formData.gender,
        dob: formData.dob,
        hometown: formData.hometown.trim(),
        status: formData.status,
      };

      const res = await fetch(`/api/managers/${managerToEdit.mgr_id}`, {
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
            : result.message || "Cập nhật hồ sơ quản lý thất bại.";
        throw new Error(errMsg);
      }

      const updatedData: Manager = {
        mgr_id: result.data.mgr_id,
        managerCode: result.data.managerCode,
        fullName: result.data.fullName,
        email: result.data.email,
        phone: result.data.phone || "",
        gender: result.data.gender,
        dob: result.data.dob,
        hometown: result.data.hometown,
        avatarUrl: result.data.avatarUrl,
        scope: result.data.scope,
        status: result.data.status,
        createdAt: result.data.createdAt,
      };

      showToast.success(
        "Cập nhật thành công",
        `Hồ sơ của quản lý ${updatedData.fullName} đã được cập nhật.`
      );
      onSuccess(updatedData);
      onClose();
    } catch (err: any) {
      setFormError(err.message || "Đã xảy ra lỗi khi cập nhật thông tin.");
      showToast.error("Thao tác thất bại", err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in overflow-y-auto">
      <div
        className="bg-[#0b1329] border border-[#1e293b] rounded-2xl w-full max-w-xl flex flex-col shadow-2xl overflow-hidden my-auto text-left text-zinc-100"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Modal */}
        <div className="p-5 md:p-6 border-b border-[#1e293b] flex items-start justify-between bg-[#0b1329]">
          <div className="space-y-1">
            <h3 className="text-lg md:text-xl font-bold text-white tracking-tight">
              Cập nhật quản lý
            </h3>
            <p className="text-sm font-medium text-emerald-400">
              {managerToEdit.fullName || "—"}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="p-1.5 text-zinc-400 hover:text-white rounded-lg hover:bg-[#121c32] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 md:p-6 space-y-6">
          {formError && (
            <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-400 font-medium">
              {formError}
            </div>
          )}

          {/* Nhóm 1: Thông tin quản lý */}
          <div className="space-y-3.5">
            <h4 className="text-xs font-semibold text-zinc-400">
              Thông tin quản lý
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {/* Họ và tên */}
              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                  Họ và tên <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formData.fullName}
                  onChange={(e) =>
                    setFormData({ ...formData, fullName: e.target.value })
                  }
                  placeholder="Nhập họ và tên..."
                  className="w-full px-3.5 py-2.5 bg-[#0f172a] border border-[#1e293b] rounded-lg text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500 transition-colors"
                />
              </div>

              {/* Mã quản lý */}
              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                  Mã quản lý <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formData.managerCode}
                  onChange={(e) =>
                    setFormData({ ...formData, managerCode: e.target.value })
                  }
                  placeholder="VD: MGR-2026-001"
                  className="w-full px-3.5 py-2.5 bg-[#0f172a] border border-[#1e293b] rounded-lg text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500 font-mono transition-colors"
                />
              </div>

              {/* Email */}
              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                  Email <span className="text-red-400">*</span>
                </label>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({ ...formData, email: e.target.value })
                  }
                  placeholder="manager@omnigym.com"
                  className="w-full px-3.5 py-2.5 bg-[#0f172a] border border-[#1e293b] rounded-lg text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500 transition-colors"
                />
              </div>

              {/* Số điện thoại */}
              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                  Số điện thoại
                </label>
                <input
                  type="text"
                  value={formData.phone}
                  onChange={(e) =>
                    setFormData({ ...formData, phone: e.target.value })
                  }
                  placeholder="0901 234 567"
                  className="w-full px-3.5 py-2.5 bg-[#0f172a] border border-[#1e293b] rounded-lg text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500 font-mono transition-colors"
                />
              </div>

              {/* Giới tính */}
              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                  Giới tính <span className="text-red-400">*</span>
                </label>
                <select
                  value={formData.gender}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      gender: e.target.value as Gender,
                    })
                  }
                  className="w-full px-3.5 py-2.5 bg-[#0f172a] border border-[#1e293b] rounded-lg text-sm text-white focus:outline-none focus:border-emerald-500 cursor-pointer transition-colors"
                >
                  <option value="MALE" className="bg-[#0b1329] text-white">
                    Nam
                  </option>
                  <option value="FEMALE" className="bg-[#0b1329] text-white">
                    Nữ
                  </option>
                </select>
              </div>

              {/* Ngày sinh */}
              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                  Ngày sinh <span className="text-red-400">*</span>
                </label>
                <input
                  type="date"
                  required
                  value={formData.dob}
                  onChange={(e) =>
                    setFormData({ ...formData, dob: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 bg-[#0f172a] border border-[#1e293b] rounded-lg text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500 transition-colors scheme-dark"
                />
              </div>

              {/* Quê quán (34 tỉnh thành) */}
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                  Quê quán <span className="text-red-400">*</span>
                </label>
                <ProvinceSelect
                  value={formData.hometown}
                  onChange={(val) =>
                    setFormData({ ...formData, hometown: val })
                  }
                />
              </div>
            </div>
          </div>

          {/* Nhóm 2: Quyền truy cập & Tài khoản */}
          <div className="space-y-3.5 pt-2">
            <h4 className="text-xs font-semibold text-zinc-400">
              Quyền truy cập & Tài khoản
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {/* Trạng thái tài khoản */}
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                  Trạng thái tài khoản
                </label>
                <select
                  value={formData.status}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      status: e.target.value as AccountStatus,
                    })
                  }
                  className="w-full px-3.5 py-2.5 bg-[#0f172a] border border-[#1e293b] rounded-lg text-sm text-white focus:outline-none focus:border-emerald-500 cursor-pointer transition-colors"
                >
                  <option value="ACTIVE" className="bg-[#0f172a]">
                    Đang làm việc
                  </option>
                  <option value="LOCKED" className="bg-[#0f172a]">
                    Đã nghỉ
                  </option>
                </select>
              </div>

              {/* Quản lý mật khẩu đăng nhập */}
              <div className="sm:col-span-2">
                <div className="p-4 bg-[#0f172a] border border-[#1e293b] rounded-xl space-y-3">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                    <div className="flex items-start gap-2.5">
                      <div className="p-1.5 rounded-lg bg-sky-500/10 text-sky-400 shrink-0 mt-0.5">
                        <KeyRound className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-white">
                          Quản lý mật khẩu đăng nhập
                        </p>
                        <p className="text-[11px] text-zinc-400 leading-relaxed mt-0.5">
                          Để đảm bảo bảo mật và tránh lộ thông tin, mật khẩu không hiển thị trên màn hình. Bạn có thể cấp lại mật khẩu ngẫu nhiên mới và gửi trực tiếp tới email của quản lý.
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={handleResetPassword}
                      disabled={isResettingPassword || isSubmitting}
                      className="shrink-0 px-3 py-1.5 text-xs font-semibold rounded-lg bg-sky-500/15 hover:bg-sky-500/25 border border-sky-500/30 text-sky-400 hover:text-sky-300 disabled:opacity-50 transition-colors flex items-center gap-1.5 cursor-pointer self-end sm:self-auto"
                    >
                      {isResettingPassword ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          <span>Đang gửi...</span>
                        </>
                      ) : (
                        <>
                          <Mail className="w-3.5 h-3.5" />
                          <span>Cấp lại mật khẩu qua Email</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Footer Form Buttons */}
          <div className="flex justify-end gap-3 pt-4 border-t border-[#1e293b]">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2 text-xs font-semibold text-zinc-400 hover:text-white bg-[#0f172a] border border-[#1e293b] rounded-lg hover:bg-[#1e293b] transition-colors cursor-pointer"
            >
              Huỷ
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2 text-xs font-bold rounded-lg bg-emerald-500 hover:bg-emerald-600 disabled:opacity-50 disabled:cursor-not-allowed text-zinc-950 shadow-sm transition-all flex items-center gap-2 cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Đang xử lý...</span>
                </>
              ) : (
                "Lưu thay đổi"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
