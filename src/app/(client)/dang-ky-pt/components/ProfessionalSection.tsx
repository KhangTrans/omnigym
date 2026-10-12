"use client";

import React from "react";
import { Briefcase } from "lucide-react";

interface ProfessionalSectionProps {
  specialization: string;
  setSpecialization: (val: string) => void;
  experienceYears: number | "";
  setExperienceYears: (val: number | "") => void;
  bio: string;
  setBio: (val: string) => void;
}

export function ProfessionalSection({
  specialization,
  setSpecialization,
  experienceYears,
  setExperienceYears,
  bio,
  setBio,
}: ProfessionalSectionProps) {
  return (
    <div className="bg-zinc-900/60 border border-zinc-800 rounded-xl sm:rounded-2xl p-4 sm:p-6 backdrop-blur-md">
      <div className="flex-1 flex flex-col">
        <div className="flex items-start sm:items-center gap-3 mb-5 sm:mb-6 pb-4 border-b border-zinc-800">
          <div className="w-9 h-9 shrink-0 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center justify-center">
            <Briefcase className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-bold text-white">
              3. Chuyên môn & Kinh nghiệm làm việc
            </h3>
            <p className="text-xs text-zinc-400 mt-0.5">
              Giới thiệu thế mạnh và kinh nghiệm đào tạo của bạn
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4 mb-4">
          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
              Chuyên môn thế mạnh
            </label>
            <input
              type="text"
              value={specialization}
              onChange={(e) => setSpecialization(e.target.value)}
              placeholder="Ví dụ: Tăng cơ giảm mỡ, Thể hình, Calisthenics"
              className="w-full px-4 py-2.5 sm:py-2.5 bg-zinc-950/60 border border-zinc-700/60 rounded-xl text-base sm:text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-emerald-500 transition"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
              Số năm kinh nghiệm làm HLV (năm)
            </label>
            <input
              type="number"
              min="0"
              max="40"
              value={experienceYears}
              onChange={(e) =>
                setExperienceYears(
                  e.target.value === "" ? "" : Number(e.target.value)
                )
              }
              placeholder="1"
              className="w-full px-4 py-2.5 sm:py-2.5 bg-zinc-950/60 border border-zinc-700/60 rounded-xl text-base sm:text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-emerald-500 transition"
            />
          </div>
        </div>

        <div className="flex-1 flex flex-col mb-4">
          <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
            Tiểu sử / Giới thiệu bản thân
          </label>
          <textarea
            rows={5}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Chia sẻ về phong cách huấn luyện, thành tích và mục tiêu nghề nghiệp của bạn..."
            className="w-full flex-1 min-h-[140px] px-4 py-2.5 sm:py-2.5 bg-zinc-950/60 border border-zinc-700/60 rounded-xl text-base sm:text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-emerald-500 transition resize-none"
          />
        </div>
      </div>

      <div className="p-3 sm:p-3.5 rounded-xl bg-zinc-950/50 border border-zinc-800 text-xs text-zinc-400 flex items-start gap-2.5 mt-auto">
        <span className="text-emerald-400 font-bold shrink-0">💡</span>
        <span className="leading-relaxed">
          Thông tin giới thiệu chi tiết sẽ giúp học viên tin tưởng và tăng tỷ lệ nhận kèm cặp cá nhân sau khi hồ sơ được phê duyệt.
        </span>
      </div>
    </div>
  );
}
