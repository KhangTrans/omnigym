"use client";

import React from "react";
import { Camera, MapPin, Sparkles } from "lucide-react";
import { ActivePackageInfo } from "./types";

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
      <div className="h-36 sm:h-44 bg-gradient-to-r from-emerald-950/40 via-[#0e1422] to-[#090d14] relative overflow-hidden border-b border-white/[0.08]">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-emerald-500/10 via-transparent to-transparent pointer-events-none" />

        {/* Top-Right Badge: Active Package / Role Badge */}
        <div className="absolute top-4 right-4 flex items-center gap-1.5 px-3 py-1.5 bg-[#111622]/90 backdrop-blur-md rounded-xl border border-white/[0.1] text-[11px] font-bold text-emerald-400 tracking-wider uppercase shadow-lg">
          <Sparkles className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
          <span className="truncate max-w-[200px] sm:max-w-[280px]">
            {userRole === "member" &&
              (activePackage?.hasActivePackage
                ? activePackage.packageName || "VIP Member"
                : "OmniGym Member")}
            {userRole === "pt" && "Senior Personal Trainer"}
            {userRole === "admin" && "Super Administrator"}
            {userRole === "staff" && "Front Desk Staff"}
          </span>
        </div>
      </div>

      {/* User profile details block */}
      <div className="px-5 sm:px-7 pb-6 pt-0 relative flex flex-col xl:flex-row items-center xl:items-end justify-between gap-5 -mt-14 sm:-mt-16">
        {/* Left: Avatar & Identity Texts */}
        <div className="flex flex-col sm:flex-row items-center sm:items-end gap-4 sm:gap-5 text-center sm:text-left min-w-0 flex-1 max-w-full">
          {/* Avatar container */}
          <div className="relative group shrink-0">
            <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full overflow-hidden border-4 border-[#111622] bg-[#090d14] shadow-2xl relative">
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
              title="Change avatar"
            >
              <Camera className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
            </button>
          </div>

          {/* Profile texts */}
          <div className="space-y-1 sm:mb-1 min-w-0 flex-1 max-w-full">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5">
              <h1
                className="text-xl sm:text-2xl font-bold tracking-tight text-white break-words line-clamp-2 max-w-full sm:max-w-xl"
                title={fullName || "Member"}
              >
                {fullName || "Member"}
              </h1>
              <span className="px-2.5 py-0.5 bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-[10px] font-bold tracking-wider uppercase rounded-full whitespace-nowrap shrink-0">
                {userRole === "member" &&
                  (activePackage?.hasActivePackage ? "VIP Member" : "Member")}
                {userRole === "pt" && "Personal Trainer"}
                {userRole === "admin" && "Administrator"}
                {userRole === "staff" && "Front Desk Staff"}
              </span>
            </div>

            <p className="text-xs sm:text-sm text-zinc-400 truncate max-w-[280px] sm:max-w-[420px]">
              {email}
            </p>

            <div className="flex items-center justify-center sm:justify-start gap-1 text-xs text-zinc-400">
              <MapPin className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
              <span className="truncate max-w-[260px] sm:max-w-[360px]">
                {address || "No address provided"}
              </span>
            </div>
          </div>
        </div>

        {/* Right: Quick Stats Strip (Role Based) */}
        <div className="flex items-center p-1 bg-[#090d14] border border-white/[0.08] rounded-xl sm:mb-1 max-w-full overflow-x-auto shrink-0 shadow-inner divide-x divide-white/[0.08] w-full sm:w-auto justify-around sm:justify-start">
          {userRole === "member" && (
            <>
              {/* Column 1: Package name */}
              <div className="px-3.5 sm:px-4 py-2 text-center shrink-0 min-w-[100px] max-w-[180px]">
                <p className="text-[10px] text-zinc-400 font-semibold uppercase tracking-wider">
                  Package
                </p>
                <p
                  className="text-xs font-semibold text-white mt-0.5 truncate"
                  title={
                    activePackage?.packageName ||
                    (activePackage?.hasActivePackage
                      ? "1-Year VIP"
                      : "No package")
                  }
                >
                  {activePackage?.packageName ||
                    (activePackage?.hasActivePackage
                      ? "1-Year VIP"
                      : "No package")}
                </p>
              </div>

              {/* Column 2: Expiry */}
              <div className="px-3.5 sm:px-4 py-2 text-center shrink-0 min-w-[100px]">
                <p className="text-[10px] text-zinc-400 font-semibold uppercase tracking-wider">
                  Expiry
                </p>
                <p
                  className={`text-xs font-semibold mt-0.5 tabular-nums whitespace-nowrap ${
                    activePackage?.hasActivePackage
                      ? (activePackage.remainingDays ?? 0) > 0
                        ? "text-emerald-400"
                        : "text-rose-400"
                      : "text-zinc-500"
                  }`}
                >
                  {activePackage?.hasActivePackage
                    ? activePackage.remainingDays !== null &&
                      activePackage.remainingDays !== undefined
                      ? activePackage.remainingDays > 0
                        ? `${activePackage.remainingDays} days left`
                        : "Expired"
                      : "Active"
                    : "Not activated"}
                </p>
              </div>

              {/* Column 3: Workouts attended */}
              <div className="px-3.5 sm:px-4 py-2 text-center shrink-0 min-w-[90px]">
                <p className="text-[10px] text-zinc-400 font-semibold uppercase tracking-wider">
                  Workouts
                </p>
                <p className="text-xs font-semibold text-white mt-0.5 tabular-nums whitespace-nowrap">
                  {typeof activePackage?.totalCheckIns === "number"
                    ? `${activePackage.totalCheckIns} sessions`
                    : "0 sessions"}
                </p>
              </div>
            </>
          )}

          {userRole === "pt" && (
            <>
              <div className="px-4 py-2 text-center shrink-0 min-w-[100px]">
                <p className="text-[10px] text-zinc-400 font-semibold uppercase tracking-wider">
                  Active Trainees
                </p>
                <p className="text-xs font-semibold text-white mt-0.5 tabular-nums whitespace-nowrap">
                  14 trainees
                </p>
              </div>
              <div className="px-4 py-2 text-center shrink-0 min-w-[90px]">
                <p className="text-[10px] text-zinc-400 font-semibold uppercase tracking-wider">
                  Rating
                </p>
                <p className="text-xs font-semibold text-emerald-400 mt-0.5 tabular-nums whitespace-nowrap">
                  4.9 / 5.0
                </p>
              </div>
              <div className="px-4 py-2 text-center shrink-0 min-w-[100px]">
                <p className="text-[10px] text-zinc-400 font-semibold uppercase tracking-wider">
                  Completed
                </p>
                <p className="text-xs font-semibold text-white mt-0.5 tabular-nums whitespace-nowrap">
                  128 sessions
                </p>
              </div>
            </>
          )}

          {userRole === "staff" && (
            <>
              <div className="px-4 py-2 text-center shrink-0 min-w-[100px]">
                <p className="text-[10px] text-zinc-400 font-semibold uppercase tracking-wider">
                  Staff ID
                </p>
                <p className="text-xs font-semibold text-emerald-400 mt-0.5 font-mono tabular-nums whitespace-nowrap">
                  {staffCode || "ST-2026-MAIN"}
                </p>
              </div>
              <div className="px-4 py-2 text-center shrink-0 min-w-[110px]">
                <p className="text-[10px] text-zinc-400 font-semibold uppercase tracking-wider">
                  Branch
                </p>
                <p className="text-xs font-semibold text-white mt-0.5 whitespace-nowrap">
                  OmniGym Center
                </p>
              </div>
              <div className="px-4 py-2 text-center shrink-0 min-w-[100px]">
                <p className="text-[10px] text-zinc-400 font-semibold uppercase tracking-wider">
                  Shift Status
                </p>
                <p className="text-xs font-semibold text-white mt-0.5 whitespace-nowrap">
                  On Duty Ready
                </p>
              </div>
            </>
          )}

          {userRole === "admin" && (
            <>
              <div className="px-4 py-2 text-center shrink-0 min-w-[110px]">
                <p className="text-[10px] text-zinc-400 font-semibold uppercase tracking-wider">
                  Center
                </p>
                <p className="text-xs font-semibold text-white mt-0.5 whitespace-nowrap">
                  OmniGym Center
                </p>
              </div>
              <div className="px-4 py-2 text-center shrink-0 min-w-[100px]">
                <p className="text-[10px] text-zinc-400 font-semibold uppercase tracking-wider">
                  Joined Date
                </p>
                <p className="text-xs font-semibold text-emerald-400 mt-0.5 tabular-nums whitespace-nowrap">
                  12/01/2025
                </p>
              </div>
              <div className="px-4 py-2 text-center shrink-0 min-w-[90px]">
                <p className="text-[10px] text-zinc-400 font-semibold uppercase tracking-wider">
                  Status
                </p>
                <p className="text-xs font-semibold text-white mt-0.5 whitespace-nowrap">
                  Active
                </p>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
