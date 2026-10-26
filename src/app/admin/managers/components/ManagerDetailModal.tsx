"use client";

import React from "react";
import { X, Pencil } from "lucide-react";
import { Manager, MANAGER_STATUS_CONFIG } from "../types";

interface ManagerDetailModalProps {
  manager: Manager | null;
  isOpen: boolean;
  onClose: () => void;
  onEdit?: (manager: Manager) => void;
}

export default function ManagerDetailModal({
  manager,
  isOpen,
  onClose,
  onEdit,
}: ManagerDetailModalProps) {
  if (!isOpen || !manager) return null;

  const formatDate = (dateStr?: string | Date | null) => {
    if (!dateStr) return "Chưa cập nhật";
    try {
      const raw = String(dateStr).trim();
      if (raw.includes("T")) {
        const parts = raw.split("T")[0].split("-");
        if (parts.length === 3) return `${parts[2]}/${parts[1]}/${parts[0]}`;
      } else if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
        const parts = raw.split("-");
        return `${parts[2]}/${parts[1]}/${parts[0]}`;
      }
      const d = new Date(raw);
      return isNaN(d.getTime()) ? String(dateStr) : d.toLocaleDateString("vi-VN");
    } catch {
      return String(dateStr);
    }
  };

  const statusConfig = MANAGER_STATUS_CONFIG[manager.status] || {
    label: manager.status,
    tone: "neutral",
  };

  const genderLabel =
    manager.gender === "MALE"
      ? "Nam"
      : manager.gender === "FEMALE"
      ? "Nữ"
      : "Chưa cập nhật";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in overflow-y-auto">
      <div
        className="bg-[#111622] border border-white/[0.08] rounded-2xl w-full max-w-xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden my-auto text-left text-zinc-100"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Modal */}
        <div className="p-5 md:p-6 border-b border-white/[0.06] flex items-start justify-between bg-[#111622]">
          <div className="space-y-1">
            <h3 className="text-base md:text-lg font-semibold text-white tracking-tight">
              Chi tiết quản lý
            </h3>
            <p className="text-xs font-medium text-emerald-400">
              {manager.fullName}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-zinc-400 hover:text-white rounded-lg hover:bg-white/[0.05] transition-colors cursor-pointer"
            title="Đóng"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-5 md:p-6 space-y-6 overflow-y-auto flex-1 custom-scrollbar">
          {/* Nhóm 1: Thông tin quản lý */}
          <div className="space-y-3.5">
            <h4 className="text-xs font-semibold text-zinc-400">
              Thông tin quản lý
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {/* Họ và tên */}
              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                  Họ và tên
                </label>
                <div className="w-full px-3.5 py-2.5 bg-[#090d14] border border-white/[0.08] rounded-xl text-xs text-white font-medium">
                  {manager.fullName}
                </div>
              </div>

              {/* Mã quản lý */}
              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                  Mã quản lý
                </label>
                <div className="w-full px-3.5 py-2.5 bg-[#090d14] border border-white/[0.08] rounded-xl text-xs text-emerald-400 font-mono font-medium">
                  {manager.managerCode}
                </div>
              </div>

              {/* Email */}
              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                  Email
                </label>
                <div className="w-full px-3.5 py-2.5 bg-[#090d14] border border-white/[0.08] rounded-xl text-xs text-white">
                  {manager.email}
                </div>
              </div>

              {/* Số điện thoại */}
              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                  Số điện thoại
                </label>
                <div className="w-full px-3.5 py-2.5 bg-[#090d14] border border-white/[0.08] rounded-xl text-xs text-white font-mono">
                  {manager.phone || "—"}
                </div>
              </div>

              {/* Giới tính */}
              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                  Giới tính
                </label>
                <div className="w-full px-3.5 py-2.5 bg-[#090d14] border border-white/[0.08] rounded-xl text-xs text-white">
                  {genderLabel}
                </div>
              </div>

              {/* Ngày sinh */}
              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                  Ngày sinh
                </label>
                <div className="w-full px-3.5 py-2.5 bg-[#090d14] border border-white/[0.08] rounded-xl text-xs text-white">
                  {formatDate(manager.dob)}
                </div>
              </div>

              {/* Quê quán */}
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                  Quê quán
                </label>
                <div className="w-full px-3.5 py-2.5 bg-[#090d14] border border-white/[0.08] rounded-xl text-xs text-white">
                  {manager.hometown || "Chưa cập nhật"}
                </div>
              </div>
            </div>
          </div>

          {/* Nhóm 2: Quyền truy cập & Vận hành */}
          <div className="space-y-3.5 pt-2">
            <h4 className="text-xs font-semibold text-zinc-400">
              Quyền truy cập & Vận hành
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {/* Phạm vi phụ trách */}
              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                  Phạm vi phụ trách
                </label>
                <div className="w-full px-3.5 py-2.5 bg-[#090d14] border border-white/[0.08] rounded-xl text-xs text-white">
                  {manager.scope || "Vận hành chung, nhân sự và tài chính"}
                </div>
              </div>

              {/* Ngày tạo */}
              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                  Ngày tạo
                </label>
                <div className="w-full px-3.5 py-2.5 bg-[#090d14] border border-white/[0.08] rounded-xl text-xs text-white">
                  {formatDate(manager.createdAt)}
                </div>
              </div>

              {/* Trạng thái tài khoản */}
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                  Trạng thái tài khoản
                </label>
                <div className="w-full px-3.5 py-2.5 bg-[#090d14] border border-white/[0.08] rounded-xl text-xs flex items-center">
                  <span
                    className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                      statusConfig.tone === "success"
                        ? "text-emerald-400"
                        : statusConfig.tone === "warning"
                        ? "text-amber-400"
                        : "text-zinc-400"
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        statusConfig.tone === "success"
                          ? "bg-emerald-400"
                          : statusConfig.tone === "warning"
                          ? "bg-amber-400"
                          : "bg-zinc-400"
                      }`}
                    />
                    {statusConfig.label}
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
                onEdit(manager);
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
