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
import { LatestBodyMetric, PersonalInfoState } from "./types";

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
  // Normalize mapping of legacy or custom values to standard 5 fitness goals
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
    <div className="bg-[#111622] border border-white/[0.07] rounded-xl p-4 sm:p-6 space-y-6">
      <div>
        <h3 className="text-base sm:text-lg font-semibold text-white tracking-tight">
          Personal Information
        </h3>
        <p className="text-xs text-zinc-400 mt-1">
          Update your personal details and activity profile
        </p>
      </div>

      {isLoadingProfile && (
        <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-lg text-xs text-amber-400 font-medium">
          Syncing profile data from server...
        </div>
      )}

      {profileError && (
        <div className="p-3.5 bg-red-500/10 border border-red-500/20 rounded-lg text-xs text-red-400 font-medium animate-fade-in">
          {profileError}
        </div>
      )}

      <form onSubmit={onSave} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Full Name */}
          <div className="space-y-1.5">
            <label className="block text-[11px] font-medium text-zinc-400">
              Full Name
            </label>
            <input
              type="text"
              required
              maxLength={100}
              value={personalInfo.fullName}
              onChange={(e) => {
                const val = e.target.value;
                setPersonalInfo((prev) => ({ ...prev, fullName: val }));
              }}
              className="w-full px-3.5 py-2.5 bg-[#090d14] border border-white/[0.08] focus:border-white/20 rounded-lg text-xs text-white focus:outline-none transition-colors"
            />
          </div>

          {/* Phone */}
          <div className="space-y-1.5">
            <label className="block text-[11px] font-medium text-zinc-400">
              Phone Number
            </label>
            <input
              type="text"
              required
              value={personalInfo.phone}
              onChange={(e) => {
                const val = e.target.value;
                setPersonalInfo((prev) => ({ ...prev, phone: val }));
              }}
              className="w-full px-3.5 py-2.5 bg-[#090d14] border border-white/[0.08] focus:border-white/20 rounded-lg text-xs text-white focus:outline-none transition-colors"
            />
          </div>

          {/* Email */}
          <div className="space-y-1.5">
            <label className="block text-[11px] font-medium text-zinc-400 flex items-center justify-between">
              <span>Email</span>
              <span className="px-2 py-0.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] font-medium rounded-full">
                Verified
              </span>
            </label>
            <input
              type="email"
              required
              value={personalInfo.email}
              disabled
              className="w-full px-3.5 py-2.5 bg-[#090d14]/60 border border-white/[0.04] text-zinc-500 rounded-lg text-xs focus:outline-none cursor-not-allowed"
            />
          </div>

          {/* DOB */}
          <div className="space-y-1.5">
            <label className="block text-[11px] font-medium text-zinc-400">
              Date of Birth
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
              className="w-full px-3.5 py-2.5 bg-[#090d14] border border-white/[0.08] focus:border-white/20 rounded-lg text-xs text-white focus:outline-none transition-colors"
            />
          </div>

          {/* Gender */}
          <div className="space-y-1.5">
            <label className="block text-[11px] font-medium text-zinc-400">
              Gender
            </label>
            <select
              value={personalInfo.gender}
              onChange={(e) =>
                setPersonalInfo({
                  ...personalInfo,
                  gender: e.target.value,
                })
              }
              className="w-full px-3.5 py-2.5 bg-[#090d14] border border-white/[0.08] focus:border-white/20 rounded-lg text-xs text-white focus:outline-none transition-colors"
            >
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
          </div>

          {/* Address */}
          <div className="space-y-1.5 md:col-span-2">
            <label className="block text-[11px] font-medium text-zinc-400">
              Address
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
              className="w-full px-3.5 py-2.5 bg-[#090d14] border border-white/[0.08] focus:border-white/20 rounded-lg text-xs text-white focus:outline-none transition-colors"
            />
          </div>
        </div>

        {/* Role Specific Fields Section */}
        {userRole === "member" && (
          <>
            <div className="border-t border-white/[0.08] my-4" />
            <div className="space-y-4">
              {/* Title & Quick Actions */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                <div className="flex flex-wrap items-center gap-2.5">
                  <div className="flex items-center gap-2">
                    <Activity className="w-4 h-4 text-emerald-400" />
                    <h4 className="text-xs font-semibold text-emerald-400 uppercase tracking-wider">
                      Physical Profile
                    </h4>
                  </div>

                  {/* Assessment status badge */}
                  {hasCompletedAssessment ? (
                    <button
                      type="button"
                      onClick={onOpenAssessmentModal}
                      className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/25 text-[10px] font-medium transition cursor-pointer"
                      title="Click to view physical assessment summary"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                      <span>Assessment Completed</span>
                      <span className="text-[9px] underline opacity-80">(View details)</span>
                    </button>
                  ) : (
                    <Link
                      href="/health-assessment"
                      className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/25 text-[10px] font-medium transition"
                      title="Click to complete initial fitness assessment"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
                      <span>Assessment Pending</span>
                      <span className="text-[9px] underline opacity-80">(Take assessment →)</span>
                    </Link>
                  )}
                </div>

                <div>
                  <Link
                    href="/fitness-calculator"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#090d14] hover:bg-white/[0.04] text-zinc-300 hover:text-white border border-white/[0.08] text-xs font-medium transition"
                  >
                    <Calculator className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Recalculate BMI / TDEE</span>
                  </Link>
                </div>
              </div>

              {/* Latest metric display card */}
              {latestBodyMetric ? (
                <div className="p-4 rounded-xl bg-[#090d14] border border-white/[0.08] space-y-4">
                  {/* Row 1: BMI, BMR, TDEE */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {/* BMI */}
                    <div className="p-3.5 rounded-lg bg-[#111622] border border-white/[0.07] space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-medium text-zinc-400 uppercase tracking-wider">
                          BMI Score
                        </span>
                        <span
                          className={`text-[10px] font-medium px-2 py-0.5 rounded-full border ${
                            latestBodyMetric.bmiCategoryKey === "normal"
                              ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                              : latestBodyMetric.bmiCategoryKey === "underweight"
                                ? "bg-sky-500/10 text-sky-400 border-sky-500/20"
                                : latestBodyMetric.bmiCategoryKey === "overweight"
                                  ? "bg-amber-500/10 text-amber-400 border-amber-500/20"
                                  : "bg-rose-500/10 text-rose-400 border-rose-500/20"
                          }`}
                        >
                          {latestBodyMetric.bmiCategory}
                        </span>
                      </div>
                      <div className="flex items-baseline gap-1.5">
                        <span className="text-2xl font-semibold text-white tabular-nums tracking-tight">
                          {latestBodyMetric.bmi}
                        </span>
                        <span className="text-[11px] text-zinc-500">
                          kg/m²
                        </span>
                        {latestBodyMetric.bmiDiff !== null && (
                          <span
                            className={`text-[11px] font-medium tabular-nums ml-auto flex items-center gap-0.5 ${
                              latestBodyMetric.bmiDiff <= 0
                                ? "text-emerald-400"
                                : "text-amber-400"
                            }`}
                            title="Compared to previous record"
                          >
                            {latestBodyMetric.bmiDiff > 0 ? "+" : ""}
                            {latestBodyMetric.bmiDiff}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* BMR */}
                    <div className="p-3.5 rounded-lg bg-[#111622] border border-white/[0.07] space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-medium text-zinc-400 uppercase tracking-wider">
                          BMR (Basal Rate)
                        </span>
                        <Flame className="w-3.5 h-3.5 text-amber-400" />
                      </div>
                      <div className="flex items-baseline gap-1.5">
                        <span className="text-2xl font-semibold text-amber-400 tabular-nums tracking-tight">
                          {latestBodyMetric.bmr.toLocaleString()}
                        </span>
                        <span className="text-[11px] text-zinc-500">
                          kcal/day
                        </span>
                      </div>
                    </div>

                    {/* TDEE */}
                    <div className="p-3.5 rounded-lg bg-[#111622] border border-white/[0.07] space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-medium text-zinc-400 uppercase tracking-wider">
                          TDEE (Daily Expenditure)
                        </span>
                        <Zap className="w-3.5 h-3.5 text-emerald-400" />
                      </div>
                      <div className="flex items-baseline gap-1.5">
                        <span className="text-2xl font-semibold text-emerald-400 tabular-nums tracking-tight">
                          {latestBodyMetric.tdee.toLocaleString()}
                        </span>
                        <span className="text-[11px] text-zinc-500">
                          kcal/day
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Row 2: Metrics details & Last date */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/[0.06] text-xs text-zinc-400">
                    <div className="flex flex-wrap items-center gap-3">
                      <span>
                        Weight:{" "}
                        <strong className="text-white font-medium tabular-nums">
                          {latestBodyMetric.weightKg} kg
                        </strong>
                        {latestBodyMetric.weightDiff !== null && (
                          <span
                            className={`ml-1 text-[11px] font-medium tabular-nums ${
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
                      <span className="text-zinc-600">•</span>
                      <span>
                        Height:{" "}
                        <strong className="text-white font-medium tabular-nums">
                          {latestBodyMetric.heightCm} cm
                        </strong>
                      </span>
                      {latestBodyMetric.bodyFatPercentage !== null && (
                        <>
                          <span className="text-zinc-600">•</span>
                          <span>
                            Body Fat:{" "}
                            <strong className="text-white font-medium tabular-nums">
                              {latestBodyMetric.bodyFatPercentage}%
                            </strong>
                          </span>
                        </>
                      )}
                      {latestBodyMetric.muscleMassKg !== null && (
                        <>
                          <span className="text-zinc-600">•</span>
                          <span>
                            Muscle Mass:{" "}
                            <strong className="text-white font-medium tabular-nums">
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
                          Last recorded:{" "}
                          <strong className="text-zinc-400 tabular-nums">
                            {latestBodyMetric.recordedDate}
                          </strong>
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="p-4 rounded-xl bg-[#090d14] border border-white/[0.08] flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
                  <div className="space-y-1">
                    <p className="text-xs font-semibold text-white flex items-center justify-center sm:justify-start gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                      No fitness metric history yet
                    </p>
                    <p className="text-[11px] text-zinc-400">
                      Calculate and save BMI, BMR, and TDEE metrics to track your physique transformation.
                    </p>
                  </div>
                  <Link
                    href="/fitness-calculator"
                    className="px-3.5 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-medium text-xs shrink-0 transition shadow-xs"
                  >
                    Calculate Now
                  </Link>
                </div>
              )}

              {/* Height, weight, and fitness goal fields */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
                {/* Height */}
                <div className="space-y-1.5">
                  <label className="block text-[11px] font-medium text-zinc-400">
                    Height (cm)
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
                    className="w-full px-3.5 py-2.5 bg-[#090d14] border border-white/[0.08] focus:border-white/20 rounded-lg text-xs text-white focus:outline-none transition-colors tabular-nums"
                  />
                </div>

                {/* Weight */}
                <div className="space-y-1.5">
                  <label className="block text-[11px] font-medium text-zinc-400">
                    Current Weight (kg)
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
                    className="w-full px-3.5 py-2.5 bg-[#090d14] border border-white/[0.08] focus:border-white/20 rounded-lg text-xs text-white focus:outline-none transition-colors tabular-nums"
                  />
                </div>

                {/* Goal */}
                <div className="space-y-1.5">
                  <label className="block text-[11px] font-medium text-zinc-400">
                    Fitness Goal
                  </label>
                  <select
                    value={normalizeGoal(personalInfo.fitnessGoal)}
                    onChange={(e) =>
                      setPersonalInfo({
                        ...personalInfo,
                        fitnessGoal: e.target.value,
                      })
                    }
                    className="w-full px-3.5 py-2.5 bg-[#090d14] border border-white/[0.08] focus:border-white/20 rounded-lg text-xs text-white focus:outline-none transition-colors"
                  >
                    <option value="Fat Loss">
                      Fat Loss & Toning
                    </option>
                    <option value="Muscle Hypertrophy">
                      Muscle Hypertrophy & Sculpting
                    </option>
                    <option value="Strength">
                      Strength Development
                    </option>
                    <option value="Endurance">
                      Cardio & Endurance
                    </option>
                    <option value="Rehabilitation">
                      Posture & Rehabilitation
                    </option>
                  </select>
                </div>
              </div>
            </div>
          </>
        )}

        {userRole === "pt" && (
          <>
            <div className="border-t border-white/[0.08] my-4" />
            <div className="space-y-3">
              <h4 className="text-xs font-semibold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                <Award className="w-4 h-4" />
                Trainer Expertise & Certifications
              </h4>
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="block text-[11px] font-medium text-zinc-400">
                    Specialization Area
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
                    className="w-full px-3.5 py-2.5 bg-[#090d14] border border-white/[0.08] focus:border-white/20 rounded-lg text-xs text-white focus:outline-none transition-colors"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-[11px] font-medium text-zinc-400">
                    Certifications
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
                    className="w-full px-3.5 py-2.5 bg-[#090d14] border border-white/[0.08] focus:border-white/20 rounded-lg text-xs text-white focus:outline-none transition-colors"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-[11px] font-medium text-zinc-400">
                    Bio / Summary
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
                    className="w-full px-3.5 py-2.5 bg-[#090d14] border border-white/[0.08] focus:border-white/20 rounded-lg text-xs text-white focus:outline-none transition-colors resize-none"
                  />
                </div>
              </div>
            </div>
          </>
        )}

        {/* Actions */}
        <div className="flex justify-end gap-3 pt-4 border-t border-white/[0.08]">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 bg-[#090d14] border border-white/[0.08] hover:bg-white/[0.06] text-zinc-300 font-medium text-xs rounded-lg transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSavingProfile}
            className="px-5 py-2 bg-zinc-100 hover:bg-white disabled:opacity-50 disabled:cursor-not-allowed text-zinc-950 font-semibold text-xs rounded-lg shadow-xs transition-all cursor-pointer"
          >
            {isSavingProfile ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </form>
    </div>
  );
}
