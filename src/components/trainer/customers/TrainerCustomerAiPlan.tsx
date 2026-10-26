"use client";

import React, { useState, useEffect } from "react";
import {
  Sparkles,
  AlertTriangle,
  Flame,
  Dumbbell,
  ShieldCheck,
  CheckCircle2,
  Calendar,
  Save,
  RotateCcw,
  Loader2,
  Info,
  Clock,
  HeartPulse,
  Play,
  Video,
  ExternalLink,
  X,
  Target,
  Layers,
  PackageCheck,
  CalendarCheck,
} from "lucide-react";
import { toast } from "@/lib/toast";

import { OPage } from "@/components/ops/kit";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { useId } from "../useId";
import { findCustomer } from "@/lib/mock/trainer";
import { authFetch } from "@/app/AuthProvider";
import {
  ExerciseVideoPlayer,
  ExerciseTechnicalGuidance,
} from "@/components/shared/ExerciseComponents";

const getApiUrl = (path: string) => {
  const base =
    process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000";
  const cleanBase = base.replace(/\/api\/?$/, "");
  return `${cleanBase}/api${path.startsWith("/") ? path : `/${path}`}`;
};

export interface SetDetailItem {
  setNumber: number;
  reps: number | string;
  weightKg: number;
  note?: string;
}

interface ExerciseItem {
  exerciseId: string;
  exerciseName: string;
  muscleGroup: string;
  targetSets: number;
  targetReps: string;
  targetWeightKg?: number;
  restSeconds?: number;
  notes?: string;
  videoUrl?: string;
  instruction?: string;
  setDetails?: SetDetailItem[];
}

interface DaySchedule {
  dayOfWeek: number;
  dayTitle: string;
  exercises: ExerciseItem[];
}

export interface AvailableDayItem {
  dayOfWeek: number;
  dayLabel: string;
  timeRange: string;
}

export interface ActivePackageItem {
  cpkgId: string;
  packageName: string;
  packageType: string;
  durationDays: number;
  totalSessions: number;
  remainingSessions: number;
  packageWeeks: number;
  status: string;
  startDate?: string;
  endDate?: string;
}

interface CustomerProfile {
  customerId: string;
  fullName: string;
  gender: string;
  age: number;
  weightKg: number;
  heightCm: number;
  bmi: number;
  bodyFatPercentage?: number;
  healthNotes?: string;
  customerGoal?: string;
  customerGoalLabel?: string;
  rawGoalText?: string;
  targetWeightKg?: number;
  hasAssessment?: boolean;
  availableDays: AvailableDayItem[];
  activePackage?: ActivePackageItem;
  recommendedDurationWeeks?: number;
  recommendedDurationReason?: string;
}

interface AiResponseData {
  success: boolean;
  message: string;
  customerSummary: {
    customerId: string;
    fullName: string;
    gender: string;
    age?: number;
    weightKg?: number;
    heightCm?: number;
    bmi?: number;
    bodyFatPercentage?: number;
    healthNotes?: string;
    availableDays?: AvailableDayItem[];
    activePackage?: ActivePackageItem;
    recommendedDurationWeeks?: number;
    recommendedDurationReason?: string;
  };
  aiInsights: {
    strategy: string;
    estimatedCaloriesBurnPerSession?: number;
    recoveryAdvice: string;
    safetyCautions: string[];
  };
  suggestedPlan: {
    planName: string;
    goal: string;
    durationWeeks: number;
    daysPerWeek: number;
    isAiGenerated: boolean;
    schedule: DaySchedule[];
  };
}

/**
 * Chuẩn hóa và làm giàu ghi chú hướng dẫn từng hiệp tập,
 * tránh lặp lại tên giai đoạn cộc lốc ("Khởi động", "Tăng tải")
 * và đảm bảo nội dung chuyên nghiệp, dễ hiểu cho cả HLV lẫn học viên.
 */
function getEnrichedSetNote(
  note?: string,
  isWarmup?: boolean,
  isMain?: boolean
): string {
  if (note && note.trim().length > 12) {
    return note.trim();
  }
  const clean = (note || "").toLowerCase().trim();
  if (isWarmup || clean.includes("khởi động")) {
    return "Khởi động khớp & làm quen biên độ chuyển động";
  }
  if (clean.includes("nặng") || clean.includes("top")) {
    return "Hiệp tải trọng nặng nhất (Top Set), tập trung cao độ";
  }
  if (isMain || clean.includes("chính")) {
    return "Hiệp tải trọng chính, giữ form chuẩn và cảm nhận cơ đích";
  }
  return "Tăng tải vừa sức, chuẩn bị cho hiệp chính";
}

export function TrainerCustomerAiPlan() {
  const rawId = useId();
  const id = rawId ? rawId.replace(/^\$/, "") : "";
  const c = findCustomer(id);

  // Tham số cấu hình gửi cho AI
  const [goal, setGoal] = useState<string>("FAT_LOSS");
  const [durationWeeks, setDurationWeeks] = useState<number>(4);
  const [daysPerWeek, setDaysPerWeek] = useState<number>(4);
  const [focusMuscleGroup, setFocusMuscleGroup] = useState<string>("");
  const [customNotes, setCustomNotes] = useState<string>("");

  // Trạng thái AI & Lịch rảnh
  const [customerProfile, setCustomerProfile] = useState<CustomerProfile | null>(null);
  const [loadingProfile, setLoadingProfile] = useState<boolean>(true);
  const [loading, setLoading] = useState<boolean>(false);
  const [saving, setSaving] = useState<boolean>(false);
  const [aiResult, setAiResult] = useState<AiResponseData | null>(null);
  const [activeDayIndex, setActiveDayIndex] = useState<number>(0);
  const [selectedExerciseForVideo, setSelectedExerciseForVideo] =
    useState<ExerciseItem | null>(null);

  // Tải thông tin hồ sơ và lịch rảnh của học viên
  useEffect(() => {
    if (!id) return;
    let isMounted = true;
    async function fetchCustomerProfile() {
      try {
        setLoadingProfile(true);
        const res = await authFetch(getApiUrl(`/trainers/customers/${id}/ai-profile`));
        if (res.ok) {
          const data: CustomerProfile = await res.json();
          if (isMounted) {
            setCustomerProfile(data);
            if (data.customerGoal) {
              // Tự động gán mục tiêu đã khai báo từ khảo sát / thể trạng của học viên
              setGoal(data.customerGoal);
            }
            if (data.activePackage && data.activePackage.packageWeeks) {
              // Tự động gán thời lượng chuẩn xác theo gói tập học viên đã mua
              setDurationWeeks(data.activePackage.packageWeeks);
            } else if (data.recommendedDurationWeeks) {
              // Hoặc gán theo đề xuất khoa học theo mục tiêu
              setDurationWeeks(data.recommendedDurationWeeks);
            }
            if (data.availableDays && data.availableDays.length > 0) {
              // Tự động gán tần suất khớp 100% với số ngày rảnh của học viên
              setDaysPerWeek(Math.min(Math.max(data.availableDays.length, 2), 6));
            }
          }
        }
      } catch (err) {
        console.error("Lỗi khi tải lịch rảnh học viên:", err);
      } finally {
        if (isMounted) setLoadingProfile(false);
      }
    }
    fetchCustomerProfile();
    return () => {
      isMounted = false;
    };
  }, [id]);

  // Hàm gọi Google Gemini AI phân tích hồ sơ
  const handleGeneratePlan = async () => {
    if (!id) {
      toast.error("Không tìm thấy mã học viên hợp lệ.");
      return;
    }

    setLoading(true);
    try {
      const res = await authFetch(
        getApiUrl(`/trainers/customers/${id}/ai-suggest-plan`),
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            goal,
            durationWeeks: Number(durationWeeks),
            daysPerWeek: Number(daysPerWeek),
            focusMuscleGroup: focusMuscleGroup || undefined,
            customNotes: customNotes || undefined,
          }),
        }
      );

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(
          errorData.message || "Không thể kết nối đến AI Copilot Server."
        );
      }

      const data: AiResponseData = await res.json();
      setAiResult(data);
      setActiveDayIndex(0);
      toast.success("Google Gemini AI đã phân tích hồ sơ và sinh giáo án thành công!");
    } catch (err: unknown) {
      let msg =
        err instanceof Error ? err.message : "Đã xảy ra lỗi khi gọi AI.";
      if (msg === "Internal server error") {
        msg = "Máy chủ AI đang bận hoặc quá tải. Vui lòng bấm thử lại sau giây lát.";
      }
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  // Hàm lưu và kích hoạt giáo án
  const handleSavePlan = async (activateImmediately: boolean) => {
    if (!aiResult) return;
    if (!id) {
      toast.error("Không tìm thấy mã học viên hợp lệ.");
      return;
    }
    setSaving(true);
    try {
      const res = await authFetch(
        getApiUrl(`/trainers/customers/${id}/save-ai-plan`),
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            planName: aiResult.suggestedPlan.planName,
            goal: aiResult.suggestedPlan.goal,
            durationWeeks: aiResult.suggestedPlan.durationWeeks,
            activateImmediately,
            schedule: aiResult.suggestedPlan.schedule.map((day) => ({
              dayOfWeek: day.dayOfWeek,
              exercises: day.exercises.map((ex) => ({
                exerciseId: ex.exerciseId,
                targetSets: ex.targetSets,
                targetReps: ex.targetReps,
                targetWeightKg: ex.targetWeightKg,
                restSeconds: ex.restSeconds,
              })),
            })),
          }),
        }
      );

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.message || "Lỗi khi lưu giáo án.");
      }

      toast.success(
        activateImmediately
          ? "Đã lưu và kích hoạt giáo án thành công cho học viên!"
          : "Đã lưu giáo án vào danh sách bản nháp (Draft)!"
      );
    } catch (err: unknown) {
      let msg =
        err instanceof Error ? err.message : "Lỗi khi lưu giáo án.";
      if (msg === "Internal server error") {
        msg = "Máy chủ lưu trữ đang bận. Vui lòng thử lại sau giây lát.";
      }
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  return (
    <OPage
      area="trainer"
      title="Trợ Lý AI Đề Xuất Giáo Án (AI Copilot Workout Planner)"
      parent={{
        label: aiResult?.customerSummary?.fullName || c.name || "Hồ sơ học viên",
        to: `/trainer/customers/${id}`,
      }}
    >
      {/* Header tổng quan lộ trình */}
      <div className="flex items-center justify-between gap-4 rounded-xl border border-white/[0.08] bg-[#111622] px-5 py-4">
        <div>
          <h2 className="font-semibold text-white text-sm tracking-tight flex items-center gap-2">
            Thiết Kế Giáo Án Cá Nhân Hóa
          </h2>
          <p className="text-zinc-400 text-xs mt-0.5">
            Tổng hợp thể trạng, tiền sử chấn thương và mục tiêu học viên để tối ưu hóa lộ trình tập luyện.
          </p>
        </div>
        <div className="hidden sm:flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-md bg-white/[0.04] border border-white/[0.08] px-2.5 py-1 text-xs text-zinc-300">
            <ShieldCheck className="size-3.5 text-emerald-400" />
            Kiểm soát chấn thương
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-2 items-start">
        {/* CỘT TRÁI: BẢNG THIẾT LẬP THAM SỐ (4 CỘT) */}
        <div className="lg:col-span-4 min-w-0 lg:sticky lg:top-4 lg:self-start lg:max-h-[calc(100vh-2rem)] lg:overflow-y-auto pr-1 flex flex-col gap-5">
          <div className="card-surface p-5 bg-[#111622] border border-white/[0.08] rounded-xl flex flex-col gap-4">
            <div className="flex items-center gap-2 border-b border-white/[0.08] pb-3">
              <Dumbbell className="size-4 text-emerald-400" />
              <h3 className="font-semibold text-white text-xs">Thiết Lập Lộ Trình</h3>
            </div>

            {/* 1. Mục tiêu từ Khảo sát / Thể trạng Học viên */}
            <div className="p-3.5 rounded-xl bg-[#090d14] border border-white/[0.08] flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Target className="size-3.5" /> Mục tiêu rèn luyện
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 font-medium">
                  {customerProfile?.hasAssessment ? "Từ khảo sát" : "Tự động trích xuất"}
                </span>
              </div>
              <div className="text-sm font-bold text-white">
                {customerProfile?.customerGoalLabel || "Giảm Mỡ & Săn Chắc (Fat Loss)"}
              </div>
              {customerProfile?.rawGoalText ? (
                <p className="text-[11px] text-zinc-300 italic">
                  Khảo sát: &ldquo;{customerProfile.rawGoalText}&rdquo;
                  {customerProfile.targetWeightKg && (
                    <span className="text-emerald-400 font-medium">
                      {" "}
                      • Kỳ vọng: {customerProfile.targetWeightKg} kg
                    </span>
                  )}
                </p>
              ) : (
                <p className="text-[11px] text-zinc-400">
                  (Đã tự động trích xuất dựa trên hồ sơ &amp; thể trạng của học viên)
                </p>
              )}
              <div className="mt-1 pt-2 border-t border-white/[0.06] flex items-center justify-between gap-2">
                <span className="text-[10px] text-zinc-400 shrink-0">Thay đổi nếu cần:</span>
                <select
                  value={goal}
                  onChange={(e) => setGoal(e.target.value)}
                  className="w-full rounded-lg border border-white/[0.08] bg-[#111622] px-2.5 py-1 text-xs text-white focus:border-white/20 focus:outline-none"
                >
                  <option value="FAT_LOSS">Giảm mỡ & săn chắc (Fat Loss)</option>
                  <option value="MUSCLE_GAIN">Tăng cơ & phì đại (Hypertrophy)</option>
                  <option value="STRENGTH">Tăng sức mạnh cực đại (Strength)</option>
                  <option value="GENERAL_FITNESS">Thể lực & sức khỏe toàn diện</option>
                </select>
              </div>
            </div>

            {/* 2. Gói Tập & Thời Lượng Giáo Án */}
            <div className="p-3.5 rounded-xl bg-[#090d14] border border-white/[0.08] flex flex-col gap-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
                  <PackageCheck className="size-3.5" /> Gói tập &amp; Thời lượng
                </span>
                {customerProfile?.activePackage && (
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-medium">
                    {customerProfile.activePackage.status === "ACTIVE" ? "Đang hiệu lực" : "Chờ kích hoạt"}
                  </span>
                )}
              </div>

              {customerProfile?.activePackage ? (
                <div className="space-y-1 rounded-lg bg-[#111622] p-2.5 border border-white/[0.04]">
                  <div className="text-xs font-bold text-white flex items-center justify-between">
                    <span>{customerProfile.activePackage.packageName}</span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-white/[0.05] text-zinc-400">
                      {customerProfile.activePackage.packageType}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-[11px] text-zinc-400 flex-wrap">
                    <span>Tổng: <strong className="text-zinc-200">{customerProfile.activePackage.totalSessions} buổi</strong></span>
                    <span>•</span>
                    <span>Còn lại: <strong className="text-emerald-400 font-semibold">{customerProfile.activePackage.remainingSessions} buổi</strong></span>
                    <span>•</span>
                    <span>Thời hạn: <strong className="text-zinc-200">{customerProfile.activePackage.durationDays} ngày</strong></span>
                  </div>
                  <div className="text-[11px] text-emerald-400 font-medium pt-0.5 flex items-center gap-1">
                    <span>✓ Thời lượng theo gói mua:</span>
                    <strong>{customerProfile.activePackage.packageWeeks} tuần</strong>
                  </div>
                </div>
              ) : (
                <div className="text-[11px] text-zinc-400 italic">
                  Chưa ghi nhận gói tập PT hoạt động. Đang áp dụng thời lượng theo đề xuất khoa học.
                </div>
              )}

              {/* Gợi ý đề xuất thời lượng sinh học */}
              {customerProfile?.recommendedDurationWeeks && (
                <div className="p-2.5 rounded-lg bg-blue-500/10 border border-blue-500/20 text-[11px] text-zinc-300 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-blue-400 flex items-center gap-1">
                      <Info className="size-3" /> Đề xuất tối ưu: {customerProfile.recommendedDurationWeeks} tuần
                    </span>
                    {durationWeeks !== customerProfile.recommendedDurationWeeks && (
                      <button
                        type="button"
                        onClick={() => setDurationWeeks(customerProfile.recommendedDurationWeeks!)}
                        className="text-[10px] text-blue-400 hover:text-blue-300 underline font-medium cursor-pointer"
                      >
                        Áp dụng đề xuất
                      </button>
                    )}
                  </div>
                  <p className="text-[10px] text-zinc-400 leading-tight">
                    {customerProfile.recommendedDurationReason}
                  </p>
                </div>
              )}

              {/* Dropdown chọn thời lượng giáo án */}
              <div className="space-y-1 pt-1">
                <div className="flex items-center justify-between text-xs">
                  <label className="font-medium text-zinc-300">Thời lượng giáo án</label>
                  <span className="text-[10px] text-zinc-500">Số tuần</span>
                </div>
                <select
                  value={durationWeeks}
                  onChange={(e) => setDurationWeeks(Number(e.target.value))}
                  className="w-full rounded-lg border border-white/[0.08] bg-[#111622] px-3 py-2 text-xs text-white focus:border-white/20 focus:outline-none"
                >
                  {customerProfile?.activePackage && (
                    <option value={customerProfile.activePackage.packageWeeks}>
                      {customerProfile.activePackage.packageWeeks} Tuần (Theo gói {customerProfile.activePackage.packageName})
                    </option>
                  )}
                  {customerProfile?.recommendedDurationWeeks &&
                    customerProfile.recommendedDurationWeeks !== customerProfile?.activePackage?.packageWeeks && (
                      <option value={customerProfile.recommendedDurationWeeks}>
                        {customerProfile.recommendedDurationWeeks} Tuần (Đề xuất tối ưu theo mục tiêu)
                      </option>
                  )}
                  <option value={4}>4 Tuần (Chu kỳ làm quen 1 tháng)</option>
                  <option value={6}>6 Tuần (Chu kỳ thích ứng 1.5 tháng)</option>
                  <option value={8}>8 Tuần (Chu kỳ chuyển hóa 2 tháng)</option>
                  <option value={12}>12 Tuần (Chu kỳ phát triển 3 tháng)</option>
                </select>
              </div>
            </div>

            {/* 3. Lịch Rảnh & Tần Suất Xếp Lịch */}
            <div className="p-3.5 rounded-xl bg-[#090d14] border border-white/[0.08] flex flex-col gap-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                  <CalendarCheck className="size-3.5" /> Lịch rảnh của học viên
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/[0.04] text-zinc-400 border border-white/[0.08]">
                  {loadingProfile
                    ? "Đang tải..."
                    : customerProfile?.availableDays && customerProfile.availableDays.length > 0
                    ? `${customerProfile.availableDays.length} ngày rảnh`
                    : "Chưa setup"}
                </span>
              </div>

              {/* Danh sách các ca rảnh */}
              {customerProfile?.availableDays && customerProfile.availableDays.length > 0 ? (
                <div className="space-y-1.5">
                  <div className="flex flex-wrap gap-1.5">
                    {customerProfile.availableDays.map((d, idx) => (
                      <div
                        key={idx}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#111622] border border-white/[0.08] text-[11px]"
                      >
                        <span className="font-bold text-emerald-400">{d.dayLabel}</span>
                        <span className="text-zinc-400 text-[10px]">{d.timeRange}</span>
                      </div>
                    ))}
                  </div>
                  <p className="text-[10px] text-zinc-400 pt-0.5">
                    ✓ Giáo án sẽ tự động xếp vào đúng các ngày rảnh này.
                  </p>
                </div>
              ) : (
                <div className="text-[11px] text-zinc-400 italic">
                  Học viên chưa cài lịch rảnh cố định. Giáo án sẽ phân bổ cách ngày chuẩn (Thứ 2, 4, 6...).
                </div>
              )}

              {/* Chọn tần suất buổi tập */}
              <div className="space-y-1 pt-1">
                <div className="flex items-center justify-between text-xs">
                  <label className="font-medium text-zinc-300">Tần suất tập luyện</label>
                  <span className="text-[10px] text-zinc-500">Số buổi/tuần</span>
                </div>
                <select
                  value={daysPerWeek}
                  onChange={(e) => setDaysPerWeek(Number(e.target.value))}
                  className="w-full rounded-lg border border-white/[0.08] bg-[#111622] px-3 py-2 text-xs text-white focus:border-white/20 focus:outline-none"
                >
                  {customerProfile?.availableDays && customerProfile.availableDays.length > 0 ? (
                    <>
                      <option value={customerProfile.availableDays.length}>
                        {customerProfile.availableDays.length} buổi/tuần (Khớp 100% lịch rảnh: {customerProfile.availableDays.map(d => d.dayLabel).join(', ')})
                      </option>
                      {[2, 3, 4, 5, 6].filter(n => n !== customerProfile.availableDays.length).map(n => (
                        <option key={n} value={n}>
                          {n} buổi/tuần {n < customerProfile.availableDays.length ? "(Chọn lọc ngày rảnh)" : "(Bổ sung thêm ngày)"}
                        </option>
                      ))}
                    </>
                  ) : (
                    <>
                      <option value={2}>2 buổi/tuần</option>
                      <option value={3}>3 buổi/tuần (Chuẩn)</option>
                      <option value={4}>4 buổi/tuần (Nâng cao)</option>
                      <option value={5}>5 buổi/tuần</option>
                      <option value={6}>6 buổi/tuần</option>
                    </>
                  )}
                </select>
              </div>
            </div>

            {/* Vùng cơ ưu tiên */}
            <div>
              <label className="text-xs font-medium text-zinc-300">
                Nhóm cơ ưu tiên (Tùy chọn)
              </label>
              <Input
                placeholder="VD: Cơ ngực trên, Lưng xô, Cơ đùi sau..."
                value={focusMuscleGroup}
                onChange={(e) => setFocusMuscleGroup(e.target.value)}
                className="mt-1.5 bg-[#090d14] text-xs border-white/[0.08] rounded-lg"
              />
            </div>

            {/* Ghi chú riêng */}
            <div>
              <label className="text-xs font-medium text-zinc-300">
                Ghi chú thêm từ Huấn luyện viên
              </label>
              <Textarea
                rows={3}
                placeholder="VD: Học viên từng đau gối khi squat, thích tập tạ đơn hơn máy..."
                value={customNotes}
                onChange={(e) => setCustomNotes(e.target.value)}
                className="mt-1.5 bg-[#090d14] text-xs border-white/[0.08] rounded-lg"
              />
            </div>

            {/* Nút Khởi Tạo Đề Xuất */}
            <Button
              onClick={handleGeneratePlan}
              disabled={loading}
              className="mt-2 w-full bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold py-2.5 rounded-lg text-xs shadow-xs cursor-pointer transition-all"
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 size-4 animate-spin" />
                  Đang Thiết Kế Lộ Trình...
                </>
              ) : (
                <>
                  <Dumbbell className="mr-2 size-4 text-zinc-950" />
                  Khởi Tạo Giáo Án Đề Xuất
                </>
              )}
            </Button>
          </div>
        </div>

        {/* CỘT PHẢI: KẾT QUẢ ĐỀ XUẤT & KHUNG GIÁO ÁN CHI TIẾT */}
        <div className="lg:col-span-8 min-w-0 flex flex-col gap-5">
          {!aiResult && !loading && (
            <div className="card-surface p-12 bg-[#111622] border border-dashed border-white/[0.08] rounded-xl flex flex-col items-center justify-center text-center">
              <div className="size-14 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 mb-3">
                <Dumbbell className="size-6" />
              </div>
              <h3 className="font-semibold text-white text-sm">
                Chưa có bản thảo giáo án
              </h3>
              <p className="mt-1.5 text-xs text-zinc-400 max-w-md">
                Kiểm tra thông số mục tiêu thể trạng của học viên ở bảng bên trái và nhấn{" "}
                <span className="text-emerald-400 font-medium">
                  &quot;Khởi Tạo Giáo Án Đề Xuất&quot;
                </span>{" "}
                để hệ thống xây dựng lộ trình từng hiệp và mức tạ chi tiết.
              </p>
            </div>
          )}

          {loading && (
            <div className="card-surface p-12 bg-[#111622] border border-white/[0.08] rounded-xl flex flex-col items-center justify-center text-center">
              <Loader2 className="size-8 animate-spin text-emerald-400 mb-3" />
              <h3 className="font-semibold text-white text-sm">
                Đang Tính Toán &amp; Thiết Kế Giáo Án Chi Tiết...
              </h3>
              <p className="mt-2 text-xs text-zinc-400 max-w-md">
                Đang đối chiếu chỉ số BMI, phân tích nguy cơ chấn thương và ánh xạ vào kho bài tập OmniGym...
              </p>
            </div>
          )}

          {aiResult && !loading && (
            <>
              {/* Thẻ Phân tích Sinh trắc & Chỉ số */}
              <div className="card-surface p-5 bg-[#111622] border border-white/[0.08] rounded-xl flex flex-col gap-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] pb-3">
                  <div>
                    <h3 className="font-semibold text-white text-xs flex items-center gap-2">
                      <HeartPulse className="size-4 text-emerald-400" />
                      Phân Tích Thể Trạng: {aiResult.customerSummary.fullName}
                    </h3>
                    <div className="flex flex-wrap items-center gap-3 mt-1.5 text-[11px] text-zinc-400 tabular-nums">
                      <span>Tuổi: <strong className="text-zinc-200">{aiResult.customerSummary.age || 25}</strong></span>
                      <span>Chiều cao: <strong className="text-zinc-200">{aiResult.customerSummary.heightCm || 170} cm</strong></span>
                      <span>Cân nặng: <strong className="text-zinc-200">{aiResult.customerSummary.weightKg || 70} kg</strong></span>
                      <span>BMI: <strong className="text-emerald-400">{aiResult.customerSummary.bmi || 24.2}</strong></span>
                      {aiResult.customerSummary.bodyFatPercentage && (
                        <span>Mỡ (Fat): <strong className="text-emerald-400">{aiResult.customerSummary.bodyFatPercentage}%</strong></span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {aiResult.customerSummary.activePackage && (
                      <span className="flex items-center gap-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 text-xs font-medium text-emerald-400">
                        <PackageCheck className="size-3.5" />
                        {aiResult.customerSummary.activePackage.packageName} ({aiResult.customerSummary.activePackage.packageWeeks} tuần)
                      </span>
                    )}
                    <span className="flex items-center gap-1 rounded-full bg-orange-500/10 border border-orange-500/20 px-2.5 py-1 text-xs font-medium text-orange-400 tabular-nums">
                      <Flame className="size-3.5" />
                      {aiResult.aiInsights.estimatedCaloriesBurnPerSession || 350} kcal/buổi
                    </span>
                  </div>
                </div>

                {/* Cảnh báo an toàn chấn thương */}
                {aiResult.aiInsights.safetyCautions && aiResult.aiInsights.safetyCautions.length > 0 && (
                  <div className="rounded-lg border border-amber-500/20 bg-amber-500/10 p-3.5 text-xs">
                    <div className="flex items-center gap-2 font-semibold text-amber-300">
                      <AlertTriangle className="size-4 shrink-0" />
                      Cảnh Báo An Toàn & Phòng Tránh Chấn Thương
                    </div>
                    <ul className="mt-2 list-disc list-inside space-y-1 text-zinc-300 pl-1 text-[11px]">
                      {aiResult.aiInsights.safetyCautions.map((caution, idx) => (
                        <li key={idx}>{caution}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Chiến lược & Lời khuyên dinh dưỡng */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                  <div className="rounded-lg bg-[#090d14] border border-white/[0.08] p-3">
                    <span className="font-medium text-emerald-400 flex items-center gap-1.5 mb-1">
                      <ShieldCheck className="size-3.5" />
                      Chiến Lược Rèn Luyện
                    </span>
                    <p className="text-zinc-300 text-[11px] leading-relaxed">
                      {aiResult.aiInsights.strategy}
                    </p>
                  </div>

                  <div className="rounded-lg bg-[#090d14] border border-white/[0.08] p-3">
                    <span className="font-medium text-emerald-400 flex items-center gap-1.5 mb-1">
                      <Info className="size-3.5" />
                      Dinh Dưỡng & Phục Hồi
                    </span>
                    <p className="text-zinc-300 text-[11px] leading-relaxed">
                      {aiResult.aiInsights.recoveryAdvice}
                    </p>
                  </div>
                </div>
              </div>

              {/* KHUNG LỊCH TẬP CHI TIẾT THEO NGÀY */}
              <div className="card-surface p-5 bg-[#111622] border border-white/[0.08] rounded-xl flex flex-col gap-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] pb-3">
                  <div className="flex items-center gap-2">
                    <Calendar className="size-4 text-emerald-400" />
                    <h3 className="font-semibold text-white text-xs">
                      {aiResult.suggestedPlan.planName}
                    </h3>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-white/[0.05] text-zinc-300 border border-white/[0.08]">
                      <Clock className="size-3 text-emerald-400" />
                      {aiResult.suggestedPlan.durationWeeks} tuần • {aiResult.suggestedPlan.daysPerWeek} buổi/tuần
                    </span>
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                      Lộ trình đề xuất
                    </span>
                  </div>
                </div>

                {/* Tab chọn ngày (Hỗ trợ vuốt ngang mượt mà trên mobile) */}
                <div className="flex gap-2 overflow-x-auto pb-1.5 sm:flex-wrap sm:pb-0 scrollbar-none snap-x">
                  {aiResult.suggestedPlan.schedule.map((day, idx) => (
                    <button
                      key={idx}
                      onClick={() => setActiveDayIndex(idx)}
                      className={cn(
                        "px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer shrink-0 snap-start",
                        activeDayIndex === idx
                          ? "bg-emerald-500 text-zinc-950 font-semibold shadow-xs"
                          : "bg-[#090d14] text-zinc-400 hover:text-white border border-white/[0.08]"
                      )}
                    >
                      {day.dayTitle.split(":")[0] || `Buổi ${idx + 1}`}
                    </button>
                  ))}
                </div>

                {/* Danh sách bài tập của ngày đang chọn dạng Card hiện đại */}
                {aiResult.suggestedPlan.schedule[activeDayIndex] && (
                  <div className="flex flex-col gap-3.5">
                    <div className="flex items-center justify-between">
                      <div className="text-xs font-semibold text-emerald-400 flex items-center gap-1.5">
                        <Dumbbell className="size-3.5" />
                        {aiResult.suggestedPlan.schedule[activeDayIndex].dayTitle}
                      </div>
                      <span className="text-[11px] text-zinc-400">
                        {aiResult.suggestedPlan.schedule[activeDayIndex].exercises.length} bài tập
                      </span>
                    </div>

                    <div className="space-y-3.5">
                      {aiResult.suggestedPlan.schedule[activeDayIndex].exercises.map(
                        (ex, eIdx) => (
                          <div
                            key={eIdx}
                            className="rounded-xl bg-[#090d14] border border-white/[0.08] overflow-hidden transition-all hover:border-white/[0.14]"
                          >
                            {/* Card Header: Tên bài tập, Nhóm cơ, Nghỉ, Nút Video */}
                            <div className="p-3.5 bg-[#111622]/70 border-b border-white/[0.06] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                              <div className="flex items-start sm:items-center gap-3 min-w-0">
                                <span className="flex items-center justify-center size-7 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-bold text-xs shrink-0 mt-0.5 sm:mt-0">
                                  {String(eIdx + 1).padStart(2, "0")}
                                </span>
                                <div>
                                  <div className="flex items-center gap-2 flex-wrap">
                                    <h4 className="font-bold text-xs sm:text-sm text-white">
                                      {ex.exerciseName}
                                    </h4>
                                    <span className="px-2 py-0.5 rounded-md text-[10px] font-medium bg-white/[0.05] text-zinc-300 border border-white/[0.08]">
                                      {ex.muscleGroup}
                                    </span>
                                  </div>
                                  <div className="flex items-center gap-2.5 mt-1 text-[11px] text-zinc-400 flex-wrap">
                                    <span className="flex items-center gap-1">
                                      <Clock className="size-3 text-zinc-500" />
                                      Nghỉ: <strong className="text-zinc-300 font-medium">{ex.restSeconds || 60}s</strong>
                                    </span>
                                    <span>•</span>
                                    <span>
                                      Tổng: <strong className="text-emerald-400 font-medium">{ex.targetSets} hiệp</strong>
                                    </span>
                                  </div>
                                </div>
                              </div>

                              {/* Nút xem video thị phạm */}
                              {ex.videoUrl ? (
                                <div className="flex items-center gap-1.5 self-start sm:self-auto shrink-0">
                                  <button
                                    type="button"
                                    onClick={() => setSelectedExerciseForVideo(ex)}
                                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 hover:bg-emerald-500/20 transition cursor-pointer whitespace-nowrap shrink-0"
                                  >
                                    <Play className="size-3 fill-emerald-400 text-emerald-400 shrink-0" />
                                    <span className="whitespace-nowrap">Kỹ thuật động tác</span>
                                  </button>
                                  <a
                                    href={ex.videoUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="p-1.5 rounded-lg text-zinc-400 hover:text-emerald-400 hover:bg-white/[0.04] transition shrink-0"
                                    title="Mở link video"
                                  >
                                    <ExternalLink className="size-3 shrink-0" />
                                  </a>
                                </div>
                              ) : (
                                <span className="text-[11px] text-zinc-500 italic self-start sm:self-auto shrink-0 whitespace-nowrap">
                                  Chưa có video
                                </span>
                              )}
                            </div>

                            {/* Desktop View: Bảng chi tiết từng hiệp (Set-by-Set) */}
                            <div className="hidden sm:block overflow-x-auto scrollbar-thin">
                              <table className="w-full min-w-[620px] text-left text-xs table-auto">
                                <thead>
                                  <tr className="bg-[#0b101b] text-zinc-400 uppercase text-[10px] font-semibold tracking-wider border-b border-white/[0.04]">
                                    <th className="py-2.5 px-3.5 w-16 text-center whitespace-nowrap">Hiệp</th>
                                    <th className="py-2.5 px-3.5 w-28 whitespace-nowrap">Giai đoạn</th>
                                    <th className="py-2.5 px-3.5 w-32 text-center whitespace-nowrap">Số lần (Reps)</th>
                                    <th className="py-2.5 px-3.5 w-36 text-center whitespace-nowrap">Mức tạ đề xuất</th>
                                    <th className="py-2.5 px-3.5 min-w-[220px] whitespace-nowrap">Mục tiêu &amp; Hướng dẫn hiệp</th>
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-white/[0.04]">
                                  {ex.setDetails && ex.setDetails.length > 0 ? (
                                    ex.setDetails.map((s, sIdx) => {
                                      const isWarmup =
                                        s.note?.toLowerCase().includes("khởi động") ||
                                        (sIdx === 0 && ex.setDetails!.length > 2);
                                      const isMain =
                                        s.note?.toLowerCase().includes("chính") ||
                                        s.note?.toLowerCase().includes("nặng") ||
                                        sIdx === ex.setDetails!.length - 1;
                                      return (
                                        <tr
                                          key={sIdx}
                                          className="hover:bg-white/[0.02] transition-colors"
                                        >
                                          <td className="py-2.5 px-3.5 text-center whitespace-nowrap">
                                            <span className="inline-flex items-center justify-center size-5 rounded bg-white/[0.05] border border-white/[0.08] text-[11px] font-semibold text-zinc-200">
                                              {s.setNumber}
                                            </span>
                                          </td>
                                          <td className="py-2.5 px-3.5 whitespace-nowrap">
                                            {isWarmup ? (
                                              <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium bg-blue-500/10 text-blue-400 border border-blue-500/20 whitespace-nowrap">
                                                Khởi động
                                              </span>
                                            ) : isMain ? (
                                              <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 whitespace-nowrap">
                                                Tạ chính
                                              </span>
                                            ) : (
                                              <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium bg-amber-500/10 text-amber-400 border border-amber-500/20 whitespace-nowrap">
                                                Tăng tải
                                              </span>
                                            )}
                                          </td>
                                          <td className="py-2.5 px-3.5 text-center whitespace-nowrap">
                                            <span className="text-zinc-100 font-semibold text-xs tabular-nums">
                                              {s.reps}
                                            </span>
                                            <span className="text-zinc-500 text-[10px] ml-1">
                                              lần
                                            </span>
                                          </td>
                                          <td className="py-2.5 px-3.5 text-center whitespace-nowrap">
                                            <span className="text-amber-400 font-bold text-xs tabular-nums">
                                              {s.weightKg > 0 ? `${s.weightKg} kg` : "Bodyweight"}
                                            </span>
                                          </td>
                                          <td className="py-2.5 px-3.5 text-zinc-300 text-[11px] leading-relaxed">
                                            {getEnrichedSetNote(s.note, isWarmup, isMain)}
                                          </td>
                                        </tr>
                                      );
                                    })
                                  ) : (
                                    <tr className="hover:bg-white/[0.02]">
                                      <td className="py-2.5 px-3.5 text-center whitespace-nowrap">
                                        <span className="inline-flex items-center justify-center size-5 rounded bg-white/[0.05] text-[11px] font-semibold text-zinc-200">
                                          {ex.targetSets}
                                        </span>
                                      </td>
                                      <td className="py-2.5 px-3.5 whitespace-nowrap">
                                        <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 whitespace-nowrap">
                                          Tiêu chuẩn
                                        </span>
                                      </td>
                                      <td className="py-2.5 px-3.5 text-center font-semibold text-zinc-100 text-xs whitespace-nowrap">
                                        {ex.targetReps}
                                      </td>
                                      <td className="py-2.5 px-3.5 text-center text-amber-400 font-bold text-xs whitespace-nowrap">
                                        {ex.targetWeightKg
                                          ? `${ex.targetWeightKg} kg`
                                          : "Bodyweight"}
                                      </td>
                                      <td className="py-2.5 px-3.5 text-zinc-300 text-[11px] leading-relaxed">
                                        {ex.notes || "Kiểm soát nhịp thở, siết cơ đích"}
                                      </td>
                                    </tr>
                                  )}
                                </tbody>
                              </table>
                            </div>

                            {/* Mobile View: Danh sách hiệp tập tối ưu hiển thị trên màn hình nhỏ */}
                            <div className="block sm:hidden divide-y divide-white/[0.04] p-3 space-y-2.5">
                              {ex.setDetails && ex.setDetails.length > 0 ? (
                                ex.setDetails.map((s, sIdx) => {
                                  const isWarmup =
                                    s.note?.toLowerCase().includes("khởi động") ||
                                    (sIdx === 0 && ex.setDetails!.length > 2);
                                  const isMain =
                                    s.note?.toLowerCase().includes("chính") ||
                                    s.note?.toLowerCase().includes("nặng") ||
                                    sIdx === ex.setDetails!.length - 1;
                                  return (
                                    <div
                                      key={sIdx}
                                      className="pt-2.5 first:pt-0 flex flex-col gap-1.5"
                                    >
                                      <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                          <span className="inline-flex items-center justify-center size-5 rounded bg-white/[0.05] border border-white/[0.08] text-[11px] font-semibold text-zinc-200">
                                            {s.setNumber}
                                          </span>
                                          {isWarmup ? (
                                            <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium bg-blue-500/10 text-blue-400 border border-blue-500/20 whitespace-nowrap">
                                              Khởi động
                                            </span>
                                          ) : isMain ? (
                                            <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 whitespace-nowrap">
                                              Tạ chính
                                            </span>
                                          ) : (
                                            <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium bg-amber-500/10 text-amber-400 border border-amber-500/20 whitespace-nowrap">
                                              Tăng tải
                                            </span>
                                          )}
                                        </div>
                                        <div className="flex items-center gap-2 font-semibold text-xs tabular-nums">
                                          <span className="text-zinc-100">{s.reps} lần</span>
                                          <span className="text-zinc-600">×</span>
                                          <span className="text-amber-400 font-bold">
                                            {s.weightKg > 0 ? `${s.weightKg} kg` : "Bodyweight"}
                                          </span>
                                        </div>
                                      </div>
                                      <p className="text-[11px] text-zinc-400 pl-7 leading-relaxed">
                                        {getEnrichedSetNote(s.note, isWarmup, isMain)}
                                      </p>
                                    </div>
                                  );
                                })
                              ) : (
                                <div className="flex items-center justify-between text-xs py-1">
                                  <span className="text-zinc-300">
                                    {ex.targetSets} hiệp × {ex.targetReps}
                                  </span>
                                  <span className="text-amber-400 font-bold">
                                    {ex.targetWeightKg ? `${ex.targetWeightKg} kg` : "Bodyweight"}
                                  </span>
                                </div>
                              )}
                            </div>

                            {/* Ghi chú chung kỹ thuật của bài tập nếu có */}
                            {ex.notes && (
                              <div className="px-3.5 py-2 bg-[#0c121e] border-t border-white/[0.04] flex items-center gap-2 text-[11px] text-zinc-400">
                                <Info className="size-3 text-emerald-400 shrink-0" />
                                <span>
                                  <strong className="text-zinc-300">Lưu ý HLV:</strong> {ex.notes}
                                </span>
                              </div>
                            )}
                          </div>
                        )
                      )}
                    </div>
                  </div>
                )}

                {/* Các nút hành động lưu / kích hoạt (Tối ưu responsive mobile) */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-3 border-t border-white/[0.08] mt-2">
                  <div className="flex items-center gap-2 order-2 sm:order-1 flex-wrap">
                    <Button
                      variant="outline"
                      onClick={handleGeneratePlan}
                      disabled={loading}
                      className="flex-1 sm:flex-none text-xs border-white/[0.08] bg-[#090d14] hover:bg-white/[0.06] text-zinc-300 rounded-lg cursor-pointer h-10 sm:h-9 whitespace-nowrap shrink-0"
                    >
                      <RotateCcw className="mr-1.5 size-3.5 shrink-0" />
                      Tạo Lại Đề Xuất
                    </Button>

                    <Button
                      variant="outline"
                      onClick={() => handleSavePlan(false)}
                      disabled={saving}
                      className="flex-1 sm:flex-none text-xs border-white/[0.08] bg-[#090d14] hover:bg-white/[0.06] text-zinc-300 rounded-lg cursor-pointer h-10 sm:h-9 whitespace-nowrap shrink-0"
                    >
                      <Save className="mr-1.5 size-3.5 shrink-0" />
                      Lưu Bản Nháp
                    </Button>
                  </div>

                  <Button
                    onClick={() => handleSavePlan(true)}
                    disabled={saving}
                    className="order-1 sm:order-2 w-full sm:w-auto bg-emerald-500 hover:bg-emerald-400 font-semibold text-zinc-950 text-xs shadow-xs rounded-lg cursor-pointer h-10 sm:h-9 whitespace-nowrap shrink-0 px-4"
                  >
                    <CheckCircle2 className="mr-1.5 size-4 shrink-0" />
                    <span>Kích Hoạt Cho Học Viên</span>
                  </Button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* MODAL XEM VIDEO THỊ PHẠM BÀI TẬP */}
      {selectedExerciseForVideo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-6 overflow-y-auto overscroll-contain">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/80 backdrop-blur-sm transition-opacity overscroll-contain"
            onClick={() => setSelectedExerciseForVideo(null)}
          />

          {/* Dialog Container */}
          <div className="relative w-full max-w-3xl rounded-xl bg-[#111622] border border-white/[0.08] shadow-2xl overflow-hidden z-10 flex flex-col max-h-[92vh] sm:max-h-[90vh] my-auto overscroll-contain">
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 sm:px-6 sm:py-4 border-b border-white/[0.08] bg-[#111622] sticky top-0 z-20">
              <div className="space-y-1 pr-3">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] sm:text-[11px] font-medium bg-[#090d14] text-zinc-300 border border-white/[0.08]">
                    <Flame className="w-3 h-3 text-orange-400" />
                    {selectedExerciseForVideo.muscleGroup}
                  </span>
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] sm:text-[11px] font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    <Video className="w-3 h-3 text-emerald-400" />
                    Video Thị Phạm OmniGym
                  </span>
                </div>
                <h2 className="text-sm sm:text-lg font-bold text-white tracking-tight">
                  {selectedExerciseForVideo.exerciseName}
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setSelectedExerciseForVideo(null)}
                className="p-2 rounded-lg bg-[#090d14] hover:bg-white/[0.06] border border-white/[0.08] text-zinc-400 hover:text-white transition flex-shrink-0 cursor-pointer min-h-[36px] min-w-[36px] flex items-center justify-center"
                aria-label="Đóng"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 sm:space-y-6 overscroll-contain">
              {/* Video Player */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-semibold text-zinc-400 flex items-center gap-1.5">
                    <span>Thị phạm động tác trực quan</span>
                  </h4>
                  {selectedExerciseForVideo.videoUrl && (
                    <a
                      href={selectedExerciseForVideo.videoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-400 hover:text-emerald-300 hover:underline"
                    >
                      Mở link video <ExternalLink className="size-3" />
                    </a>
                  )}
                </div>
                <ExerciseVideoPlayer
                  videoUrl={selectedExerciseForVideo.videoUrl}
                  exerciseName={selectedExerciseForVideo.exerciseName}
                />
              </div>

              {/* Thông số đề xuất */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3 p-3 sm:p-3.5 rounded-lg bg-[#090d14] border border-white/[0.08] text-xs tabular-nums">
                <div>
                  <span className="text-zinc-500 font-medium block text-[10px] sm:text-[11px]">Nhóm cơ</span>
                  <span className="font-semibold text-white mt-0.5 block text-xs">
                    {selectedExerciseForVideo.muscleGroup}
                  </span>
                </div>
                <div>
                  <span className="text-zinc-500 font-medium block text-[10px] sm:text-[11px]">Khối lượng đề xuất</span>
                  <span className="font-semibold text-emerald-400 mt-0.5 block text-xs">
                    {selectedExerciseForVideo.targetSets} hiệp × {selectedExerciseForVideo.targetReps}
                  </span>
                </div>
                <div>
                  <span className="text-zinc-500 font-medium block text-[10px] sm:text-[11px]">Mức tạ đề xuất</span>
                  <span className="font-semibold text-amber-400 mt-0.5 block text-xs">
                    {selectedExerciseForVideo.targetWeightKg ? `${selectedExerciseForVideo.targetWeightKg} kg` : "Bodyweight"}
                  </span>
                </div>
                <div>
                  <span className="text-zinc-500 font-medium block text-[10px] sm:text-[11px]">Nghỉ giữa hiệp</span>
                  <span className="font-semibold text-zinc-300 mt-0.5 block text-xs">
                    {selectedExerciseForVideo.restSeconds || 60} giây
                  </span>
                </div>
              </div>

              {/* Lộ trình chi tiết từng hiệp (Progressive Overload / Pyramid) */}
              {selectedExerciseForVideo.setDetails && selectedExerciseForVideo.setDetails.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-xs font-semibold text-zinc-400 flex items-center gap-1.5">
                    <Layers className="w-4 h-4 text-emerald-400" />
                    <span>Chi tiết từng hiệp (Progressive Overload)</span>
                  </h4>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-2.5">
                    {selectedExerciseForVideo.setDetails.map((set, sIdx) => (
                      <div
                        key={sIdx}
                        className="p-2.5 sm:p-3 rounded-lg bg-[#090d14] border border-white/[0.08] flex flex-col gap-1"
                      >
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-bold text-emerald-400 text-xs">Hiệp {set.setNumber}</span>
                          <span className="text-[9px] sm:text-[10px] px-1.5 py-0.5 rounded bg-white/[0.04] text-zinc-400 line-clamp-1">
                            {set.note || `Hiệp ${set.setNumber}`}
                          </span>
                        </div>
                        <div className="flex items-baseline gap-1 mt-0.5 sm:mt-1">
                          <span className="text-base sm:text-lg font-black text-white">{set.reps}</span>
                          <span className="text-[10px] sm:text-xs text-zinc-400">cái (reps)</span>
                        </div>
                        <div className="text-xs font-semibold text-amber-400">
                          {set.weightKg > 0 ? `${set.weightKg} kg` : "Bodyweight"}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Hướng dẫn kỹ thuật chi tiết */}
              {selectedExerciseForVideo.instruction && (
                <div className="space-y-2 pt-1 sm:pt-2">
                  <h4 className="text-xs font-semibold text-zinc-400 flex items-center gap-1.5">
                    <Info className="w-4 h-4 text-emerald-400" />
                    <span>Hướng dẫn kỹ thuật chuyển động & Nhịp thở</span>
                  </h4>
                  <div className="p-3 sm:p-4 rounded-lg bg-[#090d14] border border-white/[0.08]">
                    <ExerciseTechnicalGuidance instruction={selectedExerciseForVideo.instruction} />
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="px-4 py-3 sm:px-6 sm:py-3.5 border-t border-white/[0.08] bg-[#111622] flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-[11px] sm:text-xs text-zinc-500">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span className="line-clamp-1">Kỹ thuật chuẩn OmniGym</span>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setSelectedExerciseForVideo(null)}
                className="text-xs border-white/[0.08] bg-[#090d14] hover:bg-white/[0.06] text-zinc-300 rounded-lg cursor-pointer"
              >
                Đóng
              </Button>
            </div>
          </div>
        </div>
      )}
    </OPage>
  );
}

// Alias tương thích cũ
export const TrainerAiPlan = TrainerCustomerAiPlan;
