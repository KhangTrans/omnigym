"use client";

import React from "react";
import {
  X,
  User,
  Mail,
  Phone,
  Calendar,
  Pencil,
} from "lucide-react";
import { Staff, ACCOUNT_STATUS_CONFIG } from "../types";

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

  const statusMeta = ACCOUNT_STATUS_CONFIG[staff.status];

  const formatDate = (dateStr?: string | Date) => {
    if (!dateStr) return "Chưa cập nhật";
    try {
      const d = new Date(dateStr);
      return isNaN(d.getTime()) ? String(dateStr) : d.toLocaleDateString("vi-VN");
    } catch {
      return String(dateStr);
    }
  };

  const initials =
    staff.fullName
      .split(" ")
      .filter(Boolean)
      .slice(-2)
      .map((w) => w[0])
      .join("")
      .toUpperCase() || "NV";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in overflow-y-auto">
      <div className="bg-[#121c32] border border-[#1a2b4b] rounded-2xl w-full max-w-xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden my-auto text-left text-zinc-100 animate-scale-up">
        {/* Header Modal */}
        <div className="p-5 md:p-6 border-b border-[#1a2b4b] flex items-center justify-between bg-[#0c1424]">
          <div className="flex items-center gap-4 min-w-0">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 font-black text-sm shrink-0 shadow-inner">
              {initials}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2.5 flex-wrap">
                <h3 className="text-base md:text-lg font-black text-white truncate">
                  {staff.fullName}
                </h3>
                <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
                  {staff.staffCode}
                </span>
                <span
                  className={`inline-flex items-center justify-center gap-1.5 w-32 py-1 rounded-full text-[11px] font-bold border ${statusMeta.badge}`}
                >
                  <span className={`w-1.5 h-1.5 rounded-full ${statusMeta.dot}`} />
                  {statusMeta.label}
                </span>
              </div>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-zinc-400 hover:text-white hover:bg-[#1a2b4b] transition-colors shrink-0 ml-3"
            title="Đóng"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body: Thông tin Hồ sơ nhân viên */}
        <div className="p-5 md:p-6 space-y-4 overflow-y-auto flex-1 custom-scrollbar">
          <div className="p-4 rounded-xl border border-[#1a2b4b] bg-[#0c1424]/70">
            <h4 className="text-xs font-bold text-zinc-300 uppercase tracking-wider flex items-center gap-2 mb-3.5">
              <User className="w-4 h-4 text-emerald-400" />
              Hồ Sơ Nhân Sự
            </h4>

            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              {/* Họ và tên */}
              <div className="rounded-lg border border-[#1a2b4b] bg-[#121c32]/50 p-3">
                <dt className="text-[11px] text-zinc-400">Họ và tên</dt>
                <dd className="mt-1 font-bold text-white text-sm">
                  {staff.fullName}
                </dd>
              </div>

              {/* Mã nhân viên */}
              <div className="rounded-lg border border-[#1a2b4b] bg-[#121c32]/50 p-3">
                <dt className="text-[11px] text-zinc-400">Mã nhân viên</dt>
                <dd className="mt-1 font-mono font-bold text-emerald-400">
                  {staff.staffCode}
                </dd>
              </div>

              {/* Email */}
              <div className="rounded-lg border border-[#1a2b4b] bg-[#121c32]/50 p-3">
                <dt className="text-[11px] text-zinc-400">Địa chỉ Email</dt>
                <dd className="mt-1 font-medium text-white break-all flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                  <span>{staff.email}</span>
                </dd>
              </div>

              {/* Điện thoại */}
              <div className="rounded-lg border border-[#1a2b4b] bg-[#121c32]/50 p-3">
                <dt className="text-[11px] text-zinc-400">Số điện thoại</dt>
                <dd className="mt-1 font-mono font-medium text-white flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                  <span>{staff.phone || "Chưa cập nhật"}</span>
                </dd>
              </div>

              {/* Ngày tạo tài khoản */}
              <div className="rounded-lg border border-[#1a2b4b] bg-[#121c32]/50 p-3">
                <dt className="text-[11px] text-zinc-400">Ngày tạo tài khoản</dt>
                <dd className="mt-1 font-medium text-white flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                  <span>{formatDate(staff.createdAt)}</span>
                </dd>
              </div>

              {/* Trạng thái tài khoản */}
              <div className="rounded-lg border border-[#1a2b4b] bg-[#121c32]/50 p-3">
                <dt className="text-[11px] text-zinc-400">Trạng thái tài khoản</dt>
                <dd className="mt-1 flex items-center">
                  <span
                    className={`inline-flex items-center justify-center gap-1.5 w-32 py-1 rounded-full text-[11px] font-bold border ${statusMeta.badge}`}
                  >
                    <span className={`w-1.5 h-1.5 rounded-full ${statusMeta.dot}`} />
                    {statusMeta.label}
                  </span>
                </dd>
              </div>
            </dl>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-[#1a2b4b] bg-[#0c1424] flex items-center justify-between">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-bold text-zinc-400 hover:text-white bg-[#121c32] border border-[#1a2b4b] rounded-xl hover:bg-[#1a2b4b] transition-colors"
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
              className="px-4 py-2 text-xs font-bold rounded-xl bg-emerald-500 hover:bg-emerald-600 text-zinc-950 transition-colors flex items-center gap-1.5 shadow-md shadow-emerald-500/20"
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
