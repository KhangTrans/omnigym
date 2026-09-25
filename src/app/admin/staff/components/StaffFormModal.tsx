"use client";

import React, { useState, useEffect } from "react";
import { X, UserPlus, Save, Mail, Phone, Hash, Shield } from "lucide-react";
import { Staff, AccountStatus } from "../types";

interface StaffFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (staffData: Staff, isEdit: boolean) => void;
  staffToEdit?: Staff | null;
}

export default function StaffFormModal({
  isOpen,
  onClose,
  onSuccess,
  staffToEdit,
}: StaffFormModalProps) {
  const [formData, setFormData] = useState<Partial<Staff>>({
    fullName: "",
    staffCode: "",
    email: "",
    phone: "",
    status: "ACTIVE",
  });

  useEffect(() => {
    if (staffToEdit) {
      setFormData(staffToEdit);
    } else {
      const randomSuffix = Math.floor(100 + Math.random() * 900);
      setFormData({
        fullName: "",
        staffCode: `STF-2026-${randomSuffix}`,
        email: "",
        phone: "",
        status: "ACTIVE",
      });
    }
  }, [staffToEdit, isOpen]);

  if (!isOpen) return null;

  const isEdit = !!staffToEdit;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.fullName || !formData.email || !formData.staffCode) return;

    const payload: Staff = {
      staff_id: staffToEdit ? staffToEdit.staff_id : `550e8400-e29b-41d4-a716-${Date.now().toString(16).padStart(12, "0")}`,
      fullName: formData.fullName || "",
      staffCode: formData.staffCode || "",
      email: formData.email || "",
      phone: formData.phone || "",
      status: (formData.status as AccountStatus) || "ACTIVE",
      createdAt: staffToEdit ? staffToEdit.createdAt : new Date().toISOString(),
      avatarUrl: staffToEdit?.avatarUrl ?? null,
      checkInCount: staffToEdit?.checkInCount ?? 0,
    };

    onSuccess(payload, isEdit);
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
            {isEdit ? "Cập Nhật Hồ Sơ Nhân Viên" : "Tạo Mới Nhân Viên (Staff & Account)"}
          </h3>
          <button
            onClick={onClose}
            className="p-1 text-zinc-400 hover:text-white rounded-lg hover:bg-[#1a2b4b]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-bold text-zinc-400 uppercase tracking-wider mb-1.5">
                Mã Nhân Viên (staffCode) <span className="text-red-400">*</span>
              </label>
              <input
                type="text"
                required
                value={formData.staffCode || ""}
                onChange={(e) => setFormData({ ...formData, staffCode: e.target.value })}
                placeholder="VD: STF-2026-001"
                className="w-full px-3.5 py-2.5 bg-[#0c1424] border border-[#1a2b4b] rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500 font-mono"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-zinc-400 uppercase tracking-wider mb-1.5">
                Họ và tên (fullName) <span className="text-red-400">*</span>
              </label>
              <input
                type="text"
                required
                value={formData.fullName || ""}
                onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                placeholder="VD: Lâm Quốc Việt"
                className="w-full px-3.5 py-2.5 bg-[#0c1424] border border-[#1a2b4b] rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-zinc-400 uppercase tracking-wider mb-1.5">
                Email (Account.email) <span className="text-red-400">*</span>
              </label>
              <input
                type="email"
                required
                value={formData.email || ""}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="viet.lam@gymcore.vn"
                className="w-full px-3.5 py-2.5 bg-[#0c1424] border border-[#1a2b4b] rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-zinc-400 uppercase tracking-wider mb-1.5">
                Số điện thoại (Account.phone)
              </label>
              <input
                type="text"
                value={formData.phone || ""}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                placeholder="0901234567"
                className="w-full px-3.5 py-2.5 bg-[#0c1424] border border-[#1a2b4b] rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500 font-mono"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-[11px] font-bold text-zinc-400 uppercase tracking-wider mb-1.5">
                Trạng thái tài khoản (Account.status)
              </label>
              <select
                value={formData.status || "ACTIVE"}
                onChange={(e) =>
                  setFormData({ ...formData, status: e.target.value as AccountStatus })
                }
                className="w-full px-3.5 py-2.5 bg-[#0c1424] border border-[#1a2b4b] rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500"
              >
                <option value="ACTIVE" className="bg-[#121c32]">ACTIVE - Đang hoạt động</option>
                <option value="LOCKED" className="bg-[#121c32]">LOCKED - Đã khoá</option>
              </select>
            </div>
          </div>

          {!isEdit && (
            <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-[11px] text-emerald-400">
              💡 Nhân viên mới tạo sẽ có thể sử dụng Email và Mật khẩu khởi tạo để đăng nhập vào hệ thống quầy.
            </div>
          )}

          <div className="flex justify-end gap-3 pt-4 border-t border-[#1a2b4b]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-bold text-zinc-400 hover:text-white bg-[#0c1424] border border-[#1a2b4b] rounded-xl hover:bg-[#1a2b4b] transition-colors"
            >
              Huỷ
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-xs font-black rounded-xl bg-emerald-500 hover:bg-emerald-600 text-zinc-950 shadow-md shadow-emerald-500/20 transition-all"
            >
              {isEdit ? "Lưu thay đổi" : "Tạo nhân viên"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
