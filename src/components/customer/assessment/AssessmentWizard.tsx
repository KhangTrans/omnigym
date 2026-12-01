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
import { GymLoader } from "@/components/ui/gym-loader";

const STORAGE_KEY = "omnigym_assessment_draft";

const STEPS = [
  {
    id: 0,
    title: "Medical History",
    subtitle: "Cardiovascular, respiratory & injuries",
    icon: HeartPulse,
  },
  {
    id: 1,
    title: "Fitness Goals",
    subtitle: "Goals & body metrics",
    icon: Target,
  },
  {
    id: 2,
    title: "Lifestyle Habits",
    subtitle: "Activity, sleep, nutrition",
    icon: Activity,
  },
  {
    id: 3,
    title: "Review & Submit",
    subtitle: "Summary verification",
    icon: CheckCircle2,
  },
];

export default function AssessmentWizard({
  onSuccess,
}: {
  onSuccess?: () => void;
} = {}) {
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
                digestiveConditions:
                  res.data.assessment.medicalHistory?.digestiveConditions ?? [
                    "No digestive conditions",
                  ],
                digestiveDetails:
                  res.data.assessment.medicalHistory?.digestiveDetails ?? "",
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
                mealsPerDay:
                  res.data.assessment.lifestyleHabits?.mealsPerDay ?? 3,
                dailyBudget:
                  res.data.assessment.lifestyleHabits?.dailyBudget ??
                  "100,000 - 150,000 VND / day",
                allergies:
                  res.data.assessment.lifestyleHabits?.allergies ?? [
                    "No food allergies",
                  ],
                allergiesOther:
                  res.data.assessment.lifestyleHabits?.allergiesOther ?? "",
                dietaryHabit:
                  res.data.assessment.lifestyleHabits?.dietaryHabit ?? "Standard / Balanced",
                dietaryNotes:
                  res.data.assessment.lifestyleHabits?.dietaryNotes ?? "",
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
        console.warn("No survey stored on server, loading draft from local cache:", err);
      } finally {
        if (isMounted) setIsLoading(false);
      }

      // If not on server, try reading from localStorage draft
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
        console.warn("Error reading draft:", e);
      }
    }

    loadInitialData();
    return () => {
      isMounted = false;
    };
  }, []);

  // Auto-save draft to localStorage whenever formData changes
  useEffect(() => {
    if (!isLoading && !submitSuccess) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(formData));
      } catch (e) {
        console.warn("Unable to save draft to localStorage:", e);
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
          "You selected a history of bone/joint injury. Please provide a brief description of the affected area or pain to assist your trainer.";
        setValidationError(msg);
        toast.error("Please enter injury details before continuing");
        scrollToField("injuryDetailsInput");
        return false;
      }
      if (
        !formData.medicalHistory.digestiveConditions ||
        formData.medicalHistory.digestiveConditions.length === 0
      ) {
        setValidationError("Please select your digestive health condition.");
        toast.error("Please select your digestive condition status");
        return false;
      }
      if (
        formData.medicalHistory.digestiveConditions.includes("Other") &&
        (!formData.medicalHistory.digestiveDetails ||
          formData.medicalHistory.digestiveDetails.trim() === "")
      ) {
        setValidationError("Please specify your other digestive conditions.");
        toast.error("Please enter other digestive details");
        return false;
      }
      return true;
    }

    if (stepIndex === 1) {
      if (!formData.fitnessGoals.primaryGoal) {
        setValidationError("Please select 1 primary fitness goal.");
        toast.error("Please select 1 primary fitness goal");
        return false;
      }
      if (
        !formData.bodyMetrics.heightCm ||
        formData.bodyMetrics.heightCm < 50 ||
        formData.bodyMetrics.heightCm > 250
      ) {
        setValidationError("Valid height is between 50 and 250 cm.");
        toast.error("Please enter a valid height (50 - 250 cm)");
        scrollToField("heightCmInput");
        return false;
      }
      if (
        !formData.bodyMetrics.weightKg ||
        formData.bodyMetrics.weightKg < 20 ||
        formData.bodyMetrics.weightKg > 300
      ) {
        setValidationError("Valid weight is between 20 and 300 kg.");
        toast.error("Please enter a valid weight (20 - 300 kg)");
        scrollToField("weightKgInput");
        return false;
      }
      if (
        formData.fitnessGoals.targetWeightKg !== undefined &&
        (formData.fitnessGoals.targetWeightKg < 20 ||
          formData.fitnessGoals.targetWeightKg > 300)
      ) {
        setValidationError("Target weight must be between 20 and 300 kg.");
        toast.error("Target weight must be between 20 and 300 kg");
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
        setValidationError("Sleep duration must be between 1 and 24 hours.");
        return false;
      }
      if (!formData.lifestyleHabits.dietaryHabit?.trim()) {
        setValidationError("Please select your dietary regimen or specify your eating habits.");
        toast.error("Please select a dietary regimen");
        return false;
      }
      if (
        formData.lifestyleHabits.dietaryHabit === "Other" &&
        (!formData.lifestyleHabits.dietaryNotes ||
          formData.lifestyleHabits.dietaryNotes.trim() === "")
      ) {
        setValidationError("Please specify your custom dietary regimen.");
        toast.error("Please specify your custom dietary regimen");
        return false;
      }
      if (
        !formData.lifestyleHabits.mealsPerDay ||
        formData.lifestyleHabits.mealsPerDay < 1
      ) {
        setValidationError("Please select daily meal frequency.");
        toast.error("Please select daily meal frequency");
        return false;
      }
      if (
        !formData.lifestyleHabits.dailyBudget ||
        formData.lifestyleHabits.dailyBudget.trim() === "" ||
        formData.lifestyleHabits.dailyBudget === "Other"
      ) {
        setValidationError("Please select or enter your daily food budget.");
        toast.error("Please enter your custom daily food budget");
        return false;
      }
      if (
        !formData.lifestyleHabits.allergies ||
        formData.lifestyleHabits.allergies.length === 0
      ) {
        setValidationError("Please select your food allergy status.");
        toast.error("Please select food allergies or choose No allergies");
        return false;
      }
      if (
        formData.lifestyleHabits.allergies.includes("Other") &&
        (!formData.lifestyleHabits.allergiesOther ||
          formData.lifestyleHabits.allergiesOther.trim() === "")
      ) {
        setValidationError("Please specify your other food allergies.");
        toast.error("Please specify your other food allergies");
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
      toast.success("Assessment draft saved to your device successfully.");
    } catch {
      toast.error("Unable to save draft. Please check your browser storage.");
    }
  };

  const handleResetForm = () => {
    if (
      window.confirm(
        "Are you sure you want to reset the entire assessment form to default?"
      )
    ) {
      setFormData(defaultAssessmentFormData);
      localStorage.removeItem(STORAGE_KEY);
      setCurrentStep(0);
      setValidationError(null);
      toast.info("Assessment data has been reset.");
    }
  };

  const handleSubmit = async () => {
    // Validate all steps before submitting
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
          digestiveConditions: formData.medicalHistory.digestiveConditions,
          digestiveDetails: formData.medicalHistory.digestiveDetails?.trim() || undefined,
        },
        fitnessGoals: {
          primaryGoal: formData.fitnessGoals.primaryGoal,
          targetWeightKg: formData.fitnessGoals.targetWeightKg || undefined,
        },
        lifestyleHabits: {
          activityLevel: formData.lifestyleHabits.activityLevel,
          sleepHoursPerNight: Number(formData.lifestyleHabits.sleepHoursPerNight),
          dietaryHabit: formData.lifestyleHabits.dietaryHabit,
          dietaryNotes: formData.lifestyleHabits.dietaryNotes?.trim() || undefined,
          mealsPerDay: Number(formData.lifestyleHabits.mealsPerDay),
          dailyBudget: formData.lifestyleHabits.dailyBudget,
          allergies: formData.lifestyleHabits.allergies,
          allergiesOther: formData.lifestyleHabits.allergiesOther?.trim() || undefined,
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
          onSuccess
            ? "Health & Fitness Assessment saved successfully!"
            : returnUrl
              ? "Health profile saved successfully! Redirecting you back..."
              : "Initial physical assessment saved to your personal profile successfully!"
        );

        if (onSuccess) {
          setTimeout(() => {
            onSuccess();
          }, 1200);
        } else if (returnUrl) {
          setTimeout(() => {
            router.push(returnUrl);
          }, 1500);
        }
      } else {
        throw new Error(res?.message || "An error occurred while saving assessment.");
      }
    } catch (err: any) {
      console.error("Failed to submit assessment:", err);
      const msg =
        err?.data?.message ||
        err?.message ||
        "Unable to submit assessment. Please try again shortly.";
      setValidationError(
        Array.isArray(msg) ? msg.join(", ") : String(msg)
      );
      toast.error("Failed to submit assessment. Please check your inputs.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center rounded-2xl border border-white/[0.07] bg-[#111622] p-8 text-center">
        <GymLoader size="md" label="Loading your physical assessment profile..." />
      </div>
    );
  }

  // Success view
  if (submitSuccess) {
    return (
      <div className="rounded-2xl border border-white/[0.07] bg-[#111622] p-8 sm:p-12 text-center shadow-xl">
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-white/[0.04] border border-white/[0.08] text-emerald-400">
          <Check className="h-8 w-8" />
        </div>

        <h2 className="text-2xl sm:text-3xl font-bold text-zinc-100 tracking-tight">
          Physical Assessment Saved Successfully!
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-zinc-400">
          Thank you for completing your initial physical assessment. All medical history,
          fitness goals, and body metrics have been securely recorded in your personal profile to construct
          a science-based personalized training regimen.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          {onSuccess ? (
            <button
              type="button"
              onClick={onSuccess}
              className="flex items-center gap-2 rounded-xl bg-emerald-500 px-6 py-2.5 text-xs font-semibold text-zinc-950 transition hover:bg-emerald-400 cursor-pointer shadow-xs"
            >
              Back to Profile Setup
              <ArrowRight className="h-4 w-4" />
            </button>
          ) : returnUrl ? (
            <button
              type="button"
              onClick={() => router.push(returnUrl)}
              className="flex items-center gap-2 rounded-xl bg-zinc-100 px-6 py-2.5 text-xs font-semibold text-zinc-950 transition hover:bg-white cursor-pointer shadow-xs"
            >
              Continue to Booking
              <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => router.push("/profile")}
              className="flex items-center gap-2 rounded-xl bg-zinc-100 px-6 py-2.5 text-xs font-semibold text-zinc-950 transition hover:bg-white cursor-pointer shadow-xs"
            >
              Return to Profile
              <ArrowRight className="h-4 w-4" />
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              setSubmitSuccess(false);
              setCurrentStep(0);
            }}
            className="rounded-xl border border-white/[0.08] bg-[#090d14] px-5 py-2.5 text-xs font-medium text-zinc-300 transition hover:bg-white/[0.05] hover:text-white cursor-pointer"
          >
            Review Assessment
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Notice if completed previously */}
      {hasCompletedBefore && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/[0.08] bg-white/[0.03] px-5 py-3 text-xs text-zinc-300">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
            <span>
              You have previously completed this assessment
              {lastSubmittedAt
                ? ` (Last updated: ${new Date(
                    lastSubmittedAt
                  ).toLocaleDateString("en-US")})`
                : ""}
              . You can update your information at any time.
            </span>
          </div>
          <span className="font-semibold text-emerald-400">
            Active Profile
          </span>
        </div>
      )}

      {/* Stepper Progress Bar */}
      <div className="rounded-2xl border border-white/[0.07] bg-[#111622] p-4 sm:p-6 shadow-sm">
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
                    ? "border-emerald-400/80 bg-white/[0.04]"
                    : isPast
                    ? "border-emerald-500/20 bg-emerald-500/5 hover:border-emerald-500/40 cursor-pointer"
                    : hasVisitedSummary
                    ? "border-white/[0.08] bg-[#090d14] hover:border-white/20 cursor-pointer"
                    : "border-white/[0.08] bg-[#090d14] opacity-60 hover:opacity-90"
                }`}
              >
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                    isCurrent
                      ? "bg-zinc-100 text-zinc-950 font-bold"
                      : isPast
                      ? "bg-emerald-500/20 text-emerald-400"
                      : "bg-white/[0.04] text-zinc-400"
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
                      Step {idx + 1}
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

        {/* Progress bar percentage */}
        <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-[#090d14]">
          <div
            className="h-full bg-emerald-400 transition-all duration-300"
            style={{
              width: `${((currentStep + 1) / STEPS.length) * 100}%`,
            }}
          />
        </div>
      </div>

      {/* Fast review return banner */}
      {hasVisitedSummary && currentStep < 3 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-xs text-emerald-200">
          <div className="flex items-center gap-2">
            <span>
              You are editing information. Once updated, you can submit directly or return to review at Step 4.
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleReturnToSummary}
              className="font-semibold text-emerald-300 hover:text-white underline underline-offset-2 transition"
            >
              Back to Step 4 (Review) →
            </button>
          </div>
        </div>
      )}

      {/* Step content */}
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

      {/* Validation error */}
      {validationError && (
        <div className="flex items-center gap-2.5 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-300 animate-shake">
          <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-rose-500/20 text-rose-400 font-bold">
            !
          </div>
          <span className="flex-1 leading-relaxed">{validationError}</span>
        </div>
      )}

      {/* Footer navigation */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 border-t border-white/[0.06] pt-6">
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleSaveDraft}
            className="flex items-center gap-1.5 rounded-xl border border-white/[0.08] bg-[#090d14] px-3.5 py-2 text-xs font-medium text-zinc-300 transition hover:bg-white/[0.05] hover:text-white cursor-pointer"
          >
            <Save className="h-3.5 w-3.5" />
            Save Draft
          </button>
          <button
            type="button"
            onClick={handleResetForm}
            className="flex items-center gap-1.5 rounded-xl border border-white/[0.08] bg-[#090d14] px-3.5 py-2 text-xs font-medium text-zinc-400 transition hover:bg-white/[0.05] hover:text-zinc-200 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
        </div>

        <div className="flex items-center justify-end gap-2 flex-wrap sm:flex-nowrap">
          {currentStep > 0 && (
            <button
              type="button"
              onClick={handlePrev}
              disabled={isSubmitting}
              className="flex items-center gap-1 rounded-xl border border-white/[0.08] bg-[#090d14] px-3.5 py-2 text-xs font-medium text-zinc-300 transition hover:bg-white/[0.05] hover:text-white disabled:opacity-50 cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
              Back
            </button>
          )}

          {hasVisitedSummary && currentStep < STEPS.length - 1 && (
            <>
              <button
                type="button"
                onClick={handleReturnToSummary}
                disabled={isSubmitting}
                className="flex items-center gap-1 rounded-xl border border-white/[0.08] bg-white/[0.04] px-3.5 py-2 text-xs font-medium text-zinc-300 transition hover:bg-white/[0.08] disabled:opacity-50 whitespace-nowrap cursor-pointer"
              >
                Back to Step 4
              </button>

              <button
                type="button"
                onClick={handleSubmit}
                disabled={isSubmitting}
                className="flex items-center gap-1.5 rounded-xl bg-zinc-100 px-4 py-2 text-xs font-semibold text-zinc-950 transition hover:bg-white disabled:opacity-60 whitespace-nowrap shadow-xs cursor-pointer"
              >
                {isSubmitting ? (
                  <>
                    <GymLoader size="sm" variant="plate" />
                    Saving...
                  </>
                ) : (
                  <>
                    <ShieldCheck className="h-4 w-4" />
                    Submit Assessment
                  </>
                )}
              </button>
            </>
          )}

          {currentStep < STEPS.length - 1 ? (
            <button
              type="button"
              onClick={handleNext}
              className="flex items-center gap-1 rounded-xl bg-zinc-100 hover:bg-white px-4 py-2 text-xs font-semibold text-zinc-950 transition whitespace-nowrap shadow-xs cursor-pointer"
            >
              Continue
              <ChevronRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSubmit}
              disabled={isSubmitting}
              className="flex items-center gap-2 rounded-xl bg-zinc-100 hover:bg-white px-6 py-2.5 text-xs font-semibold text-zinc-950 transition disabled:opacity-60 shadow-xs cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <GymLoader size="sm" variant="plate" />
                  Processing and saving profile...
                </>
              ) : (
                <>
                  <ShieldCheck className="h-4 w-4" />
                  Confirm & Submit Assessment
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
