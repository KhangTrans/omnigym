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
}

interface DaySchedule {
  dayOfWeek: number;
  dayTitle: string;
  exercises: ExerciseItem[];
}

interface AvailableDayItem {
  dayOfWeek: number;
  dayLabel: string;
  timeRange: string;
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
  availableDays: AvailableDayItem[];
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
            if (data.availableDays && data.availableDays.length > 0) {
              // Tự động gán tần suất phù hợp với số ngày rảnh của học viên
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
      {/* Banner AI thông minh */}
      <div className="flex items-start gap-4 rounded-xl border border-white/[0.08] bg-[#111622] p-5 text-sm">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
          <Sparkles className="size-5" />
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-white text-sm">
              Google Gemini Generative AI Engine
            </span>
            <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-medium text-emerald-400 border border-emerald-500/20">
              Live Copilot
            </span>
          </div>
          <p className="mt-1 text-zinc-400 leading-relaxed text-xs">
            Hệ thống phân tích chuyên sâu các chỉ số sinh trắc học InBody (BMI, tỷ lệ mỡ, cân nặng, chiều cao)
            và <span className="text-amber-400 font-medium">tiền sử chấn thương xương khớp</span> của học viên để tự động
            thiết kế lộ trình tập luyện cá nhân hóa, cân bằng khối lượng vận động và thời gian phục hồi cơ bắp.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-2">
        {/* CỘT TRÁI: BẢNG THIẾT LẬP THAM SỐ (4 CỘT) */}
        <div className="lg:col-span-4 flex flex-col gap-5">
          <div className="card-surface p-5 bg-[#111622] border border-white/[0.08] rounded-xl flex flex-col gap-4">
            <div className="flex items-center gap-2 border-b border-white/[0.08] pb-3">
              <Dumbbell className="size-4 text-emerald-400" />
              <h3 className="font-semibold text-white text-xs">Thiết Lập Lộ Trình</h3>
            </div>

            {/* Ghi chú Lịch rảnh của học viên */}
            <div className="px-3.5 py-2.5 bg-[#090d14] border border-white/[0.08] rounded-lg flex items-center gap-2.5 text-xs">
              <Calendar className="size-4 text-emerald-400 shrink-0" />
              <span className="text-zinc-300 text-xs">
                {loadingProfile
                  ? "Đang kiểm tra lịch rảnh của học viên..."
                  : customerProfile?.availableDays && customerProfile.availableDays.length > 0
                  ? "Giáo án đã lên theo lịch rảnh của học viên."
                  : "Học viên chưa cài lịch rảnh cố định, giáo án sẽ lên theo lịch tiêu chuẩn."}
              </span>
            </div>

            {/* Mục tiêu */}
            <div>
              <label className="text-xs font-medium text-zinc-300">
                Mục tiêu rèn luyện
              </label>
              <select
                value={goal}
                onChange={(e) => setGoal(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-white/[0.08] bg-[#090d14] px-3 py-2 text-xs text-white focus:border-white/20 focus:outline-none"
              >
                <option value="FAT_LOSS">Giảm mỡ & săn chắc (Fat Loss)</option>
                <option value="MUSCLE_GAIN">Tăng cơ & phì đại (Hypertrophy)</option>
                <option value="STRENGTH">Tăng sức mạnh cực đại (Strength)</option>
                <option value="GENERAL_FITNESS">Thể lực & sức khỏe toàn diện</option>
              </select>
            </div>

            {/* Thời lượng & Tần suất */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-zinc-300">
                  Thời lượng
                </label>
                <select
                  value={durationWeeks}
                  onChange={(e) => setDurationWeeks(Number(e.target.value))}
                  className="mt-1.5 w-full rounded-lg border border-white/[0.08] bg-[#090d14] px-3 py-2 text-xs text-white focus:border-white/20 focus:outline-none"
                >
                  <option value={4}>4 Tuần</option>
                  <option value={8}>8 Tuần</option>
                  <option value={12}>12 Tuần</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-medium text-zinc-300">
                  Tần suất/tuần
                </label>
                <select
                  value={daysPerWeek}
                  onChange={(e) => setDaysPerWeek(Number(e.target.value))}
                  className="mt-1.5 w-full rounded-lg border border-white/[0.08] bg-[#090d14] px-3 py-2 text-xs text-white focus:border-white/20 focus:outline-none"
                >
                  <option value={2}>2 buổi/tuần</option>
                  <option value={3}>3 buổi/tuần</option>
                  <option value={4}>4 buổi/tuần (Chuẩn)</option>
                  <option value={5}>5 buổi/tuần</option>
                  <option value={6}>6 buổi/tuần</option>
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

            {/* Nút Kích Hoạt AI */}
            <Button
              onClick={handleGeneratePlan}
              disabled={loading}
              className="mt-2 w-full bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold py-2.5 rounded-lg text-xs shadow-xs cursor-pointer transition-all"
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 size-4 animate-spin" />
                  Gemini AI Đang Phân Tích...
                </>
              ) : (
                <>
                  <Sparkles className="mr-2 size-4 text-zinc-950" />
                  AI Phân Tích & Sinh Giáo Án
                </>
              )}
            </Button>
          </div>
        </div>

        {/* CỘT PHẢI: KẾT QUẢ PHÂN TÍCH AI & KHUNG GIÁO ÁN (8 CỘT) */}
        <div className="lg:col-span-8 flex flex-col gap-5">
          {!aiResult && !loading && (
            <div className="card-surface p-12 bg-[#111622] border border-dashed border-white/[0.08] rounded-xl flex flex-col items-center justify-center text-center">
              <div className="size-14 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 mb-3">
                <Sparkles className="size-6" />
              </div>
              <h3 className="font-semibold text-white text-sm">
                Chưa có dữ liệu giáo án đề xuất
              </h3>
              <p className="mt-1.5 text-xs text-zinc-400 max-w-md">
                Hãy chọn các tham số mục tiêu ở bảng bên trái và nhấn{" "}
                <span className="text-emerald-400 font-medium">
                  &quot;AI Phân Tích &amp; Sinh Giáo Án&quot;
                </span>{" "}
                để Gemini AI quét thể trạng học viên và tạo khung giáo án tối ưu.
              </p>
            </div>
          )}

          {loading && (
            <div className="card-surface p-12 bg-[#111622] border border-white/[0.08] rounded-xl flex flex-col items-center justify-center text-center">
              <Loader2 className="size-8 animate-spin text-emerald-400 mb-3" />
              <h3 className="font-semibold text-white text-sm">
                Google Gemini AI Đang Xử Lý Dữ Liệu Sinh Trắc...
              </h3>
              <p className="mt-2 text-xs text-zinc-400 max-w-md">
                Đang đối chiếu chỉ số BMI, phân tích nguy cơ chấn thương và ánh xạ vào kho bài tập OmniGym...
              </p>
            </div>
          )}

          {aiResult && !loading && (
            <>
              {/* Thẻ Phân tích Sinh trắc & AI Insights */}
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
                  <StatusBadge tone="success" label="AI Generated Plan" />
                </div>

                {/* Tab chọn ngày */}
                <div className="flex flex-wrap gap-2">
                  {aiResult.suggestedPlan.schedule.map((day, idx) => (
                    <button
                      key={idx}
                      onClick={() => setActiveDayIndex(idx)}
                      className={cn(
                        "px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer",
                        activeDayIndex === idx
                          ? "bg-emerald-500 text-zinc-950 font-semibold shadow-xs"
                          : "bg-[#090d14] text-zinc-400 hover:text-white border border-white/[0.08]"
                      )}
                    >
                      {day.dayTitle.split(":")[0] || `Buổi ${idx + 1}`}
                    </button>
                  ))}
                </div>

                {/* Bảng bài tập của ngày đang chọn */}
                {aiResult.suggestedPlan.schedule[activeDayIndex] && (
                  <div className="flex flex-col gap-3">
                    <div className="text-xs font-semibold text-emerald-400">
                      {aiResult.suggestedPlan.schedule[activeDayIndex].dayTitle}
                    </div>

                    <div className="overflow-x-auto rounded-lg border border-white/[0.08]">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-[#090d14] text-zinc-400 uppercase font-medium text-[10px] border-b border-white/[0.08]">
                          <tr>
                            <th className="py-2.5 px-3">Bài tập</th>
                            <th className="py-2.5 px-3">Nhóm cơ</th>
                            <th className="py-2.5 px-3 text-center">Video thị phạm</th>
                            <th className="py-2.5 px-3 text-center">Hiệp (Sets)</th>
                            <th className="py-2.5 px-3 text-center">Số lần (Reps)</th>
                            <th className="py-2.5 px-3 text-center">Mức tạ đề xuất</th>
                            <th className="py-2.5 px-3 text-center">Nghỉ (s)</th>
                            <th className="py-2.5 px-3">Ghi chú</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/[0.06] bg-[#111622]">
                          {aiResult.suggestedPlan.schedule[activeDayIndex].exercises.map(
                            (ex, eIdx) => (
                              <tr key={eIdx} className="hover:bg-white/[0.02] transition-colors">
                                <td className="py-2.5 px-3">
                                  <div className="flex flex-col">
                                    <button
                                      type="button"
                                      onClick={() => setSelectedExerciseForVideo(ex)}
                                      className={cn(
                                        "font-medium text-left transition-colors cursor-pointer",
                                        ex.videoUrl
                                          ? "text-white hover:text-emerald-400 hover:underline"
                                          : "text-white"
                                      )}
                                      title={ex.videoUrl ? "Bấm để xem video thị phạm và kỹ thuật" : undefined}
                                    >
                                      {ex.exerciseName}
                                    </button>
                                    {ex.videoUrl && (
                                      <span className="text-[10px] text-emerald-400/80 flex items-center gap-1 mt-0.5">
                                        <Video className="size-2.5" /> Có video hướng dẫn
                                      </span>
                                    )}
                                  </div>
                                </td>
                                <td className="py-2.5 px-3 text-zinc-400">
                                  <span className="inline-block rounded-md bg-[#090d14] px-2 py-0.5 text-[11px] border border-white/[0.08] text-zinc-300">
                                    {ex.muscleGroup}
                                  </span>
                                </td>
                                <td className="py-2.5 px-3 text-center">
                                  {ex.videoUrl ? (
                                    <div className="flex items-center justify-center gap-1.5">
                                      <button
                                        type="button"
                                        onClick={() => setSelectedExerciseForVideo(ex)}
                                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 hover:bg-emerald-500/20 transition cursor-pointer shadow-xs group/btn"
                                        title="Xem video thị phạm động tác"
                                      >
                                        <Play className="size-3 fill-emerald-400 text-emerald-400 group-hover/btn:scale-110 transition-transform" />
                                        <span>Xem video</span>
                                      </button>
                                      <a
                                        href={ex.videoUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="p-1 rounded-md text-zinc-400 hover:text-emerald-400 hover:bg-white/[0.04] transition"
                                        title="Mở link video trong tab mới"
                                      >
                                        <ExternalLink className="size-3" />
                                      </a>
                                    </div>
                                  ) : (
                                    <span className="text-[11px] text-zinc-500 italic">
                                      Chưa có video
                                    </span>
                                  )}
                                </td>
                                <td className="py-2.5 px-3 text-center font-semibold text-emerald-400 tabular-nums">
                                  {ex.targetSets}
                                </td>
                                <td className="py-2.5 px-3 text-center font-medium text-zinc-200 tabular-nums">
                                  {ex.targetReps}
                                </td>
                                <td className="py-2.5 px-3 text-center text-amber-400 font-medium tabular-nums">
                                  {ex.targetWeightKg ? `${ex.targetWeightKg} kg` : "Bodyweight"}
                                </td>
                                <td className="py-2.5 px-3 text-center text-zinc-400 tabular-nums">
                                  <span className="flex items-center justify-center gap-1">
                                    <Clock className="size-3" />
                                    {ex.restSeconds || 60}s
                                  </span>
                                </td>
                                <td className="py-2.5 px-3 text-[11px] text-zinc-400">
                                  {ex.notes || "Kiểm soát nhịp thở"}
                                </td>
                              </tr>
                            )
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* Các nút hành động lưu / kích hoạt */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-white/[0.08] mt-2">
                  <Button
                    variant="outline"
                    onClick={handleGeneratePlan}
                    disabled={loading}
                    className="text-xs border-white/[0.08] bg-[#090d14] hover:bg-white/[0.06] text-zinc-300 rounded-lg cursor-pointer"
                  >
                    <RotateCcw className="mr-1.5 size-3.5" />
                    Tạo lại với AI
                  </Button>

                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      onClick={() => handleSavePlan(false)}
                      disabled={saving}
                      className="text-xs border-white/[0.08] bg-[#090d14] hover:bg-white/[0.06] text-zinc-300 rounded-lg cursor-pointer"
                    >
                      <Save className="mr-1.5 size-3.5" />
                      Lưu Bản Nháp (Draft)
                    </Button>

                    <Button
                      onClick={() => handleSavePlan(true)}
                      disabled={saving}
                      className="bg-emerald-500 hover:bg-emerald-400 font-semibold text-zinc-950 text-xs shadow-xs rounded-lg cursor-pointer"
                    >
                      <CheckCircle2 className="mr-1.5 size-4" />
                      Kích Hoạt Giáo Án Cho Học Viên
                    </Button>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* MODAL XEM VIDEO THỊ PHẠM BÀI TẬP */}
      {selectedExerciseForVideo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 overflow-y-auto overscroll-contain">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/80 backdrop-blur-sm transition-opacity overscroll-contain"
            onClick={() => setSelectedExerciseForVideo(null)}
          />

          {/* Dialog Container */}
          <div className="relative w-full max-w-3xl rounded-xl bg-[#111622] border border-white/[0.08] shadow-2xl overflow-hidden z-10 flex flex-col max-h-[90vh] my-auto overscroll-contain">
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-white/[0.08] bg-[#111622] sticky top-0 z-20">
              <div className="space-y-1 pr-4">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-[#090d14] text-zinc-300 border border-white/[0.08]">
                    <Flame className="w-3 h-3 text-orange-400" />
                    {selectedExerciseForVideo.muscleGroup}
                  </span>
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    <Video className="w-3 h-3 text-emerald-400" />
                    Video Thị Phạm Chuẩn OmniGym
                  </span>
                </div>
                <h2 className="text-base sm:text-lg font-bold text-white tracking-tight">
                  {selectedExerciseForVideo.exerciseName}
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setSelectedExerciseForVideo(null)}
                className="p-2 rounded-lg bg-[#090d14] hover:bg-white/[0.06] border border-white/[0.08] text-zinc-400 hover:text-white transition flex-shrink-0 cursor-pointer"
                aria-label="Đóng"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6 overscroll-contain">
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
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3.5 rounded-lg bg-[#090d14] border border-white/[0.08] text-xs tabular-nums">
                <div>
                  <span className="text-zinc-500 font-medium block text-[11px]">Nhóm cơ</span>
                  <span className="font-semibold text-white mt-0.5 block">
                    {selectedExerciseForVideo.muscleGroup}
                  </span>
                </div>
                <div>
                  <span className="text-zinc-500 font-medium block text-[11px]">Khối lượng đề xuất</span>
                  <span className="font-semibold text-emerald-400 mt-0.5 block">
                    {selectedExerciseForVideo.targetSets} hiệp × {selectedExerciseForVideo.targetReps}
                  </span>
                </div>
                <div>
                  <span className="text-zinc-500 font-medium block text-[11px]">Mức tạ đề xuất</span>
                  <span className="font-semibold text-amber-400 mt-0.5 block">
                    {selectedExerciseForVideo.targetWeightKg ? `${selectedExerciseForVideo.targetWeightKg} kg` : "Bodyweight"}
                  </span>
                </div>
                <div>
                  <span className="text-zinc-500 font-medium block text-[11px]">Nghỉ giữa hiệp</span>
                  <span className="font-semibold text-zinc-300 mt-0.5 block">
                    {selectedExerciseForVideo.restSeconds || 60} giây
                  </span>
                </div>
              </div>

              {/* Hướng dẫn kỹ thuật chi tiết */}
              {selectedExerciseForVideo.instruction && (
                <div className="space-y-2 pt-2">
                  <h4 className="text-xs font-semibold text-zinc-400 flex items-center gap-1.5">
                    <Info className="w-4 h-4 text-emerald-400" />
                    <span>Hướng dẫn kỹ thuật chuyển động & Nhịp thở</span>
                  </h4>
                  <div className="p-4 rounded-lg bg-[#090d14] border border-white/[0.08]">
                    <ExerciseTechnicalGuidance instruction={selectedExerciseForVideo.instruction} />
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="px-6 py-3.5 border-t border-white/[0.08] bg-[#111622] flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs text-zinc-500">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>Kỹ thuật chuẩn kiểm định bởi OmniGym</span>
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
