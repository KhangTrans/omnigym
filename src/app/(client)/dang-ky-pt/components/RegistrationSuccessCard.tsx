"use client";

import React from "react";
import Link from "next/link";
import { Check, CheckCircle2 } from "lucide-react";

interface RegistrationSuccessCardProps {
  fullName: string;
  email: string;
  identityNumber: string;
  certificatesCount: number;
}

export function RegistrationSuccessCard({
  fullName,
  email,
  identityNumber,
  certificatesCount,
}: RegistrationSuccessCardProps) {
  return (
    <div className="min-h-screen bg-[#070b13] text-zinc-100 flex items-center justify-center p-3.5 sm:p-4">
      <div className="max-w-lg w-full bg-zinc-900/80 border border-emerald-500/30 rounded-2xl p-4 sm:p-8 backdrop-blur-xl text-center space-y-4 sm:space-y-6 shadow-2xl shadow-emerald-500/10">
        <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center mx-auto text-emerald-400">
          <CheckCircle2 className="w-8 h-8 sm:w-10 sm:h-10" />
        </div>

        <div>
          <h2 className="text-xl sm:text-2xl font-black text-white">
            Hồ sơ Huấn luyện viên đã gửi thành công!
          </h2>
          <p className="text-xs sm:text-sm text-zinc-300 mt-2 leading-relaxed">
            Cảm ơn bạn <strong className="text-emerald-400">{fullName}</strong> đã
            quan tâm và nộp hồ sơ ứng tuyển làm Huấn luyện viên cá nhân tại hệ
            thống OmniGym.
          </p>
        </div>

        <div className="bg-zinc-950/60 border border-zinc-800 rounded-xl p-3.5 sm:p-4 text-left space-y-2 sm:space-y-2.5">
          <div className="flex flex-col xs:flex-row xs:items-center justify-between gap-1 text-xs sm:text-sm">
            <span className="text-zinc-400">Trạng thái hồ sơ:</span>
            <span className="inline-flex items-center w-fit px-2.5 py-0.5 sm:py-1 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/30">
              Chờ duyệt (PENDING)
            </span>
          </div>
          <div className="flex flex-col xs:flex-row xs:items-center justify-between gap-1 text-xs sm:text-sm">
            <span className="text-zinc-400">Email nhận kết quả:</span>
            <span className="text-zinc-200 font-mono text-xs break-all">
              {email}
            </span>
          </div>
          <div className="flex flex-col xs:flex-row xs:items-center justify-between gap-1 text-xs sm:text-sm">
            <span className="text-zinc-400">Số CCCD xác thực:</span>
            <span className="text-zinc-200 font-mono text-xs">
              {identityNumber}
            </span>
          </div>
          <div className="flex flex-col xs:flex-row xs:items-center justify-between gap-1 text-xs sm:text-sm">
            <span className="text-zinc-400">Ảnh CCCD & Chân dung:</span>
            <span className="text-emerald-400 font-semibold flex items-center gap-1 text-xs sm:text-sm">
              <Check className="w-4 h-4 shrink-0" /> Đã hoàn tất tải lên
            </span>
          </div>
          <div className="flex flex-col xs:flex-row xs:items-center justify-between gap-1 text-xs sm:text-sm">
            <span className="text-zinc-400">Số chứng chỉ đã gửi:</span>
            <span className="text-zinc-200 font-semibold">
              {certificatesCount} văn bằng
            </span>
          </div>
          <div className="pt-2 border-t border-zinc-700/40 text-[11px] sm:text-xs text-zinc-400 leading-relaxed">
            📧 <strong>Lưu ý:</strong> Một email xác nhận đã được gửi tự động đến
            hòm thư của bạn. Quản lý phòng gym sẽ thẩm định hồ sơ, đối chiếu
            giấy tờ tùy thân trong vòng <strong>3 - 5 ngày làm việc</strong> và
            gửi hướng dẫn kích hoạt tài khoản.
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5 sm:gap-3 justify-center w-full">
          <Link
            href="/"
            className="w-full sm:w-auto px-6 py-3 sm:py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-sm font-medium transition text-center"
          >
            Về Trang chủ
          </Link>
          <Link
            href="/huan-luyen-vien"
            className="w-full sm:w-auto px-6 py-3 sm:py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-medium transition text-center"
          >
            Xem Đội ngũ Huấn luyện viên
          </Link>
        </div>
      </div>
    </div>
  );
}
