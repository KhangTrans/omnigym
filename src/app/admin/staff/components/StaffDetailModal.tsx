"use client";

import React from "react";
import {
  X,
  User,
  Mail,
  Phone,
  ShieldCheck,
  Lock,
  Unlock,
} from "lucide-react";
import { Staff, ACCOUNT_STATUS_CONFIG } from "../types";

interface StaffDetailModalProps {
  staff: Staff | null;
  isOpen: boolean;
  onClose: () => void;
  checkInLogs?: any[];
  onToggleStatus: (staff: Staff) => void;
}

export default function StaffDetailModal({
  staff,
  isOpen,
  onClose,
  onToggleStatus,
}: StaffDetailModalProps) {
  if (!isOpen || !staff) return null;

  const statusMeta = ACCOUNT_STATUS_CONFIG[staff.status];

  const formatDate = (dateStr: string) => {
    try {
      const d = new Date(dateStr);
      return isNaN(d.getTime()) ? dateStr : d.toLocaleDateString("vi-VN");
    } catch {
      return dateStr;
    }
  };

  const initials =
    staff.fullName
      .split(" ")
      .filter(Boolean)
      .slice(-2)
      .map((w) => w[0])
      .join("")
      .toUpperCase() || "ST";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in overflow-y-auto">
      <div className="bg-[#121c32] border border-[#1a2b4b] rounded-2xl w-full max-w-4xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden my-auto text-left text-zinc-100">
        {/* Header Modal */}
        <div className="p-6 border-b border-[#1a2b4b] flex items-center justify-between bg-[#0c1424]">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 font-black text-base shadow-inner">
              {initials}
            </div>
            <div>
              <div className="flex items-center gap-2.5 flex-wrap">
                <h3 className="text-lg font-black text-white">{staff.fullName}</h3>
                <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-zinc-800 border border-zinc-700 text-zinc-300">
                  {staff.staffCode}
                </span>
                <span
                  className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${statusMeta.badge}`}
                >
                  <span className={`w-1.5 h-1.5 rounded-full ${statusMeta.dot}`} />
                  {statusMeta.label}
                </span>
              </div>
              <p className="text-xs text-zinc-400 mt-1 flex items-center gap-2">
                <span>{staff.email}</span>
                <span>•</span>
                <span>{staff.phone}</span>
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-zinc-400 hover:text-white hover:bg-[#1a2b4b] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-6 overflow-y-auto flex-1 custom-scrollbar">
          {/* Quick Metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="p-3.5 rounded-xl border border-[#1a2b4b] bg-[#0c1424]/80">
              <span className="text-[10px] text-zinc-400 uppercase font-bold tracking-wider block">
                Mã Nhân Viên (staffCode)
              </span>
              <p className="text-base font-black font-mono text-emerald-400 mt-1">
                {staff.staffCode}
              </p>
              <span className="text-[10px] text-zinc-500">Mã định danh duy nhất</span>
            </div>

            <div className="p-3.5 rounded-xl border border-[#1a2b4b] bg-[#0c1424]/80">
              <span className="text-[10px] text-zinc-400 uppercase font-bold tracking-wider block">
                Ngày Tạo Tài Khoản
              </span>
              <p className="text-xs font-bold text-white mt-1">{formatDate(staff.createdAt)}</p>
              <span className="text-[10px] text-zinc-500">Khai báo trên hệ thống</span>
            </div>
          </div>

          {/* Account Details & Roles */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Left Card: Staff Account Info */}
            <div className="p-4 rounded-xl border border-[#1a2b4b] bg-[#0c1424]/60 space-y-3">
              <h4 className="text-xs font-bold text-zinc-300 uppercase tracking-wider flex items-center gap-2">
                <User className="w-4 h-4 text-emerald-400" />
                Thông Tin Nhân Sự
              </h4>
              <div className="space-y-2.5 text-xs">
                <div className="flex justify-between py-1.5 border-b border-[#1a2b4b]/60">
                  <span className="text-zinc-400">Họ và tên:</span>
                  <span className="font-semibold text-white">{staff.fullName}</span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-[#1a2b4b]/60">
                  <span className="text-zinc-400">Mã nhân viên:</span>
                  <span className="font-mono font-bold text-emerald-400">{staff.staffCode}</span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-[#1a2b4b]/60">
                  <span className="text-zinc-400">Email:</span>
                  <span className="font-semibold text-white">{staff.email}</span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-[#1a2b4b]/60">
                  <span className="text-zinc-400">Số điện thoại:</span>
                  <span className="font-mono text-white">{staff.phone}</span>
                </div>
                <div className="flex justify-between py-1.5">
                  <span className="text-zinc-400">Trạng thái tài khoản:</span>
                  <span
                    className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[10px] font-bold border ${statusMeta.badge}`}
                  >
                    <span className={`w-1.5 h-1.5 rounded-full ${statusMeta.dot}`} />
                    {statusMeta.label}
                  </span>
                </div>
              </div>
            </div>

            {/* Right Card: Security & Permissions */}
            <div className="p-4 rounded-xl border border-[#1a2b4b] bg-[#0c1424]/60 space-y-3">
              <h4 className="text-xs font-bold text-zinc-300 uppercase tracking-wider flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-sky-400" />
                Phân Quyền & Vận Hành Quầy
              </h4>
              <div className="space-y-3 text-xs">
                <div className="flex items-start gap-3">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 mt-1.5 shrink-0" />
                  <div className="flex-1">
                    <p className="text-white font-medium">Quyền điểm danh hội viên (CheckInLog)</p>
                    <span className="text-[10px] text-zinc-400">
                      Ghi nhận lượt check-in qua QR code, Face ID hoặc nhập mã thủ công
                    </span>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <span className="w-2 h-2 rounded-full bg-sky-400 mt-1.5 shrink-0" />
                  <div className="flex-1">
                    <p className="text-white font-medium">Hỗ trợ tra cứu hội viên & gói tập</p>
                    <span className="text-[10px] text-zinc-400">
                      Kiểm tra trạng thái CustomerPackage còn hạn/hết hạn tại cửa
                    </span>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <span className="w-2 h-2 rounded-full bg-purple-400 mt-1.5 shrink-0" />
                  <div className="flex-1">
                    <p className="text-white font-medium">Liên kết tài khoản Account</p>
                    <span className="text-[10px] text-zinc-400">
                      Đăng nhập bằng Email/SĐT với cơ chế bảo mật passwordHash
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer actions */}
        <div className="p-4 border-t border-[#1a2b4b] bg-[#0c1424] flex items-center justify-between">
          <button
            onClick={() => onToggleStatus(staff)}
            className={`px-4 py-2 rounded-xl text-xs font-bold border transition-colors flex items-center gap-1.5 ${
              staff.status === "LOCKED"
                ? "border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/10"
                : "border-red-500/30 text-red-400 hover:bg-red-500/10"
            }`}
          >
            {staff.status === "LOCKED" ? (
              <>
                <Unlock className="w-3.5 h-3.5" /> Mở khoá tài khoản (ACTIVE)
              </>
            ) : (
              <>
                <Lock className="w-3.5 h-3.5" /> Khoá tài khoản (LOCKED)
              </>
            )}
          </button>

          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white font-bold text-xs transition-colors"
          >
            Đóng
          </button>
        </div>
      </div>
    </div>
  );
}
