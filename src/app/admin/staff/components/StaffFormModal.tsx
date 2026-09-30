"use client";

import React, { useState, useEffect } from "react";
import {
  X,
  Mail,
  Sparkles,
  Loader2,
  KeyRound,
  CheckCircle2,
} from "lucide-react";
import { Staff, AccountStatus, Gender } from "../types";
import ProvinceSelect from "@/components/ProvinceSelect";
import { normalizeProvince } from "@/constants/provinces";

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
    gender: "MALE" as Gender,
    dob: "",
    hometown: "",
    status: "ACTIVE" as AccountStatus,
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isResettingPassword, setIsResettingPassword] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Sinh mã nhân viên ngẫu nhiên tiện lợi
  const generateRandomStaffCode = () => {
    const currentYear = new Date().getFullYear();
    const rand = Math.floor(100 + Math.random() * 900);
    return `STF-${currentYear}-${rand}`;
  };

  useEffect(() => {
    if (staffToEdit) {
      let formattedDob = "";
      if (staffToEdit.dob) {
        const s = String(staffToEdit.dob).trim();
        formattedDob = s.includes("T") ? s.split("T")[0] : s;
      }

      setFormData({
        fullName: staffToEdit.fullName || "",
        staffCode: staffToEdit.staffCode || "",
        email: staffToEdit.email || "",
        phone: staffToEdit.phone || "",
        gender: staffToEdit.gender || "MALE",
        dob: formattedDob,
        hometown: normalizeProvince(staffToEdit.hometown),
        status: staffToEdit.status || "ACTIVE",
      });
      setFormError(null);
      setIsSubmitting(false);
      setIsResettingPassword(false);

      // Fetch thông tin chi tiết mới nhất từ Server để đảm bảo đầy đủ ngày sinh, quê quán
      const fetchFreshDetail = async () => {
        try {
          const token = getAccessToken();
          const res = await fetch(`/api/staff/${staffToEdit.staff_id}`, {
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
                staffCode: fresh.staffCode || prev.staffCode,
                email: fresh.email || prev.email,
                phone: fresh.phone || prev.phone,
                gender: fresh.gender || prev.gender,
                dob: fDob || prev.dob,
                hometown: normalizeProvince(fresh.hometown) || prev.hometown,
                status: fresh.status || prev.status,
              }));
            }
          }
        } catch {
          // Bỏ qua lỗi kết nối
        }
      };

      fetchFreshDetail();
    } else {
      setFormData({
        fullName: "",
        staffCode: generateRandomStaffCode(),
        email: "",
        phone: "",
        gender: "MALE",
        dob: "",
        hometown: "",
        status: "ACTIVE",
      });
      setFormError(null);
      setIsSubmitting(false);
      setIsResettingPassword(false);
    }
  }, [staffToEdit, isOpen, getAccessToken]);

  if (!isOpen) return null;

  // Xử lý Cấp lại mật khẩu ngẫu nhiên qua Email
  const handleResetPassword = async () => {
    if (!staffToEdit) return;
    try {
      setIsResettingPassword(true);
      const token = getAccessToken();
      const res = await fetch(`/api/staff/${staffToEdit.staff_id}/reset-password`, {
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
        `Mật khẩu mới đã được gửi trực tiếp đến email ${staffToEdit.email}.`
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

    if (!formData.phone.trim()) {
      setFormError("Vui lòng nhập số điện thoại liên lạc.");
      return;
    }
    const vnPhoneRegex = /^(0|\+84)[35789][0-9]{8}$/;
    if (!vnPhoneRegex.test(formData.phone.trim())) {
      setFormError(
        "Số điện thoại không đúng định dạng di động Việt Nam (Ví dụ: 0901234567 hoặc +84901234567)."
      );
      return;
    }

    if (!formData.gender) {
      setFormError("Vui lòng chọn giới tính.");
      return;
    }

    // Validation ngày tháng năm sinh: bắt buộc, từ đủ 18 tuổi trở lên và dưới 65 tuổi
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
      setFormError(`Năm sinh của nhân viên phải từ năm ${minBirthYear} đến năm ${maxBirthYear} (từ 18 đến dưới 65 tuổi).`);
      return;
    }

    if (!formData.hometown || !formData.hometown.trim()) {
      setFormError("Vui lòng chọn quê quán.");
      return;
    }

    if (formData.staffCode.trim()) {
      const staffCodeRegex = /^[A-Za-z0-9_-]+$/;
      if (!staffCodeRegex.test(formData.staffCode.trim())) {
        setFormError("Mã nhân viên chỉ được chứa chữ cái, số, dấu '-' hoặc '_'.");
        return;
      }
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
          gender: formData.gender,
          dob: formData.dob || undefined,
          hometown: formData.hometown.trim() || undefined,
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
          gender: result.data.gender,
          dob: result.data.dob,
          hometown: result.data.hometown,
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
          phone: formData.phone.trim(),
          staffCode: formData.staffCode.trim(),
          gender: formData.gender,
          dob: formData.dob,
          hometown: formData.hometown.trim(),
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
          gender: result.data.gender,
          dob: result.data.dob,
          hometown: result.data.hometown,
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
      <div className="bg-[#0b1329] border border-[#1e293b] rounded-2xl w-full max-w-xl flex flex-col shadow-2xl overflow-hidden my-auto text-left text-zinc-100">
        {/* Header Modal */}
        <div className="p-5 md:p-6 border-b border-[#1e293b] flex items-start justify-between bg-[#0b1329]">
          <div className="space-y-1">
            <h3 className="text-lg md:text-xl font-bold text-white tracking-tight">
              {isEdit ? "Cập nhật nhân viên" : "Tạo nhân viên"}
            </h3>
            <p className="text-sm font-medium text-emerald-400">
              {isEdit ? (staffToEdit?.fullName || "—") : "Thêm mới nhân sự vào hệ thống OmniGym"}
            </p>
          </div>
          <button
            onClick={onClose}
            disabled={isSubmitting}
            className="p-1.5 text-zinc-400 hover:text-white rounded-lg hover:bg-[#121c32] transition-colors"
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

          {/* Nhóm 1: Thông tin nhân viên */}
          <div className="space-y-3.5">
            <h4 className="text-xs font-semibold text-zinc-400">
              Thông tin nhân viên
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
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  placeholder="Lâm Quốc Việt"
                  className="w-full px-3.5 py-2.5 bg-[#0f172a] border border-[#1e293b] rounded-lg text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500 transition-colors"
                />
              </div>

              {/* Mã nhân viên */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-medium text-zinc-300">
                    Mã nhân viên <span className="text-red-400">*</span>
                  </label>
                  {!isEdit && (
                    <button
                      type="button"
                      onClick={() =>
                        setFormData((p) => ({ ...p, staffCode: generateRandomStaffCode() }))
                      }
                      className="text-[11px] text-emerald-400 hover:text-emerald-300 font-medium flex items-center gap-1"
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
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="viet.lam@gymcore.vn"
                  className="w-full px-3.5 py-2.5 bg-[#0f172a] border border-[#1e293b] rounded-lg text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500 transition-colors"
                />
              </div>

              {/* Số điện thoại */}
              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                  Số điện thoại <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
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
                  required
                  value={formData.gender}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      gender: e.target.value as Gender,
                    })
                  }
                  className="w-full px-3.5 py-2.5 bg-[#0f172a] border border-[#1e293b] rounded-lg text-sm text-white focus:outline-none focus:border-emerald-500 transition-colors cursor-pointer"
                >
                  <option value="MALE" className="bg-[#0b1329] text-white">Nam</option>
                  <option value="FEMALE" className="bg-[#0b1329] text-white">Nữ</option>
                </select>
              </div>

              {/* Ngày sinh */}
              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                  Ngày sinh (18 - 65 tuổi) <span className="text-red-400">*</span>
                </label>
                <input
                  type="date"
                  required
                  value={formData.dob}
                  onChange={(e) =>
                    setFormData({ ...formData, dob: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 bg-[#0f172a] border border-[#1e293b] rounded-lg text-sm text-white focus:outline-none focus:border-emerald-500 transition-colors scheme-dark"
                />
              </div>

              {/* Quê quán */}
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
                    setFormData({ ...formData, status: e.target.value as AccountStatus })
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

              {/* Mật khẩu hoặc Thông báo email */}
              <div className="sm:col-span-2">
                {isEdit ? (
                  <div className="p-4 bg-[#0f172a] border border-[#1e293b] rounded-xl">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="flex items-start gap-3">
                        <div className="p-2 rounded-lg bg-sky-500/10 text-sky-400 shrink-0 mt-0.5">
                          <KeyRound className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-white">
                            Quản lý mật khẩu đăng nhập
                          </p>
                          <p className="text-[11px] text-zinc-400 leading-relaxed mt-0.5">
                            Để đảm bảo bảo mật và tránh lộ thông tin, mật khẩu không hiển thị trên màn hình. Bạn có thể cấp lại mật khẩu ngẫu nhiên mới và gửi trực tiếp tới email của nhân viên.
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={handleResetPassword}
                        disabled={isResettingPassword || isSubmitting}
                        className="shrink-0 px-3.5 py-2 text-xs font-semibold rounded-lg bg-sky-500/15 hover:bg-sky-500/25 border border-sky-500/30 text-sky-400 hover:text-sky-300 disabled:opacity-50 transition-colors flex items-center justify-center gap-1.5 cursor-pointer self-stretch sm:self-auto sm:my-auto"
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
                ) : (
                  <div className="flex items-start gap-3 p-3.5 bg-emerald-500/10 border border-emerald-500/20 rounded-xl">
                    <div className="p-1.5 rounded-lg bg-emerald-500/20 text-emerald-400 shrink-0 mt-0.5">
                      <Mail className="w-4 h-4" />
                    </div>
                    <div className="space-y-0.5 text-xs">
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
            </div>
          </div>

          {/* Footer Form Buttons */}
          <div className="flex justify-end gap-3 pt-4 border-t border-[#1e293b]">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2 text-xs font-semibold text-zinc-400 hover:text-white bg-[#0f172a] border border-[#1e293b] rounded-lg hover:bg-[#1e293b] transition-colors"
            >
              Huỷ
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2 text-xs font-bold rounded-lg bg-emerald-500 hover:bg-emerald-600 disabled:opacity-50 disabled:cursor-not-allowed text-zinc-950 shadow-sm transition-all flex items-center gap-2"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Đang xử lý...</span>
                </>
              ) : isEdit ? (
                "Lưu thay đổi"
              ) : (
                "Tạo nhân viên"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
