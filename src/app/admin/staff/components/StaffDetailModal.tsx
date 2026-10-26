"use client";

import React from "react";
import { X, Pencil } from "lucide-react";
import { Staff } from "../types";

interface StaffDetailModalProps {
  staff: Staff | null;
  isOpen: boolean;
  onClose: () => void;
  onEdit?: (staff: Staff) => void;
}

export default function StaffDetailModal({
  staff,
  isOpen,
  onClose,
  onEdit,
}: StaffDetailModalProps) {
  if (!isOpen || !staff) return null;

  const formatDate = (dateStr?: string | Date) => {
    if (!dateStr) return "Chưa cập nhật";
    try {
      const d = new Date(dateStr);
      return isNaN(d.getTime()) ? String(dateStr) : d.toLocaleDateString("vi-VN");
    } catch {
      return String(dateStr);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in overflow-y-auto">
      <div className="bg-[#111622] border border-white/[0.08] rounded-2xl w-full max-w-xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden my-auto text-left text-zinc-100">
        {/* Header Modal */}
        <div className="p-5 md:p-6 border-b border-white/[0.06] flex items-start justify-between bg-[#111622]">
          <div className="space-y-1">
            <h3 className="text-base md:text-lg font-semibold text-white tracking-tight">
              Chi tiết nhân viên
            </h3>
            <p className="text-xs font-medium text-emerald-400">
              {staff.fullName}
            </p>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-zinc-400 hover:text-white rounded-lg hover:bg-white/[0.05] transition-colors cursor-pointer"
            title="Đóng"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-5 md:p-6 space-y-6 overflow-y-auto flex-1 custom-scrollbar">
          {/* Nhóm 1: Thông tin nhân viên */}
          <div className="space-y-3.5">
            <h4 className="text-xs font-semibold text-zinc-400">
              Thông tin nhân viên
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {/* Họ và tên */}
              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                  Họ và tên
                </label>
                <div className="w-full px-3.5 py-2.5 bg-[#090d14] border border-white/[0.08] rounded-xl text-xs text-white font-medium">
                  {staff.fullName}
                </div>
              </div>

              {/* Mã nhân viên */}
              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                  Mã nhân viên
                </label>
                <div className="w-full px-3.5 py-2.5 bg-[#090d14] border border-white/[0.08] rounded-xl text-xs text-emerald-400 font-mono font-medium">
                  {staff.staffCode}
                </div>
              </div>

              {/* Email */}
              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                  Email
                </label>
                <div className="w-full px-3.5 py-2.5 bg-[#090d14] border border-white/[0.08] rounded-xl text-xs text-white">
                  {staff.email}
                </div>
              </div>

              {/* Số điện thoại */}
              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                  Số điện thoại
                </label>
                <div className="w-full px-3.5 py-2.5 bg-[#090d14] border border-white/[0.08] rounded-xl text-xs text-white font-mono">
                  {staff.phone || "—"}
                </div>
              </div>

              {/* Giới tính */}
              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                  Giới tính
                </label>
                <div className="w-full px-3.5 py-2.5 bg-[#090d14] border border-white/[0.08] rounded-xl text-xs text-white">
                  {staff.gender === "MALE"
                    ? "Nam"
                    : staff.gender === "FEMALE"
                    ? "Nữ"
                    : "Chưa cập nhật"}
                </div>
              </div>

              {/* Ngày sinh */}
              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                  Ngày sinh
                </label>
                <div className="w-full px-3.5 py-2.5 bg-[#090d14] border border-white/[0.08] rounded-xl text-xs text-white">
                  {staff.dob ? formatDate(staff.dob) : "Chưa cập nhật"}
                </div>
              </div>

              {/* Quê quán */}
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                  Quê quán
                </label>
                <div className="w-full px-3.5 py-2.5 bg-[#090d14] border border-white/[0.08] rounded-xl text-xs text-white">
                  {staff.hometown || "Chưa cập nhật"}
                </div>
              </div>
            </div>
          </div>

          {/* Nhóm 2: Quyền truy cập & Tài khoản */}
          <div className="space-y-3.5 pt-2">
            <h4 className="text-xs font-semibold text-zinc-400">
              Quyền truy cập & Tài khoản
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {/* Ngày bắt đầu / Ngày tạo */}
              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                  Ngày bắt đầu
                </label>
                <div className="w-full px-3.5 py-2.5 bg-[#090d14] border border-white/[0.08] rounded-xl text-xs text-white">
                  {formatDate(staff.createdAt)}
                </div>
              </div>

              {/* Trạng thái tài khoản */}
              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                  Trạng thái tài khoản
                </label>
                <div className="w-full px-3.5 py-2.5 bg-[#090d14] border border-white/[0.08] rounded-xl text-xs flex items-center">
                  <span
                    className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                      staff.status === "ACTIVE" ? "text-emerald-400" : "text-zinc-400"
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        staff.status === "ACTIVE" ? "bg-emerald-400" : "bg-zinc-400"
                      }`}
                    />
                    {staff.status === "ACTIVE" ? "Đang làm việc" : "Đã nghỉ"}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex justify-end gap-3 p-4 border-t border-white/[0.06] bg-[#111622]">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium text-zinc-300 hover:text-white bg-[#090d14] border border-white/[0.08] rounded-xl hover:bg-white/[0.05] transition-colors cursor-pointer"
          >
            Đóng
          </button>

          {onEdit && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onEdit(staff);
              }}
              className="px-4 py-2 text-xs font-semibold rounded-xl bg-zinc-100 hover:bg-white text-zinc-950 shadow-xs transition-all flex items-center gap-2 cursor-pointer"
            >
              <Pencil className="w-3.5 h-3.5" />
              Chỉnh sửa thông tin
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
