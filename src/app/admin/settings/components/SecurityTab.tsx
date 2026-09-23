"use client";

import React from "react";
import { ShieldCheck } from "lucide-react";

interface SecurityTabProps {
  securitySettings: {
    require2FAForStaff: boolean;
    sessionTimeoutHours: number;
    allowPtViewRevenue: boolean;
    auditLogging: boolean;
  };
  setSecuritySettings: React.Dispatch<React.SetStateAction<any>>;
}

export default function SecurityTab({ securitySettings, setSecuritySettings }: SecurityTabProps) {
  return (
    <div className="max-w-3xl space-y-6 animate-fade-in">
      <div className="bg-[#1e293b] border border-zinc-800/80 rounded-2xl p-6 shadow-md space-y-5">
        <h3 className="text-sm font-black text-white uppercase tracking-wider flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          Bảo Mật & Phân Quyền Nhân Sự
        </h3>

        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-[#0f172a] border border-zinc-800 rounded-xl">
            <div>
              <h4 className="text-xs font-bold text-white">Yêu cầu xác thực 2 bước (2FA) cho Quản Lý & Admin</h4>
              <p className="text-[10px] text-zinc-400 mt-0.5">Bảo vệ quyền truy cập dữ liệu tài chính và hội viên</p>
            </div>
            <input
              type="checkbox"
              checked={securitySettings.require2FAForStaff}
              onChange={e => setSecuritySettings({ ...securitySettings, require2FAForStaff: e.target.checked })}
              className="rounded border-zinc-700 text-emerald-500 focus:ring-0 cursor-pointer"
            />
          </div>

          <div className="flex items-center justify-between p-4 bg-[#0f172a] border border-zinc-800 rounded-xl">
            <div>
              <h4 className="text-xs font-bold text-white">Ghi log nhật ký hoạt động (System Audit Log)</h4>
              <p className="text-[10px] text-zinc-400 mt-0.5">Lưu lại mọi thao tác duyệt PT, xóa hội viên, sửa số tiền giao dịch</p>
            </div>
            <input
              type="checkbox"
              checked={securitySettings.auditLogging}
              onChange={e => setSecuritySettings({ ...securitySettings, auditLogging: e.target.checked })}
              className="rounded border-zinc-700 text-emerald-500 focus:ring-0 cursor-pointer"
            />
          </div>

          <div className="flex items-center justify-between p-4 bg-[#0f172a] border border-zinc-800 rounded-xl">
            <div>
              <h4 className="text-xs font-bold text-white">Cho phép HLV (PT) xem tổng doanh thu cá nhân</h4>
              <p className="text-[10px] text-zinc-400 mt-0.5">PT có thể xem hoa hồng và doanh thu các gói tập mình đã bán</p>
            </div>
            <input
              type="checkbox"
              checked={securitySettings.allowPtViewRevenue}
              onChange={e => setSecuritySettings({ ...securitySettings, allowPtViewRevenue: e.target.checked })}
              className="rounded border-zinc-700 text-emerald-500 focus:ring-0 cursor-pointer"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
