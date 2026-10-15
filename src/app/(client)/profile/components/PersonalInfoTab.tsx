"use client";

import React from "react";
import Link from "next/link";
import {
  Activity,
  Calculator,
  Flame,
  Zap,
  Calendar,
  Sparkles,
  Award,
} from "lucide-react";
import { LatestBodyMetric, PersonalInfoState } from "../types";

interface PersonalInfoTabProps {
  userRole: "member" | "pt" | "admin" | "staff";
  personalInfo: PersonalInfoState;
  setPersonalInfo: React.Dispatch<React.SetStateAction<PersonalInfoState>>;
  latestBodyMetric: LatestBodyMetric | null;
  isLoadingProfile: boolean;
  isSavingProfile: boolean;
  profileError: string;
  hasCompletedAssessment?: boolean;
  onOpenAssessmentModal?: () => void;
  onSave: (e: React.FormEvent) => Promise<void>;
  onCancel: () => void;
}

export default function PersonalInfoTab({
  userRole,
  personalInfo,
  setPersonalInfo,
  latestBodyMetric,
  isLoadingProfile,
  isSavingProfile,
  profileError,
  hasCompletedAssessment = false,
  onOpenAssessmentModal,
  onSave,
  onCancel,
}: PersonalInfoTabProps) {
  // Chuẩn hóa mapping giá trị cũ hoặc mã sang mã 5 mục tiêu chuẩn
  const normalizeGoal = (val?: string) => {
    if (!val) return "Muscle Hypertrophy";
    if (val === "Fat Loss" || val === "Giảm mỡ & Thon gọn" || val === "Giảm cân cấp tốc") return "Fat Loss";
    if (val === "Muscle Hypertrophy" || val === "Tăng cơ & Cải thiện vóc dáng" || val === "Tăng cơ giảm mỡ" || val === "Tăng cân tăng cơ") return "Muscle Hypertrophy";
    if (val === "Strength" || val === "Phát triển sức mạnh") return "Strength";
    if (val === "Endurance" || val === "Sức bền & Tim mạch") return "Endurance";
    if (val === "Rehabilitation" || val === "Phục hồi & Cải thiện tư thế" || val === "Duy trì vóc dáng") return "Rehabilitation";
    return val;
  };
  return (
    <div className="bg-[#1e293b] border border-zinc-800/40 rounded-2xl p-4 sm:p-6 space-y-6 shadow-md">
      <div>
        <h3 className="text-base sm:text-lg font-extrabold text-white">
          👤 Thông Tin Cá Nhân
        </h3>
        <p className="text-xs text-zinc-400 mt-1">
          Cập nhật thông tin chi tiết và hồ sơ hoạt động của bạn
        </p>
      </div>

      {isLoadingProfile && (
        <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-xl text-xs text-amber-400 font-medium">
          Đang đồng bộ dữ liệu hồ sơ từ máy chủ...
        </div>
      )}

      {profileError && (
        <div className="p-3.5 bg-red-500/10 border border-red-500/20 rounded-xl text-xs text-red-400 font-semibold animate-fade-in">
          {profileError}
        </div>
      )}

      <form onSubmit={onSave} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Full Name */}
          <div className="space-y-1.5">
            <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-widest">
              Họ và tên
            </label>
            <input
              type="text"
              required
              value={personalInfo.fullName}
              onChange={(e) => {
                const val = e.target.value;
                setPersonalInfo((prev) => ({ ...prev, fullName: val }));
              }}
              className="w-full px-4 py-2.5 bg-[#0c101d] border border-zinc-800 focus:border-emerald-500/50 rounded-xl text-xs text-white focus:outline-none transition-colors"
            />
          </div>

          {/* Phone */}
          <div className="space-y-1.5">
            <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-widest">
              Số điện thoại
            </label>
            <input
              type="text"
              required
              value={personalInfo.phone}
              onChange={(e) => {
                const val = e.target.value;
                setPersonalInfo((prev) => ({ ...prev, phone: val }));
              }}
              className="w-full px-4 py-2.5 bg-[#0c101d] border border-zinc-800 focus:border-emerald-500/50 rounded-xl text-xs text-white focus:outline-none transition-colors"
            />
          </div>

          {/* Email */}
          <div className="space-y-1.5">
            <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-widest flex items-center justify-between">
              <span>Email</span>
              <span className="px-1.5 py-0.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[8px] font-bold tracking-wider rounded-md uppercase">
                Đã xác thực
              </span>
            </label>
            <input
              type="email"
              required
              value={personalInfo.email}
              disabled
              className="w-full px-4 py-2.5 bg-[#0c101d]/60 border border-zinc-850 text-zinc-550 rounded-xl text-xs focus:outline-none cursor-not-allowed"
            />
          </div>

          {/* DOB */}
          <div className="space-y-1.5">
            <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-widest">
              Ngày sinh
            </label>
            <input
              type="date"
              required
              value={personalInfo.dob}
              onChange={(e) =>
                setPersonalInfo({
                  ...personalInfo,
                  dob: e.target.value,
                })
              }
              className="w-full px-4 py-2.5 bg-[#0c101d] border border-zinc-800 focus:border-emerald-500/50 rounded-xl text-xs text-white focus:outline-none transition-colors"
            />
          </div>

          {/* Gender */}
          <div className="space-y-1.5">
            <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-widest">
              Giới tính
            </label>
            <select
              value={personalInfo.gender}
              onChange={(e) =>
                setPersonalInfo({
                  ...personalInfo,
                  gender: e.target.value,
                })
              }
              className="w-full px-4 py-2.5 bg-[#0c101d] border border-zinc-800 focus:border-emerald-500/50 rounded-xl text-xs text-white focus:outline-none transition-colors"
            >
              <option value="Nam">Nam</option>
              <option value="Nữ">Nữ</option>
              <option value="Khác">Khác</option>
            </select>
          </div>

          {/* Address */}
          <div className="space-y-1.5 md:col-span-2">
            <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-widest">
              Địa chỉ liên hệ
            </label>
            <input
              type="text"
              required
              value={personalInfo.address}
              onChange={(e) =>
                setPersonalInfo({
                  ...personalInfo,
                  address: e.target.value,
                })
              }
              className="w-full px-4 py-2.5 bg-[#0c101d] border border-zinc-800 focus:border-emerald-500/50 rounded-xl text-xs text-white focus:outline-none transition-colors"
            />
          </div>
        </div>

        {/* Role Specific Fields Section */}
        {userRole === "member" && (
          <>
            <div className="border-t border-zinc-800/80 my-4" />
            <div className="space-y-4">
              {/* Tiêu đề & Nút thao tác nhanh */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                <div className="flex flex-wrap items-center gap-2.5">
                  <div className="flex items-center gap-2">
                    <Activity className="w-4 h-4 text-emerald-400" />
                    <h4 className="text-xs font-extrabold text-emerald-400 uppercase tracking-wider">
                      Hồ sơ thể trạng
                    </h4>
                  </div>

                  {/* Badge trạng thái khảo sát */}
                  {hasCompletedAssessment ? (
                    <button
                      type="button"
                      onClick={onOpenAssessmentModal}
                      className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-[10px] font-bold transition cursor-pointer"
                      title="Bấm để xem tóm tắt hồ sơ thể trạng"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                      <span>Đã khảo sát thể trạng</span>
                      <span className="text-[9px] underline opacity-80">(Xem chi tiết)</span>
                    </button>
                  ) : (
                    <Link
                      href="/khao-sat-suc-khoe"
                      className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/30 text-[10px] font-bold transition"
                      title="Bấm để thực hiện khảo sát thể trạng ban đầu"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
                      <span>Chưa khảo sát thể trạng</span>
                      <span className="text-[9px] underline opacity-80">(Khảo sát ngay →)</span>
                    </Link>
                  )}
                </div>

                <div>
                  <Link
                    href="/tinh-chi-so"
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-[11px] font-bold transition"
                  >
                    <Calculator className="w-3.5 h-3.5" />
                    <span>Đo lại chỉ số BMI / TDEE</span>
                  </Link>
                </div>
              </div>

              {/* Card hiển thị chỉ số đo mới nhất nếu có */}
              {latestBodyMetric ? (
                <div className="p-4 rounded-2xl bg-[#070b13] border border-emerald-500/20 space-y-4 shadow-inner">
                  {/* Dòng 1: Điểm BMI, BMR, TDEE */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {/* BMI */}
                    <div className="p-3 rounded-xl bg-[#0c101d] border border-zinc-800 space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-zinc-400 uppercase">
                          Chỉ số BMI
                        </span>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                            latestBodyMetric.bmiCategoryKey === "normal"
                              ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/30"
                              : latestBodyMetric.bmiCategoryKey === "underweight"
                                ? "bg-sky-500/15 text-sky-400 border-sky-500/30"
                                : latestBodyMetric.bmiCategoryKey === "overweight"
                                  ? "bg-amber-500/15 text-amber-400 border-amber-500/30"
                                  : "bg-rose-500/15 text-rose-400 border-rose-500/30"
                          }`}
                        >
                          {latestBodyMetric.bmiCategory}
                        </span>
                      </div>
                      <div className="flex items-baseline gap-1.5">
                        <span className="text-2xl font-black text-white">
                          {latestBodyMetric.bmi}
                        </span>
                        <span className="text-[11px] text-zinc-500">
                          kg/m²
                        </span>
                        {latestBodyMetric.bmiDiff !== null && (
                          <span
                            className={`text-[11px] font-bold ml-auto flex items-center gap-0.5 ${
                              latestBodyMetric.bmiDiff <= 0
                                ? "text-emerald-400"
                                : "text-amber-400"
                            }`}
                            title="So với lần ghi nhận trước đó"
                          >
                            {latestBodyMetric.bmiDiff > 0 ? "+" : ""}
                            {latestBodyMetric.bmiDiff}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* BMR */}
                    <div className="p-3 rounded-xl bg-[#0c101d] border border-zinc-800 space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-zinc-400 uppercase">
                          BMR (Nghỉ ngơi)
                        </span>
                        <Flame className="w-3.5 h-3.5 text-amber-400" />
                      </div>
                      <div className="flex items-baseline gap-1.5">
                        <span className="text-2xl font-black text-amber-400">
                          {latestBodyMetric.bmr.toLocaleString()}
                        </span>
                        <span className="text-[11px] text-zinc-500">
                          kcal/ngày
                        </span>
                      </div>
                    </div>

                    {/* TDEE */}
                    <div className="p-3 rounded-xl bg-[#0c101d] border border-zinc-800 space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-zinc-400 uppercase">
                          TDEE (Tiêu hao)
                        </span>
                        <Zap className="w-3.5 h-3.5 text-emerald-400" />
                      </div>
                      <div className="flex items-baseline gap-1.5">
                        <span className="text-2xl font-black text-emerald-400">
                          {latestBodyMetric.tdee.toLocaleString()}
                        </span>
                        <span className="text-[11px] text-zinc-500">
                          kcal/ngày
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Dòng 2: Chi tiết số đo & Ngày ghi nhận */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-zinc-800/80 text-xs text-zinc-400">
                    <div className="flex flex-wrap items-center gap-3">
                      <span>
                        Cân nặng:{" "}
                        <strong className="text-white">
                          {latestBodyMetric.weightKg} kg
                        </strong>
                        {latestBodyMetric.weightDiff !== null && (
                          <span
                            className={`ml-1 text-[11px] font-bold ${
                              latestBodyMetric.weightDiff < 0
                                ? "text-emerald-400"
                                : latestBodyMetric.weightDiff > 0
                                  ? "text-amber-400"
                                  : "text-zinc-500"
                            }`}
                          >
                            ({latestBodyMetric.weightDiff > 0 ? "+" : ""}
                            {latestBodyMetric.weightDiff} kg)
                          </span>
                        )}
                      </span>
                      <span>•</span>
                      <span>
                        Chiều cao:{" "}
                        <strong className="text-white">
                          {latestBodyMetric.heightCm} cm
                        </strong>
                      </span>
                      {latestBodyMetric.bodyFatPercentage !== null && (
                        <>
                          <span>•</span>
                          <span>
                            Mỡ:{" "}
                            <strong className="text-white">
                              {latestBodyMetric.bodyFatPercentage}%
                            </strong>
                          </span>
                        </>
                      )}
                      {latestBodyMetric.muscleMassKg !== null && (
                        <>
                          <span>•</span>
                          <span>
                            Cơ:{" "}
                            <strong className="text-white">
                              {latestBodyMetric.muscleMassKg} kg
                            </strong>
                          </span>
                        </>
                      )}
                    </div>

                    {latestBodyMetric.recordedDate && (
                      <div className="flex items-center gap-1.5 text-[11px] text-zinc-500">
                        <Calendar className="w-3.5 h-3.5" />
                        <span>
                          Lần đo gần nhất:{" "}
                          <strong className="text-zinc-400">
                            {latestBodyMetric.recordedDate}
                          </strong>
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-950/20 via-[#0c101d] to-[#070b13] border border-emerald-500/20 flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
                  <div className="space-y-1">
                    <p className="text-xs font-bold text-white flex items-center justify-center sm:justify-start gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                      Chưa có lịch sử lưu chỉ số thể lực
                    </p>
                    <p className="text-[11px] text-zinc-400">
                      Đo và lưu các chỉ số BMI, BMR, TDEE để hệ thống theo dõi tiến trình thay đổi vóc dáng cho bạn.
                    </p>
                  </div>
                  <Link
                    href="/tinh-chi-so"
                    className="px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-zinc-950 font-bold text-xs shrink-0 transition shadow-md shadow-emerald-500/20"
                  >
                    Tính toán ngay
                  </Link>
                </div>
              )}

              {/* Các ô chỉnh sửa chiều cao, cân nặng và mục tiêu */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
                {/* Height */}
                <div className="space-y-1.5">
                  <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-widest">
                    Chiều cao (cm)
                  </label>
                  <input
                    type="number"
                    required
                    value={personalInfo.height}
                    onChange={(e) =>
                      setPersonalInfo({
                        ...personalInfo,
                        height: e.target.value,
                      })
                    }
                    className="w-full px-4 py-2.5 bg-[#0c101d] border border-zinc-800 focus:border-emerald-500/50 rounded-xl text-xs text-white focus:outline-none transition-colors"
                  />
                </div>

                {/* Weight */}
                <div className="space-y-1.5">
                  <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-widest">
                    Cân nặng hiện tại (kg)
                  </label>
                  <input
                    type="number"
                    required
                    value={personalInfo.weight}
                    onChange={(e) =>
                      setPersonalInfo({
                        ...personalInfo,
                        weight: e.target.value,
                      })
                    }
                    className="w-full px-4 py-2.5 bg-[#0c101d] border border-zinc-800 focus:border-emerald-500/50 rounded-xl text-xs text-white focus:outline-none transition-colors"
                  />
                </div>

                {/* Goal - Đồng bộ 100% với 5 mục tiêu chuẩn hóa khoa học */}
                <div className="space-y-1.5">
                  <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-widest">
                    Mục tiêu luyện tập
                  </label>
                  <select
                    value={normalizeGoal(personalInfo.fitnessGoal)}
                    onChange={(e) =>
                      setPersonalInfo({
                        ...personalInfo,
                        fitnessGoal: e.target.value,
                      })
                    }
                    className="w-full px-4 py-2.5 bg-[#0c101d] border border-zinc-800 focus:border-emerald-500/50 rounded-xl text-xs text-white focus:outline-none transition-colors"
                  >
                    <option value="Fat Loss">
                      Giảm mỡ & Thon gọn (Fat Loss)
                    </option>
                    <option value="Muscle Hypertrophy">
                      Tăng cơ & Cải thiện vóc dáng (Muscle Hypertrophy)
                    </option>
                    <option value="Strength">
                      Phát triển sức mạnh (Strength)
                    </option>
                    <option value="Endurance">
                      Sức bền & Tim mạch (Endurance)
                    </option>
                    <option value="Rehabilitation">
                      Phục hồi & Cải thiện tư thế (Rehabilitation)
                    </option>
                  </select>
                </div>
              </div>
            </div>
          </>
        )}

        {userRole === "pt" && (
          <>
            <div className="border-t border-zinc-800/80 my-4" />
            <div className="space-y-3">
              <h4 className="text-xs font-extrabold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                <Award className="w-4 h-4" />
                Chuyên môn & Bằng cấp Huấn luyện viên
              </h4>
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-widest">
                    Lĩnh vực chuyên môn
                  </label>
                  <input
                    type="text"
                    required
                    value={personalInfo.specialization}
                    onChange={(e) =>
                      setPersonalInfo({
                        ...personalInfo,
                        specialization: e.target.value,
                      })
                    }
                    className="w-full px-4 py-2.5 bg-[#0c101d] border border-zinc-800 focus:border-emerald-500/50 rounded-xl text-xs text-white focus:outline-none transition-colors"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-widest">
                    Chứng chỉ chuyên ngành
                  </label>
                  <input
                    type="text"
                    required
                    value={personalInfo.certificates}
                    onChange={(e) =>
                      setPersonalInfo({
                        ...personalInfo,
                        certificates: e.target.value,
                      })
                    }
                    className="w-full px-4 py-2.5 bg-[#0c101d] border border-zinc-800 focus:border-emerald-500/50 rounded-xl text-xs text-white focus:outline-none transition-colors"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-widest">
                    Giới thiệu ngắn (Bio)
                  </label>
                  <textarea
                    value={personalInfo.bio}
                    onChange={(e) =>
                      setPersonalInfo({
                        ...personalInfo,
                        bio: e.target.value,
                      })
                    }
                    rows={3}
                    className="w-full px-4 py-2.5 bg-[#0c101d] border border-zinc-800 focus:border-emerald-500/50 rounded-xl text-xs text-white focus:outline-none transition-colors resize-none"
                  />
                </div>
              </div>
            </div>
          </>
        )}

        {/* Actions */}
        <div className="flex justify-end gap-3 pt-4 border-t border-zinc-800/40">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2.5 border border-zinc-800 hover:bg-zinc-800/30 text-zinc-300 font-bold text-xs rounded-xl transition-colors cursor-pointer"
          >
            Hủy Bỏ
          </button>
          <button
            type="submit"
            disabled={isSavingProfile}
            className="px-6 py-2.5 bg-emerald-500 hover:bg-emerald-600 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold text-xs rounded-xl shadow-lg shadow-emerald-500/20 hover:shadow-emerald-500/30 transition-all cursor-pointer"
          >
            {isSavingProfile ? "Đang lưu..." : "Lưu Thay Đổi"}
          </button>
        </div>
      </form>
    </div>
  );
}
