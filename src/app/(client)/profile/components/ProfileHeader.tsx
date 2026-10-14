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
    <div className="bg-[#1e293b] border border-zinc-800/40 rounded-3xl overflow-hidden relative shadow-xl">
      {/* Cover Banner */}
      <div className="h-44 bg-gradient-to-r from-emerald-950 via-slate-900 to-indigo-950 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#22c55e_1px,transparent_1px)] [background-size:16px_16px]" />
        <div className="absolute top-4 right-4 flex items-center gap-2 px-3 py-1.5 bg-[#0f172a]/60 backdrop-blur-md rounded-xl border border-zinc-800/50 text-[11px] font-bold text-emerald-400 tracking-wider uppercase">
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
            <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-[#1e293b] bg-slate-800 shadow-2xl relative">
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
              <h1 className="text-2xl font-black tracking-tight text-white">
                {fullName || "Hội viên"}
              </h1>
              <span className="px-2.5 py-0.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] font-extrabold tracking-widest uppercase rounded-full">
                {userRole === "member" && (activePackage?.hasActivePackage ? `Hội Viên VIP • ${activePackage.packageName || "VIP"}` : "Hội Viên")}
                {userRole === "pt" && "Huấn Luyện Viên"}
                {userRole === "admin" && "Quản Trị Viên"}
                {userRole === "staff" && "Nhân Viên Lễ Tân"}
              </span>
            </div>
            <p className="text-sm text-zinc-400">{email}</p>
            <p className="text-xs text-zinc-500 flex items-center justify-center md:justify-start gap-1">
              <MapPin className="w-3.5 h-3.5 text-zinc-400" />
              <span>{address || "Chưa cập nhật địa chỉ"}</span>
            </p>
          </div>
        </div>

        {/* Quick Stats Strip (Role Based) */}
        <div className="grid grid-cols-3 gap-1 p-1 bg-[#0f172a]/80 border border-zinc-800/40 rounded-2xl md:mb-2 max-w-full w-full md:w-auto overflow-x-auto shrink-0">
          {userRole === "member" && (
            <>
              {/* Cột 1: Tên gói tập */}
              <div className="px-4 py-2.5 text-center shrink-0 min-w-[100px]">
                <p className="text-[10px] text-zinc-500 font-extrabold uppercase tracking-widest">
                  Gói tập
                </p>
                <p
                  className="text-xs font-black text-white mt-1 truncate max-w-[140px]"
                  title={activePackage?.packageName || (activePackage?.hasActivePackage ? "VIP 1 Năm" : "Chưa có gói")}
                >
                  {activePackage?.packageName || (activePackage?.hasActivePackage ? "VIP 1 Năm" : "Chưa có gói")}
                </p>
              </div>

              {/* Cột 2: Thời hạn thẻ */}
              <div className="px-4 py-2.5 text-center border-l border-zinc-800/60 shrink-0 min-w-[100px]">
                <p className="text-[10px] text-zinc-500 font-extrabold uppercase tracking-widest">
                  Hạn thẻ
                </p>
                <p
                  className={`text-xs font-black mt-1 ${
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
              <div className="px-4 py-2.5 text-center border-l border-zinc-800/60 shrink-0 min-w-[90px]">
                <p className="text-[10px] text-zinc-500 font-extrabold uppercase tracking-widest">
                  Đã tập
                </p>
                <p className="text-xs font-black text-white mt-1">
                  {typeof activePackage?.totalCheckIns === "number"
                    ? `${activePackage.totalCheckIns} buổi`
                    : "0 buổi"}
                </p>
              </div>
            </>
          )}

          {userRole === "pt" && (
            <>
              <div className="px-4 py-2.5 text-center shrink-0">
                <p className="text-[10px] text-zinc-500 font-extrabold uppercase tracking-widest">
                  Học viên kèm
                </p>
                <p className="text-xs font-black text-white mt-1">
                  14 học viên
                </p>
              </div>
              <div className="px-4 py-2.5 text-center border-l border-zinc-800/60 shrink-0">
                <p className="text-[10px] text-zinc-500 font-extrabold uppercase tracking-widest">
                  Đánh giá
                </p>
                <p className="text-xs font-black text-emerald-400 mt-1">
                  ⭐ 4.9/5
                </p>
              </div>
              <div className="px-4 py-2.5 text-center border-l border-zinc-800/60 shrink-0">
                <p className="text-[10px] text-zinc-500 font-extrabold uppercase tracking-widest">
                  Ca dạy xong
                </p>
                <p className="text-xs font-black text-white mt-1">128 ca</p>
              </div>
            </>
          )}

          {userRole === "staff" && (
            <>
              <div className="px-4 py-2.5 text-center shrink-0">
                <p className="text-[10px] text-zinc-500 font-extrabold uppercase tracking-widest">
                  Mã nhân viên
                </p>
                <p className="text-xs font-black text-emerald-400 mt-1 font-mono">
                  {staffCode || "NV-2026-CHINH"}
                </p>
              </div>
              <div className="px-4 py-2.5 text-center border-l border-zinc-800/60 shrink-0">
                <p className="text-[10px] text-zinc-500 font-extrabold uppercase tracking-widest">
                  Cơ sở trực
                </p>
                <p className="text-xs font-black text-white mt-1">
                  OmniGym Center
                </p>
              </div>
              <div className="px-4 py-2.5 text-center border-l border-zinc-800/60 shrink-0">
                <p className="text-[10px] text-zinc-500 font-extrabold uppercase tracking-widest">
                  Trạng thái ca
                </p>
                <p className="text-xs font-black text-white mt-1">
                  Sẵn sàng trực
                </p>
              </div>
            </>
          )}

          {userRole === "admin" && (
            <>
              <div className="px-4 py-2.5 text-center shrink-0">
                <p className="text-[10px] text-zinc-500 font-extrabold uppercase tracking-widest">
                  Trung tâm
                </p>
                <p className="text-xs font-black text-white mt-1">
                  OmniGym Center
                </p>
              </div>
              <div className="px-4 py-2.5 text-center border-l border-zinc-800/60 shrink-0">
                <p className="text-[10px] text-zinc-500 font-extrabold uppercase tracking-widest">
                  Tham gia ngày
                </p>
                <p className="text-xs font-black text-emerald-400 mt-1">
                  12/01/2025
                </p>
              </div>
              <div className="px-4 py-2.5 text-center border-l border-zinc-800/60 shrink-0">
                <p className="text-[10px] text-zinc-500 font-extrabold uppercase tracking-widest">
                  Trạng thái
                </p>
                <p className="text-xs font-black text-white mt-1">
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
