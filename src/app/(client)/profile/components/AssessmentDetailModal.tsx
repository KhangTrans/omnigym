"use client";

import React from "react";
import { useRouter } from "next/navigation";
import {
  X,
  HeartPulse,
  Target,
  Activity,
  AlertTriangle,
  Edit2,
  Calendar,
} from "lucide-react";

interface AssessmentDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  assessment: any;
  latestBodyMetric?: any;
}

export default function AssessmentDetailModal({
  isOpen,
  onClose,
  assessment,
  latestBodyMetric,
}: AssessmentDetailModalProps) {
  const router = useRouter();

  // Khóa cuộn background phía sau khi modal đang mở
  React.useEffect(() => {
    if (isOpen) {
      const originalOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = originalOverflow || "unset";
      };
    }
  }, [isOpen]);

  if (!isOpen || !assessment) return null;

  const medical = assessment.medicalHistory || {};
  const goals = assessment.fitnessGoals || {};
  const lifestyle = assessment.lifestyleHabits || {};
  const metrics = latestBodyMetric || assessment.bodyMetrics || {};

  const heightCm = metrics.heightCm;
  const weightKg = metrics.weightKg;
  let bmi = metrics.bmi ? Number(metrics.bmi) : null;
  if (!bmi && heightCm && weightKg) {
    const heightM = heightCm / 100;
    if (heightM > 0) {
      bmi = Math.round((weightKg / (heightM * heightM)) * 10) / 10;
    }
  }

  const getBmiCategory = (val: number | null) => {
    if (!val) return "";
    if (val < 18.5) return "Thiếu cân";
    if (val <= 24.9) return "Cân đối";
    if (val <= 29.9) return "Thừa cân";
    return "Béo phì";
  };

  const submittedDate = assessment.submittedAt
    ? new Date(assessment.submittedAt).toLocaleDateString("vi-VN")
    : null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/75 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Modal Dialog */}
      <div className="relative w-full max-w-2xl rounded-xl border border-white/[0.08] bg-[#111622] text-zinc-100 shadow-2xl overflow-hidden animate-scale-up">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/[0.08] px-6 py-4 bg-[#111622]">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-400">
              <HeartPulse className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-white">
                Hồ Sơ Thể Trạng Ban Đầu
              </h3>
              {submittedDate && (
                <div className="flex items-center gap-1.5 text-xs text-zinc-400 mt-0.5">
                  <Calendar className="h-3 w-3 text-zinc-500" />
                  <span>Ghi nhận ngày: {submittedDate}</span>
                </div>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-zinc-400 hover:bg-white/[0.06] hover:text-white transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body content */}
        <div className="max-h-[70vh] overflow-y-auto p-6 space-y-4">
          {/* Nhóm 1: Tiền sử y tế */}
          <div className="rounded-lg border border-white/[0.08] bg-[#090d14] p-4 space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-rose-400">
              <HeartPulse className="h-4 w-4" />
              <span>Tiền sử bệnh lý & Chấn thương</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-2 gap-x-4 text-xs">
              <div className="flex justify-between border-b border-white/[0.05] pb-1.5">
                <span className="text-zinc-400">Tim mạch:</span>
                <span
                  className={`font-semibold ${
                    medical.hasCardiovascularIssues ? "text-rose-400" : "text-zinc-200"
                  }`}
                >
                  {medical.hasCardiovascularIssues ? "Có tiền sử bệnh tim" : "Bình thường"}
                </span>
              </div>

              <div className="flex justify-between border-b border-white/[0.05] pb-1.5">
                <span className="text-zinc-400">Hô hấp / Hen:</span>
                <span
                  className={`font-semibold ${
                    medical.hasAsthmaOrRespiratory ? "text-amber-400" : "text-zinc-200"
                  }`}
                >
                  {medical.hasAsthmaOrRespiratory ? "Có hen / khó thở" : "Bình thường"}
                </span>
              </div>

              <div className="flex justify-between border-b border-white/[0.05] pb-1.5">
                <span className="text-zinc-400">Huyết áp:</span>
                <span className="font-semibold text-zinc-200">
                  {medical.bloodPressure === "NORMAL"
                    ? "Bình thường"
                    : medical.bloodPressure === "HIGH"
                    ? "Huyết áp cao"
                    : "Huyết áp thấp"}
                </span>
              </div>

              <div className="flex justify-between border-b border-white/[0.05] pb-1.5">
                <span className="text-zinc-400">Cơ xương khớp:</span>
                <span
                  className={`font-semibold ${
                    medical.hasSpineOrJointInjuries ? "text-amber-400" : "text-zinc-200"
                  }`}
                >
                  {medical.hasSpineOrJointInjuries ? "Có tiền sử chấn thương" : "Khỏe mạnh"}
                </span>
              </div>
            </div>

            {medical.hasSpineOrJointInjuries && medical.injuryDetails && (
              <div className="rounded-lg bg-[#111622] border border-white/[0.06] p-2.5 text-xs text-zinc-300">
                <span className="font-medium text-amber-300">Chi tiết chấn thương:</span>{" "}
                {medical.injuryDetails}
              </div>
            )}

            {medical.hasSevereInjury && (
              <div className="flex items-center gap-2 rounded-lg border border-rose-500/20 bg-rose-500/10 p-2 text-xs text-rose-300">
                <AlertTriangle className="h-4 w-4 shrink-0 text-rose-400" />
                <span>Cảnh báo chấn thương nặng: Hạn chế bài tập dồn lực lên cột sống.</span>
              </div>
            )}
          </div>

          {/* Nhóm 2: Mục tiêu thể hình & Số đo */}
          <div className="rounded-lg border border-white/[0.08] bg-[#090d14] p-4 space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-400">
              <Target className="h-4 w-4" />
              <span>Mục tiêu thể chất & Số đo cơ thể</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-2 gap-x-4 text-xs">
              <div className="flex justify-between border-b border-white/[0.05] pb-1.5">
                <span className="text-zinc-400">Mục tiêu trọng tâm:</span>
                <span className="font-semibold text-emerald-400">
                  {goals.primaryGoal === "Fat Loss"
                    ? "Giảm mỡ & Thon gọn"
                    : goals.primaryGoal === "Muscle Hypertrophy"
                    ? "Tăng cơ & Cải thiện vóc dáng"
                    : goals.primaryGoal === "Strength"
                    ? "Phát triển sức mạnh"
                    : goals.primaryGoal === "Endurance"
                    ? "Sức bền & Tim mạch"
                    : goals.primaryGoal === "Rehabilitation"
                    ? "Phục hồi tư thế & Khớp"
                    : goals.primaryGoal || "Chưa chọn"}
                </span>
              </div>

              <div className="flex justify-between border-b border-white/[0.05] pb-1.5">
                <span className="text-zinc-400">Cân nặng kỳ vọng:</span>
                <span className="font-semibold text-zinc-200 tabular-nums">
                  {goals.targetWeightKg ? `${goals.targetWeightKg} kg` : "Chưa đặt"}
                </span>
              </div>

              <div className="flex justify-between border-b border-white/[0.05] pb-1.5">
                <span className="text-zinc-400">Chiều cao:</span>
                <span className="font-semibold text-zinc-200 tabular-nums">
                  {heightCm ? `${heightCm} cm` : "Chưa có"}
                </span>
              </div>

              <div className="flex justify-between border-b border-white/[0.05] pb-1.5">
                <span className="text-zinc-400">Cân nặng hiện tại:</span>
                <span className="font-semibold text-zinc-200 tabular-nums">
                  {weightKg ? `${weightKg} kg` : "Chưa có"}{" "}
                  {bmi && (
                    <span className="font-normal text-zinc-400 tabular-nums">
                      (BMI: {bmi} — {getBmiCategory(bmi)})
                    </span>
                  )}
                </span>
              </div>
            </div>
          </div>

          {/* Nhóm 3: Thói quen sinh hoạt */}
          <div className="rounded-lg border border-white/[0.08] bg-[#090d14] p-4 space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-indigo-400">
              <Activity className="h-4 w-4" />
              <span>Thói quen sinh hoạt & Vận động</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-2 gap-x-4 text-xs">
              <div className="flex justify-between border-b border-white/[0.05] pb-1.5">
                <span className="text-zinc-400">Mức độ vận động:</span>
                <span className="font-semibold text-zinc-200">
                  {lifestyle.activityLevel === "SEDENTARY"
                    ? "Ít vận động (Ngồi nhiều)"
                    : lifestyle.activityLevel === "LIGHT"
                    ? "Vận động nhẹ (1-2 buổi/tuần)"
                    : lifestyle.activityLevel === "MODERATE"
                    ? "Vừa phải (3-5 buổi/tuần)"
                    : "Rất năng động (Hằng ngày)"}
                </span>
              </div>

              <div className="flex justify-between border-b border-white/[0.05] pb-1.5">
                <span className="text-zinc-400">Giấc ngủ mỗi đêm:</span>
                <span className="font-semibold text-zinc-200 tabular-nums">
                  {lifestyle.sleepHoursPerNight ? `${lifestyle.sleepHoursPerNight} giờ` : "7 giờ"}
                </span>
              </div>
            </div>

            {lifestyle.dietaryHabit && (
              <div className="rounded-lg bg-[#111622] border border-white/[0.06] p-2.5 text-xs text-zinc-300">
                <span className="font-medium text-zinc-400">Thói quen ăn uống:</span>{" "}
                {lifestyle.dietaryHabit}
              </div>
            )}
          </div>
        </div>

        {/* Footer actions */}
        <div className="flex items-center justify-between border-t border-white/[0.08] bg-[#111622] px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-white/[0.08] bg-[#090d14] px-4 py-2 text-xs font-medium text-zinc-300 hover:bg-white/[0.06] hover:text-white transition-colors cursor-pointer"
          >
            Đóng
          </button>

          <button
            type="button"
            onClick={() => {
              onClose();
              router.push("/khao-sat-suc-khoe");
            }}
            className="flex items-center gap-1.5 rounded-lg bg-zinc-100 hover:bg-white px-5 py-2 text-xs font-semibold text-zinc-950 transition-colors shadow-xs cursor-pointer"
          >
            <Edit2 className="h-3.5 w-3.5" />
            Cập nhật khảo sát
          </button>
        </div>
      </div>
    </div>
  );
}
