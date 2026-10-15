"use client";

import React, { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  HeartPulse,
  Target,
  Activity,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Save,
  RotateCcw,
  Loader2,
  ShieldCheck,
  Check,
  Sparkles,
  ArrowRight,
  Clock,
} from "lucide-react";
import {
  AssessmentFormData,
  defaultAssessmentFormData,
} from "./types";
import MedicalHistoryStep from "./steps/MedicalHistoryStep";
import FitnessGoalStep from "./steps/FitnessGoalStep";
import LifestyleHabitsStep from "./steps/LifestyleHabitsStep";
import AssessmentSummaryStep from "./steps/AssessmentSummaryStep";
import { api } from "@/lib/api-client";
import { toast } from "@/lib/toast";

const STORAGE_KEY = "omnigym_assessment_draft";

const STEPS = [
  {
    id: 0,
    title: "Tiền sử bệnh lý",
    subtitle: "Tim mạch, hô hấp & chấn thương",
    icon: HeartPulse,
  },
  {
    id: 1,
    title: "Mục tiêu thể hình",
    subtitle: "Mục tiêu & chỉ số cơ thể",
    icon: Target,
  },
  {
    id: 2,
    title: "Thói quen sinh hoạt",
    subtitle: "Vận động, giấc ngủ, dinh dưỡng",
    icon: Activity,
  },
  {
    id: 3,
    title: "Xác nhận & Hoàn tất",
    subtitle: "Rà soát thông tin tổng quan",
    icon: CheckCircle2,
  },
];

export default function AssessmentWizard() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const returnUrl = searchParams.get("returnUrl");

  const [currentStep, setCurrentStep] = useState(0);
  const [formData, setFormData] = useState<AssessmentFormData>(
    defaultAssessmentFormData
  );
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [hasCompletedBefore, setHasCompletedBefore] = useState(false);
  const [hasVisitedSummary, setHasVisitedSummary] = useState(false);
  const [lastSubmittedAt, setLastSubmittedAt] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  // 1. Khởi tạo: Đọc dữ liệu từ Backend trước, sau đó fallback sang draft localStorage
  useEffect(() => {
    let isMounted = true;

    async function loadInitialData() {
      try {
        setIsLoading(true);
        const res = await api.get<{
          statusCode: number;
          data: {
            assessment?: any;
            latestBodyMetric?: any;
            isCompleted: boolean;
          };
        }>("/api/customers/me/assessment");

        if (isMounted && res?.data) {
          if (res.data.isCompleted && res.data.assessment) {
            setHasCompletedBefore(true);
            setHasVisitedSummary(true);
            setLastSubmittedAt(res.data.assessment.submittedAt || null);

            const serverData: AssessmentFormData = {
              medicalHistory: {
                hasCardiovascularIssues:
                  res.data.assessment.medicalHistory?.hasCardiovascularIssues ?? false,
                hasAsthmaOrRespiratory:
                  res.data.assessment.medicalHistory?.hasAsthmaOrRespiratory ?? false,
                bloodPressure:
                  res.data.assessment.medicalHistory?.bloodPressure ?? "NORMAL",
                hasSpineOrJointInjuries:
                  res.data.assessment.medicalHistory?.hasSpineOrJointInjuries ?? false,
                injuryDetails:
                  res.data.assessment.medicalHistory?.injuryDetails ?? "",
                hasSevereInjury:
                  res.data.assessment.medicalHistory?.hasSevereInjury ?? false,
              },
              fitnessGoals: {
                primaryGoal:
                  res.data.assessment.fitnessGoals?.primaryGoal ?? "Fat Loss",
                targetWeightKg:
                  res.data.assessment.fitnessGoals?.targetWeightKg ?? undefined,
              },
              lifestyleHabits: {
                activityLevel:
                  res.data.assessment.lifestyleHabits?.activityLevel ?? "MODERATE",
                sleepHoursPerNight:
                  res.data.assessment.lifestyleHabits?.sleepHoursPerNight ?? 7,
                dietaryHabit:
                  res.data.assessment.lifestyleHabits?.dietaryHabit ?? "",
              },
              bodyMetrics: {
                heightCm:
                  res.data.latestBodyMetric?.heightCm ??
                  res.data.assessment.bodyMetrics?.heightCm ??
                  170,
                weightKg:
                  res.data.latestBodyMetric?.weightKg ??
                  res.data.assessment.bodyMetrics?.weightKg ??
                  65,
              },
            };
            setFormData(serverData);
            return;
          }
        }
      } catch (err) {
        console.warn("Chưa có khảo sát lưu trên server, tải bản nháp từ bộ nhớ tạm:", err);
      } finally {
        if (isMounted) setIsLoading(false);
      }

      // Nếu chưa có trên server, thử đọc từ localStorage draft
      try {
        const savedDraft = localStorage.getItem(STORAGE_KEY);
        if (savedDraft) {
          const parsed = JSON.parse(savedDraft);
          if (parsed && typeof parsed === "object") {
            setFormData((prev) => ({
              ...prev,
              ...parsed,
            }));
          }
        }
      } catch (e) {
        console.warn("Lỗi đọc draft:", e);
      }
    }

    loadInitialData();
    return () => {
      isMounted = false;
    };
  }, []);

  // Tự động lưu nháp vào localStorage mỗi khi formData thay đổi
  useEffect(() => {
    if (!isLoading && !submitSuccess) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(formData));
      } catch (e) {
        console.warn("Không thể lưu draft vào localStorage:", e);
      }
    }
  }, [formData, isLoading, submitSuccess]);

  // Tự động cuộn và focus vào trường bị lỗi
  const scrollToField = (elementId: string) => {
    setTimeout(() => {
      const el = document.getElementById(elementId);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "center" });
        if ("focus" in el) {
          (el as HTMLElement).focus();
        }
      }
    }, 60);
  };

  // Kiểm tra tính hợp lệ của bước hiện tại trước khi Next
  const validateStep = (stepIndex: number): boolean => {
    setValidationError(null);

    if (stepIndex === 0) {
      if (
        formData.medicalHistory.hasSpineOrJointInjuries &&
        (!formData.medicalHistory.injuryDetails ||
          formData.medicalHistory.injuryDetails.trim() === "")
      ) {
        const msg =
          "Bạn đã chọn có tiền sử chấn thương xương khớp. Vui lòng mô tả ngắn gọn vị trí hoặc tình trạng đau nhức để huấn luyện viên hỗ trợ.";
        setValidationError(msg);
        toast.error("Vui lòng nhập chi tiết chấn thương trước khi tiếp tục");
        scrollToField("injuryDetailsInput");
        return false;
      }
      return true;
    }

    if (stepIndex === 1) {
      if (!formData.fitnessGoals.primaryGoal) {
        setValidationError("Vui lòng chọn 1 mục tiêu thể hình chính.");
        toast.error("Vui lòng chọn 1 mục tiêu thể hình chính");
        return false;
      }
      if (
        !formData.bodyMetrics.heightCm ||
        formData.bodyMetrics.heightCm < 50 ||
        formData.bodyMetrics.heightCm > 250
      ) {
        setValidationError("Chiều cao hợp lệ trong khoảng từ 50 đến 250 cm.");
        toast.error("Vui lòng nhập chiều cao hợp lệ (50 - 250 cm)");
        scrollToField("heightCmInput");
        return false;
      }
      if (
        !formData.bodyMetrics.weightKg ||
        formData.bodyMetrics.weightKg < 20 ||
        formData.bodyMetrics.weightKg > 300
      ) {
        setValidationError("Cân nặng hợp lệ trong khoảng từ 20 đến 300 kg.");
        toast.error("Vui lòng nhập cân nặng hợp lệ (20 - 300 kg)");
        scrollToField("weightKgInput");
        return false;
      }
      if (
        formData.fitnessGoals.targetWeightKg !== undefined &&
        (formData.fitnessGoals.targetWeightKg < 20 ||
          formData.fitnessGoals.targetWeightKg > 300)
      ) {
        setValidationError("Cân nặng mục tiêu phải từ 20 đến 300 kg.");
        toast.error("Cân nặng mục tiêu phải từ 20 đến 300 kg");
        return false;
      }
      return true;
    }

    if (stepIndex === 2) {
      if (
        !formData.lifestyleHabits.sleepHoursPerNight ||
        formData.lifestyleHabits.sleepHoursPerNight < 1 ||
        formData.lifestyleHabits.sleepHoursPerNight > 24
      ) {
        setValidationError("Thời lượng ngủ phải từ 1 đến 24 giờ.");
        return false;
      }
      return true;
    }

    return true;
  };

  const handleNext = () => {
    if (validateStep(currentStep)) {
      setValidationError(null);
      const nextStep = Math.min(STEPS.length - 1, currentStep + 1);
      if (nextStep === 3) {
        setHasVisitedSummary(true);
      }
      setCurrentStep(nextStep);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleReturnToSummary = () => {
    if (validateStep(currentStep)) {
      setValidationError(null);
      setHasVisitedSummary(true);
      setCurrentStep(3);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleStepClick = (idx: number) => {
    if (idx === currentStep) return;
    if (idx <= currentStep || hasVisitedSummary) {
      if (validateStep(currentStep)) {
        setValidationError(null);
        if (idx === 3) {
          setHasVisitedSummary(true);
        }
        setCurrentStep(idx);
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    } else if (idx === currentStep + 1) {
      handleNext();
    }
  };

  const handlePrev = () => {
    setValidationError(null);
    setCurrentStep((prev) => Math.max(0, prev - 1));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSaveDraft = () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(formData));
      toast.success("Đã lưu bản nháp khảo sát vào thiết bị của bạn thành công.");
    } catch {
      toast.error("Không thể lưu bản nháp. Vui lòng kiểm tra bộ nhớ trình duyệt.");
    }
  };

  const handleResetForm = () => {
    if (
      window.confirm(
        "Bạn có chắc muốn đặt lại toàn bộ biểu mẫu khảo sát về trạng thái mặc định ban đầu?"
      )
    ) {
      setFormData(defaultAssessmentFormData);
      localStorage.removeItem(STORAGE_KEY);
      setCurrentStep(0);
      setValidationError(null);
      toast.info("Đã đặt lại dữ liệu khảo sát.");
    }
  };

  const handleSubmit = async () => {
    // Validate toàn bộ các bước trước khi gửi
    for (let i = 0; i < STEPS.length - 1; i++) {
      if (!validateStep(i)) {
        setCurrentStep(i);
        return;
      }
    }

    try {
      setIsSubmitting(true);
      setValidationError(null);

      const payload = {
        medicalHistory: {
          hasCardiovascularIssues: formData.medicalHistory.hasCardiovascularIssues,
          hasAsthmaOrRespiratory: formData.medicalHistory.hasAsthmaOrRespiratory,
          bloodPressure: formData.medicalHistory.bloodPressure,
          hasSpineOrJointInjuries: formData.medicalHistory.hasSpineOrJointInjuries,
          injuryDetails: formData.medicalHistory.injuryDetails?.trim() || undefined,
          hasSevereInjury: formData.medicalHistory.hasSevereInjury,
        },
        fitnessGoals: {
          primaryGoal: formData.fitnessGoals.primaryGoal,
          targetWeightKg: formData.fitnessGoals.targetWeightKg || undefined,
        },
        lifestyleHabits: {
          activityLevel: formData.lifestyleHabits.activityLevel,
          sleepHoursPerNight: Number(formData.lifestyleHabits.sleepHoursPerNight),
          dietaryHabit: formData.lifestyleHabits.dietaryHabit?.trim() || undefined,
        },
        bodyMetrics: {
          heightCm: Number(formData.bodyMetrics.heightCm),
          weightKg: Number(formData.bodyMetrics.weightKg),
        },
      };

      const res = await api.post("/api/customers/me/assessment", payload);

      if (res && res.success) {
        localStorage.removeItem(STORAGE_KEY);
        setSubmitSuccess(true);
        setHasCompletedBefore(true);
        toast.success(
          returnUrl
            ? "Ghi nhận hồ sơ thể trạng thành công! Đang chuyển bạn trở lại..."
            : "Khảo sát thể trạng ban đầu đã được ghi nhận vào hồ sơ cá nhân thành công!"
        );

        // Nếu có returnUrl, tự động chuyển hướng trả người dùng về đúng vị trí cũ
        if (returnUrl) {
          setTimeout(() => {
            router.push(returnUrl);
          }, 1500);
        }
      } else {
        throw new Error(res?.message || "Có lỗi xảy ra khi lưu khảo sát.");
      }
    } catch (err: any) {
      console.error("Lỗi gửi khảo sát:", err);
      const msg =
        err?.data?.message ||
        err?.message ||
        "Không thể gửi khảo sát. Vui lòng thử lại sau giây lát.";
      setValidationError(
        Array.isArray(msg) ? msg.join(", ") : String(msg)
      );
      toast.error("Gửi khảo sát không thành công. Vui lòng kiểm tra lại thông tin.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center space-y-4 rounded-2xl border border-[#1a2438] bg-[#0c1424] p-8 text-center">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-400" />
        <p className="text-sm text-zinc-400">
          Đang nạp dữ liệu hồ sơ thể trạng của bạn...
        </p>
      </div>
    );
  }

  // Màn hình thành công sau khi gửi
  if (submitSuccess) {
    return (
      <div className="rounded-2xl border border-emerald-500/30 bg-[#0c1424] p-8 sm:p-12 text-center shadow-xl">
        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-400 ring-8 ring-emerald-500/5">
          <Check className="h-10 w-10" />
        </div>

        <h2 className="text-2xl sm:text-3xl font-bold text-zinc-100">
          Ghi nhận hồ sơ thể trạng thành công!
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-zinc-400">
          Cảm ơn bạn đã hoàn thành khảo sát đánh giá thể trạng ban đầu. Toàn bộ thông tin
          y tế, mục tiêu hình thể và số đo nhân trắc học đã được tích hợp an toàn vào
          hồ sơ cá nhân, làm cơ sở xây dựng lộ trình luyện tập chuẩn khoa học dành riêng cho bạn.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          {returnUrl ? (
            <button
              type="button"
              onClick={() => router.push(returnUrl)}
              className="flex items-center gap-2 rounded-xl bg-emerald-500 px-6 py-3 text-sm font-semibold text-zinc-950 transition hover:bg-emerald-400 cursor-pointer shadow-lg shadow-emerald-500/20"
            >
              Tiếp tục quay lại đặt lịch
              <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => router.push("/profile")}
              className="flex items-center gap-2 rounded-xl bg-emerald-500 px-6 py-3 text-sm font-semibold text-zinc-950 transition hover:bg-emerald-400 cursor-pointer shadow-lg shadow-emerald-500/20"
            >
              Về hồ sơ cá nhân
              <ArrowRight className="h-4 w-4" />
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              setSubmitSuccess(false);
              setCurrentStep(0);
            }}
            className="rounded-xl border border-[#1a2438] bg-[#121c32] px-6 py-3 text-sm font-medium text-zinc-300 transition hover:border-zinc-700 hover:text-white cursor-pointer"
          >
            Xem lại khảo sát
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Thông báo nếu đã từng hoàn tất khảo sát */}
      {hasCompletedBefore && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-5 py-3 text-xs text-emerald-300">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
            <span>
              Bạn đã hoàn thành khảo sát này trước đây
              {lastSubmittedAt
                ? ` (Lần cập nhật gần nhất: ${new Date(
                    lastSubmittedAt
                  ).toLocaleDateString("vi-VN")})`
                : ""}
              . Bạn có thể cập nhật lại thông tin mới bất kỳ lúc nào.
            </span>
          </div>
          <span className="font-semibold text-emerald-400">
            Hồ sơ đang hiệu lực
          </span>
        </div>
      )}

      {/* Stepper Progress Bar */}
      <div className="rounded-2xl border border-[#1a2438] bg-[#0c1424] p-4 sm:p-6 shadow-sm">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {STEPS.map((step, idx) => {
            const isCurrent = currentStep === idx;
            const isPast = currentStep > idx;
            const Icon = step.icon;

            return (
              <button
                key={step.id}
                type="button"
                onClick={() => handleStepClick(idx)}
                className={`flex items-center gap-3 rounded-xl border p-3 text-left transition ${
                  isCurrent
                    ? "border-emerald-500 bg-[#0e1e36] ring-1 ring-emerald-500/50"
                    : isPast
                    ? "border-emerald-500/30 bg-emerald-500/5 hover:border-emerald-500/50 cursor-pointer"
                    : hasVisitedSummary
                    ? "border-[#1a2438] bg-[#121c32] hover:border-zinc-700 cursor-pointer"
                    : "border-[#1a2438] bg-[#121c32] opacity-60 hover:opacity-90"
                }`}
              >
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                    isCurrent
                      ? "bg-emerald-500 text-zinc-950 font-bold"
                      : isPast
                      ? "bg-emerald-500/20 text-emerald-400"
                      : "bg-[#1a2438] text-zinc-400"
                  }`}
                >
                  {isPast ? (
                    <Check className="h-4 w-4" />
                  ) : (
                    <Icon className="h-4 w-4" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between">
                    <span
                      className={`truncate text-xs font-semibold ${
                        isCurrent
                          ? "text-emerald-400"
                          : isPast
                          ? "text-zinc-200"
                          : "text-zinc-400"
                      }`}
                    >
                      Bước {idx + 1}
                    </span>
                  </div>
                  <span
                    className={`block truncate text-xs ${
                      isCurrent ? "font-bold text-zinc-100" : "text-zinc-300"
                    }`}
                  >
                    {step.title}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Thanh tiến trình phần trăm */}
        <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-[#121c32]">
          <div
            className="h-full bg-emerald-500 transition-all duration-300"
            style={{
              width: `${((currentStep + 1) / STEPS.length) * 100}%`,
            }}
          />
        </div>
      </div>

      {/* Banner chế độ chỉnh sửa nhanh từ Bước 4 */}
      {hasVisitedSummary && currentStep < 3 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-xs text-emerald-200">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 shrink-0 text-emerald-400" />
            <span>
              Bạn đang chỉnh sửa lại thông tin. Sau khi sửa xong, bạn có thể lưu & gửi ngay hoặc quay về xem lại Bước 4.
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleReturnToSummary}
              className="font-semibold text-emerald-300 hover:text-white underline underline-offset-2 transition"
            >
              Về Bước 4 (Xác nhận) →
            </button>
          </div>
        </div>
      )}

      {/* Nội dung từng bước */}
      <div className="min-h-[420px]">
        {currentStep === 0 && (
          <MedicalHistoryStep
            data={formData.medicalHistory}
            onChange={(medicalHistory) =>
              setFormData((prev) => ({ ...prev, medicalHistory }))
            }
          />
        )}

        {currentStep === 1 && (
          <FitnessGoalStep
            goals={formData.fitnessGoals}
            bodyMetrics={formData.bodyMetrics}
            onGoalsChange={(fitnessGoals) =>
              setFormData((prev) => ({ ...prev, fitnessGoals }))
            }
            onBodyMetricsChange={(bodyMetrics) =>
              setFormData((prev) => ({ ...prev, bodyMetrics }))
            }
          />
        )}

        {currentStep === 2 && (
          <LifestyleHabitsStep
            data={formData.lifestyleHabits}
            onChange={(lifestyleHabits) =>
              setFormData((prev) => ({ ...prev, lifestyleHabits }))
            }
          />
        )}

        {currentStep === 3 && (
          <AssessmentSummaryStep
            formData={formData}
            onEditStep={(stepIdx) => setCurrentStep(stepIdx)}
          />
        )}
      </div>

      {/* Thông báo lỗi validation hiển thị ngay phía trên nút điều hướng */}
      {validationError && (
        <div className="flex items-center gap-2.5 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-300 animate-shake">
          <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-rose-500/20 text-rose-400 font-bold">
            !
          </div>
          <span className="flex-1 leading-relaxed">{validationError}</span>
        </div>
      )}

      {/* Thanh điều hướng chân trang (Back / Next / Save Draft / Submit) */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 border-t border-[#1a2438] pt-6">
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleSaveDraft}
            className="flex items-center gap-1.5 rounded-lg border border-[#1a2438] bg-[#0c1424] px-3 py-2 text-xs font-medium text-zinc-300 transition hover:border-zinc-700 hover:text-white"
          >
            <Save className="h-3.5 w-3.5" />
            Lưu nháp
          </button>
          <button
            type="button"
            onClick={handleResetForm}
            className="flex items-center gap-1.5 rounded-lg border border-[#1a2438] bg-[#0c1424] px-3 py-2 text-xs font-medium text-zinc-400 transition hover:border-zinc-700 hover:text-zinc-200"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Đặt lại
          </button>
        </div>

        <div className="flex items-center justify-end gap-2 flex-wrap sm:flex-nowrap">
          {currentStep > 0 && (
            <button
              type="button"
              onClick={handlePrev}
              disabled={isSubmitting}
              className="flex items-center gap-1 rounded-lg border border-[#1a2438] bg-[#121c32] px-3 py-2 text-xs sm:text-sm font-medium text-zinc-300 transition hover:border-zinc-700 hover:text-white disabled:opacity-50"
            >
              <ChevronLeft className="h-4 w-4" />
              Quay lại
            </button>
          )}

          {/* Khi đã từng vào Bước 4 (chế độ review/edit), cho phép quay lại Bước 4 hoặc gửi khảo sát ngay */}
          {hasVisitedSummary && currentStep < STEPS.length - 1 && (
            <>
              <button
                type="button"
                onClick={handleReturnToSummary}
                disabled={isSubmitting}
                className="flex items-center gap-1 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3.5 py-2 text-xs sm:text-sm font-semibold text-emerald-300 transition hover:bg-emerald-500/20 disabled:opacity-50 whitespace-nowrap"
              >
                Về Bước 4
              </button>

              <button
                type="button"
                onClick={handleSubmit}
                disabled={isSubmitting}
                className="flex items-center gap-1.5 rounded-lg bg-emerald-500 px-4 py-2 text-xs sm:text-sm font-semibold text-zinc-950 transition hover:bg-emerald-400 disabled:opacity-60 whitespace-nowrap"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Đang lưu...
                  </>
                ) : (
                  <>
                    <ShieldCheck className="h-4 w-4" />
                    Gửi khảo sát
                  </>
                )}
              </button>
            </>
          )}

          {currentStep < STEPS.length - 1 ? (
            <button
              type="button"
              onClick={handleNext}
              className="flex items-center gap-1 rounded-lg border border-[#1a2438] bg-[#121c32] px-3.5 py-2 text-xs sm:text-sm font-medium text-zinc-200 transition hover:border-zinc-700 hover:text-white whitespace-nowrap"
            >
              Tiếp tục
              <ChevronRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSubmit}
              disabled={isSubmitting}
              className="flex items-center gap-2 rounded-lg bg-emerald-500 px-6 py-2.5 text-sm font-semibold text-zinc-950 transition hover:bg-emerald-400 disabled:opacity-60"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Đang xử lý lưu hồ sơ...
                </>
              ) : (
                <>
                  <ShieldCheck className="h-4 w-4" />
                  Xác nhận gửi khảo sát
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
