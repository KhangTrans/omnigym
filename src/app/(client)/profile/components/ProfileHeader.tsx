"use client";

import React from "react";
import { Camera, MapPin, Sparkles } from "lucide-react";
import { ActivePackageInfo } from "../types";

interface ProfileHeaderProps {
  userRole: "member" | "pt" | "admin" | "staff";
  activeAvatar: string;
  fullName: string;
  email: string;
  address: string;
  staffCode?: string;
  activePackage?: ActivePackageInfo | null;
  onAvatarUploadClick: () => void;
}

export default function ProfileHeader({
  userRole,
  activeAvatar,
  fullName,
  email,
  address,
  staffCode,
  activePackage,
  onAvatarUploadClick,
}: ProfileHeaderProps) {
  return (
    <div className="bg-[#111622] border border-white/[0.08] rounded-2xl overflow-hidden relative shadow-xl">
      {/* Cover Banner */}
      <div className="h-36 sm:h-40 bg-[#090d14] relative overflow-hidden border-b border-white/[0.05]">
        <div className="absolute top-4 right-4 flex items-center gap-2 px-3 py-1.5 bg-[#111622] rounded-lg border border-white/[0.08] text-[11px] font-semibold text-emerald-400 tracking-wider uppercase">
          <Sparkles className="w-3.5 h-3.5" />
          {userRole === "member" && (activePackage?.hasActivePackage ? (activePackage.packageName || "Hội viên VIP") : "Hội viên")}
          {userRole === "pt" && "Senior PT"}
          {userRole === "admin" && "Super Admin"}
          {userRole === "staff" && "Nhân Viên Lễ Tân"}
        </div>
      </div>

      {/* User profile details block */}
      <div className="px-6 pb-6 pt-0 relative flex flex-col md:flex-row items-center md:items-end justify-between gap-6 -mt-16">
        <div className="flex flex-col md:flex-row items-center md:items-end gap-5 text-center md:text-left">
          {/* Avatar container */}
          <div className="relative group">
            <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-full overflow-hidden border-4 border-[#111622] bg-[#090d14] shadow-2xl relative">
              <img
                src={activeAvatar}
                alt={fullName || "Avatar"}
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
            </div>
            <button
              type="button"
              onClick={onAvatarUploadClick}
              className="absolute inset-0 bg-black/60 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200 cursor-pointer"
              title="Đổi ảnh đại diện"
            >
              <Camera className="w-6 h-6 text-white" />
            </button>
          </div>

          {/* Profile texts */}
          <div className="space-y-1.5 md:mb-2">
            <div className="flex flex-col md:flex-row items-center gap-2.5">
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
                {fullName || "Hội viên"}
              </h1>
              <span className="px-2.5 py-0.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] font-semibold tracking-wider uppercase rounded-full">
                {userRole === "member" && (activePackage?.hasActivePackage ? `Hội Viên VIP • ${activePackage.packageName || "VIP"}` : "Hội Viên")}
                {userRole === "pt" && "Huấn Luyện Viên"}
                {userRole === "admin" && "Quản Trị Viên"}
                {userRole === "staff" && "Nhân Viên Lễ Tân"}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-zinc-400">{email}</p>
            <p className="text-xs text-zinc-500 flex items-center justify-center md:justify-start gap-1">
              <MapPin className="w-3.5 h-3.5 text-zinc-400" />
              <span>{address || "Chưa cập nhật địa chỉ"}</span>
            </p>
          </div>
        </div>

        {/* Quick Stats Strip (Role Based) */}
        <div className="grid grid-cols-3 gap-1 p-1 bg-[#090d14] border border-white/[0.08] rounded-xl md:mb-2 max-w-full w-full md:w-auto overflow-x-auto shrink-0">
          {userRole === "member" && (
            <>
              {/* Cột 1: Tên gói tập */}
              <div className="px-4 py-2 text-center shrink-0 min-w-[100px]">
                <p className="text-[10px] text-zinc-500 font-semibold uppercase tracking-wider">
                  Gói tập
                </p>
                <p
                  className="text-xs font-semibold text-white mt-0.5 truncate max-w-[140px]"
                  title={activePackage?.packageName || (activePackage?.hasActivePackage ? "VIP 1 Năm" : "Chưa có gói")}
                >
                  {activePackage?.packageName || (activePackage?.hasActivePackage ? "VIP 1 Năm" : "Chưa có gói")}
                </p>
              </div>

              {/* Cột 2: Thời hạn thẻ */}
              <div className="px-4 py-2 text-center border-l border-white/[0.08] shrink-0 min-w-[100px]">
                <p className="text-[10px] text-zinc-500 font-semibold uppercase tracking-wider">
                  Hạn thẻ
                </p>
                <p
                  className={`text-xs font-semibold mt-0.5 tabular-nums ${
                    activePackage?.hasActivePackage
                      ? (activePackage.remainingDays ?? 0) > 0
                        ? "text-emerald-400"
                        : "text-rose-400"
                      : "text-zinc-500"
                  }`}
                >
                  {activePackage?.hasActivePackage
                    ? activePackage.remainingDays !== null && activePackage.remainingDays !== undefined
                      ? activePackage.remainingDays > 0
                        ? `Còn ${activePackage.remainingDays} ngày`
                        : "Hết hạn"
                      : "Còn hạn"
                    : "Chưa kích hoạt"}
                </p>
              </div>

              {/* Cột 3: Số buổi đã tập */}
              <div className="px-4 py-2 text-center border-l border-white/[0.08] shrink-0 min-w-[90px]">
                <p className="text-[10px] text-zinc-500 font-semibold uppercase tracking-wider">
                  Đã tập
                </p>
                <p className="text-xs font-semibold text-white mt-0.5 tabular-nums">
                  {typeof activePackage?.totalCheckIns === "number"
                    ? `${activePackage.totalCheckIns} buổi`
                    : "0 buổi"}
                </p>
              </div>
            </>
          )}

          {userRole === "pt" && (
            <>
              <div className="px-4 py-2 text-center shrink-0">
                <p className="text-[10px] text-zinc-500 font-semibold uppercase tracking-wider">
                  Học viên kèm
                </p>
                <p className="text-xs font-semibold text-white mt-0.5 tabular-nums">
                  14 học viên
                </p>
              </div>
              <div className="px-4 py-2 text-center border-l border-white/[0.08] shrink-0">
                <p className="text-[10px] text-zinc-500 font-semibold uppercase tracking-wider">
                  Đánh giá
                </p>
                <p className="text-xs font-semibold text-emerald-400 mt-0.5 tabular-nums">
                  4.9 / 5.0
                </p>
              </div>
              <div className="px-4 py-2 text-center border-l border-white/[0.08] shrink-0">
                <p className="text-[10px] text-zinc-500 font-semibold uppercase tracking-wider">
                  Ca dạy xong
                </p>
                <p className="text-xs font-semibold text-white mt-0.5 tabular-nums">128 ca</p>
              </div>
            </>
          )}

          {userRole === "staff" && (
            <>
              <div className="px-4 py-2 text-center shrink-0">
                <p className="text-[10px] text-zinc-500 font-semibold uppercase tracking-wider">
                  Mã nhân viên
                </p>
                <p className="text-xs font-semibold text-emerald-400 mt-0.5 font-mono tabular-nums">
                  {staffCode || "NV-2026-CHINH"}
                </p>
              </div>
              <div className="px-4 py-2 text-center border-l border-white/[0.08] shrink-0">
                <p className="text-[10px] text-zinc-500 font-semibold uppercase tracking-wider">
                  Cơ sở trực
                </p>
                <p className="text-xs font-semibold text-white mt-0.5">
                  OmniGym Center
                </p>
              </div>
              <div className="px-4 py-2 text-center border-l border-white/[0.08] shrink-0">
                <p className="text-[10px] text-zinc-500 font-semibold uppercase tracking-wider">
                  Trạng thái ca
                </p>
                <p className="text-xs font-semibold text-white mt-0.5">
                  Sẵn sàng trực
                </p>
              </div>
            </>
          )}

          {userRole === "admin" && (
            <>
              <div className="px-4 py-2 text-center shrink-0">
                <p className="text-[10px] text-zinc-500 font-semibold uppercase tracking-wider">
                  Trung tâm
                </p>
                <p className="text-xs font-semibold text-white mt-0.5">
                  OmniGym Center
                </p>
              </div>
              <div className="px-4 py-2 text-center border-l border-white/[0.08] shrink-0">
                <p className="text-[10px] text-zinc-500 font-semibold uppercase tracking-wider">
                  Tham gia ngày
                </p>
                <p className="text-xs font-semibold text-emerald-400 mt-0.5 tabular-nums">
                  12/01/2025
                </p>
              </div>
              <div className="px-4 py-2 text-center border-l border-white/[0.08] shrink-0">
                <p className="text-[10px] text-zinc-500 font-semibold uppercase tracking-wider">
                  Trạng thái
                </p>
                <p className="text-xs font-semibold text-white mt-0.5">
                  Hoạt động
                </p>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
