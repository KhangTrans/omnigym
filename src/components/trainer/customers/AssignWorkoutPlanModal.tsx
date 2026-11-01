"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  Sparkles,
  Calendar,
  Clock,
  Dumbbell,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ChevronRight,
  Info,
  ArrowRight,
  Bot,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { authFetch } from "@/app/AuthProvider";
import { toast } from "@/lib/toast";
import { STANDARD_SLOTS } from "./ScheduleSingleSessionModal";

const getApiUrl = (path: string) => {
  const base =
    process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000";
  const cleanBase = base.replace(/\/api\/?$/, "");
  return `${cleanBase}/api${path.startsWith("/") ? path : `/${path}`}`;
};

interface PlanOption {
  id: string;
  planName: string;
  goal: string;
  durationWeeks: number;
  daysPerWeek: number;
  isAiGenerated?: boolean;
}

interface RecommendedSlot {
  slotNumber: number;
  startTime: string;
  endTime: string;
  note?: string;
}

interface PreviewSession {
  weekNumber: number;
  dayOfWeek: number;
  dayLabel: string;
  date: string;
  sessionTitle: string;
  recommendedSlot: RecommendedSlot | null;
  exercisesCount: number;
}

interface DayScheduleOption {
  dayOfWeek: number;
  dayLabel: string;
  exercisesCount: number;
  exerciseNames: string[];
  hasCustomerAvailability?: boolean;
  availableSlots: Array<{
    slotNumber: number;
    startTime: string;
    endTime: string;
    isCustomerAvailable: boolean;
    hasTrainerConflict: boolean;
    isTrainerBusy?: boolean;
    isBooked?: boolean;
    conflictReason?: string;
    conflictType?: "TRAINER_SESSION" | "TRAINER_DAY_OFF" | "CUSTOMER_BUSY" | "CUSTOMER_SESSION" | "NONE";
  }>;
  recommendedSlot: {
    slotNumber: number;
    startTime: string;
    endTime: string;
  } | null;
}

interface PreviewData {
  planId: string;
  planName: string;
  customerId?: string;
  customer?: {
    id: string;
    fullName: string;
    customerCode: string;
  };
  startDate: string;
  totalPlannedSessions?: number;
  totalSchedulableSessions?: number;
  totalExpectedSessions?: number;
  ptPackageRemainingSessions?: number;
  ptPackage?: {
    cpkgId?: string;
    packageName?: string;
    remainingSessions: number;
    totalSessions: number;
    scheduledSessions?: number;
    bookableSessions?: number;
  };
  availablePackages?: Array<{
    cpkgId: string;
    packageName: string;
    trainerTier: string;
    remainingSessions: number;
    totalSessions: number;
    scheduledSessions?: number;
    bookableSessions?: number;
    startDate: string;
    endDate: string;
    isCurrentSelected: boolean;
  }>;
  isWithinPackageQuota?: boolean;
  isQuotaExceeded?: boolean;
  daySchedules?: DayScheduleOption[];
  projectedSessions?: Array<{
    sessionNumber: number;
    date: string;
    dayOfWeek: number;
    dayLabel: string;
    slotNumber: number;
    startTime: string;
    endTime: string;
    sessionTitle: string;
  }>;
  sessions?: PreviewSession[];
  activePlanInfo?: {
    planId: string;
    planName: string;
    futureScheduledSessionsCount: number;
  } | null;
  warnings?: string[];
}

interface AssignWorkoutPlanModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  customerId: string;
  customerName?: string;
  preSelectedCpkgId?: string;
  packageInfo?: {
    packageName: string;
    remainingSessions: number;
  };
  onSuccess?: () => void;
}

export function AssignWorkoutPlanModal({
  open,
  onOpenChange,
  customerId,
  customerName,
  preSelectedCpkgId,
  packageInfo,
  onSuccess,
}: AssignWorkoutPlanModalProps) {
  const [plans, setPlans] = useState<PlanOption[]>([]);
  const [loadingPlans, setLoadingPlans] = useState(false);
  const [selectedPlanId, setSelectedPlanId] = useState<string>("");
  const [selectedCpkgId, setSelectedCpkgId] = useState<string>(preSelectedCpkgId || "");

  useEffect(() => {
    if (preSelectedCpkgId) {
      setSelectedCpkgId(preSelectedCpkgId);
    }
  }, [preSelectedCpkgId, open]);

  const [startDate, setStartDate] = useState<string>(() => {
    const today = new Date();
    return today.toISOString().split("T")[0];
  });

  const [loadingPreview, setLoadingPreview] = useState(false);
  const [previewData, setPreviewData] = useState<PreviewData | null>(null);

  const [scheduleConfig, setScheduleConfig] = useState<
    Record<
      number,
      { slotNumber: number; startTime: string; endTime: string }
    >
  >({});

  const [submitting, setSubmitting] = useState(false);
  const [showOverrideConfirm, setShowOverrideConfirm] = useState(false);

  useEffect(() => {
    if (!open || !customerId) return;

    async function fetchAiPlans() {
      try {
        setLoadingPlans(true);
        const historyRes = await authFetch(
          getApiUrl(`/trainers/customers/${customerId}/ai-plans`)
        );

        let customerPlans: PlanOption[] = [];

        if (historyRes.ok) {
          const histData = await historyRes.json();
          const items = Array.isArray(histData) ? histData : histData?.data || [];
          customerPlans = items.map((p: any) => {
            const distinctDays = new Set(
              (p.workout_plan_details || []).map((d: any) => d.day_of_week)
            );
            return {
              id: p.id,
              planName: p.plan_name || p.planName,
              goal: p.goal,
              durationWeeks: p.durationWeeks || 4,
              daysPerWeek: distinctDays.size || 3,
              isAiGenerated: true,
            };
          });
        }

        setPlans(customerPlans);
        if (customerPlans.length > 0) {
          setSelectedPlanId(customerPlans[0].id);
        } else {
          setSelectedPlanId("");
        }
      } catch (err) {
        console.error("Error loading AI plans:", err);
      } finally {
        setLoadingPlans(false);
      }
    }

    fetchAiPlans();
  }, [open, customerId]);

  useEffect(() => {
    if (!open || !selectedPlanId || !customerId || !startDate) {
      setPreviewData(null);
      return;
    }

    async function fetchPreview() {
      try {
        setLoadingPreview(true);
        const cpkgParam = selectedCpkgId ? `&cpkgId=${selectedCpkgId}` : "";
        const url = getApiUrl(
          `/workout-plans/${selectedPlanId}/schedule-preview?customerId=${customerId}&startDate=${startDate}${cpkgParam}`
        );
        const res = await authFetch(url);
        if (res.ok) {
          const json = await res.json();
          const rawData = json?.data !== undefined ? json.data : json;
          if (rawData) {
            const data: PreviewData = rawData;
            setPreviewData(data);
            if (data.ptPackage?.cpkgId && !selectedCpkgId) {
              setSelectedCpkgId(data.ptPackage.cpkgId);
            }

            const newConfig: Record<
              number,
              { slotNumber: number; startTime: string; endTime: string }
            > = {};

            if (data.daySchedules && data.daySchedules.length > 0) {
              data.daySchedules.forEach((ds) => {
                const hasAvail = Boolean(
                  ds.hasCustomerAvailability ||
                  ds.availableSlots?.some((a) => a.isCustomerAvailable)
                );

                const recSlot = ds.availableSlots?.find(
                  (a) => a.slotNumber === ds.recommendedSlot?.slotNumber
                );
                const isRecValid =
                  ds.recommendedSlot &&
                  !recSlot?.isBooked &&
                  !recSlot?.hasTrainerConflict &&
                  !recSlot?.isTrainerBusy &&
                  (!hasAvail || recSlot?.isCustomerAvailable);

                const chosenSlot =
                  (isRecValid ? ds.recommendedSlot : null) ||
                  ds.availableSlots?.find(
                    (a) =>
                      (!hasAvail || a.isCustomerAvailable) &&
                      !a.isBooked &&
                      !a.hasTrainerConflict &&
                      !a.isTrainerBusy
                  ) ||
                  ds.availableSlots?.find(
                    (a) => !a.isBooked && !a.hasTrainerConflict && !a.isTrainerBusy
                  ) ||
                  ds.availableSlots?.find((a) => !a.isBooked) ||
                  ds.availableSlots?.[0];

                if (chosenSlot) {
                  newConfig[ds.dayOfWeek] = {
                    slotNumber: chosenSlot.slotNumber || 1,
                    startTime: chosenSlot.startTime,
                    endTime: chosenSlot.endTime,
                  };
                }
              });
            } else {
              const sessionList = data.projectedSessions || data.sessions || [];
              sessionList.forEach((s: any) => {
                const rec = s.recommendedSlot || {
                  slotNumber: s.slotNumber || 2,
                  startTime: s.startTime || "07:00",
                  endTime: s.endTime || "08:30",
                };
                if (!newConfig[s.dayOfWeek]) {
                  newConfig[s.dayOfWeek] = {
                    slotNumber: rec.slotNumber || 2,
                    startTime: rec.startTime,
                    endTime: rec.endTime,
                  };
                }
              });
            }

            setScheduleConfig(newConfig);
          }
        }
      } catch (err) {
        console.error("Error previewing AI schedule:", err);
      } finally {
        setLoadingPreview(false);
      }
    }

    fetchPreview();
  }, [open, selectedPlanId, customerId, startDate, selectedCpkgId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedPlanId) {
      toast.error("Please select an AI-recommended workout plan.");
      return;
    }

    if (!startDate) {
      toast.error("Please select a routine start date.");
      return;
    }

    const todayStr = new Date().toISOString().split("T")[0];
    if (startDate < todayStr) {
      toast.error("Routine start date cannot be in the past.");
      return;
    }

    if (previewData?.daySchedules) {
      for (const ds of previewData.daySchedules) {
        const selected = scheduleConfig[ds.dayOfWeek];
        if (selected) {
          const slotAvail = ds.availableSlots?.find(
            (a) => a.slotNumber === selected.slotNumber
          );
          if (slotAvail?.isTrainerBusy) {
            toast.error(
              `Time slot [Slot ${selected.slotNumber}: ${selected.startTime} - ${selected.endTime}] on ${ds.dayLabel} conflicts with another training session. Please select another slot.`
            );
            return;
          }
          if (slotAvail?.hasTrainerConflict) {
            toast.error(
              `Time slot [Slot ${selected.slotNumber}: ${selected.startTime} - ${selected.endTime}] on ${ds.dayLabel} conflicts with your approved time off. Please select another slot.`
            );
            return;
          }
          if (slotAvail?.isBooked) {
            toast.error(
              `Slot [Slot ${selected.slotNumber}: ${selected.startTime} - ${selected.endTime}] on ${ds.dayLabel} already has a session booked. Please select another slot.`
            );
            return;
          }
          const hasCustomerAvail = Boolean(
            ds.hasCustomerAvailability ||
            ds.availableSlots?.some((a) => a.isCustomerAvailable)
          );
          if (hasCustomerAvail && !slotAvail?.isCustomerAvailable) {
            toast.error(
              `Slot [Slot ${selected.slotNumber}: ${selected.startTime} - ${selected.endTime}] on ${ds.dayLabel} is outside client availability. Please choose an open slot.`
            );
            return;
          }
        }
      }
    }

    if (previewData?.activePlanInfo && previewData.activePlanInfo.futureScheduledSessionsCount > 0) {
      setShowOverrideConfirm(true);
      return;
    }

    await executeAssignment();
  };

  const executeAssignment = async () => {
    try {
      setSubmitting(true);
      setShowOverrideConfirm(false);

      const sessionSchedules = Object.entries(scheduleConfig).map(
        ([dayStr, config]) => ({
          dayOfWeek: Number(dayStr),
          slotNumber: config.slotNumber,
          startTime: config.startTime,
          endTime: config.endTime,
        })
      );

      const payload = {
        customerId,
        startDate,
        cpkgId: selectedCpkgId || undefined,
        sessionSchedules,
        replaceOldPlan: true,
      };

      const res = await authFetch(
        getApiUrl(`/workout-plans/${selectedPlanId}/assign-and-schedule`),
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );

      const json = await res.json();

      if (!res.ok) {
        throw new Error(
          json?.message || "Failed to assign AI plan to this client."
        );
      }

      toast.success(
        json?.message ||
          "AI plan activated and scheduled successfully!"
      );
      onOpenChange(false);
      if (onSuccess) onSuccess();
    } catch (err: any) {
      toast.error(err.message || "Error assigning AI plan.");
    } finally {
      setSubmitting(false);
    }
  };

  const selectedPlan = plans.find((p) => p.id === selectedPlanId);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl w-full bg-[#111622] border border-white/[0.08] text-zinc-100 p-5 sm:p-6 rounded-2xl shadow-2xl max-h-[88vh] overflow-y-auto min-h-0 overscroll-contain custom-scrollbar overflow-x-hidden">
        <DialogHeader>
          <div className="flex items-center gap-2 text-blue-400 text-xs font-bold uppercase tracking-wider mb-1">
            <span>AI Workout Plan & Schedule Assignment</span>
          </div>
          <DialogTitle className="text-lg font-bold text-white flex items-center gap-2">
            <span>Assign AI Plan to {customerName || "Client"}</span>
          </DialogTitle>
          <DialogDescription className="text-xs text-zinc-400">
            The system automatically matches training days against client availability slots to build an optimal weekly schedule.
          </DialogDescription>
        </DialogHeader>
        {loadingPlans ? (
          <div className="py-12 flex flex-col items-center justify-center gap-2 text-zinc-400">
            <Loader2 className="w-6 h-6 animate-spin text-blue-500" />
            <span className="text-xs">Loading AI plans...</span>
          </div>
        ) : plans.length === 0 ? (
          <div className="py-8 px-4 text-center space-y-4 bg-zinc-900/50 border border-zinc-800 rounded-2xl my-2">
            <div className="w-12 h-12 rounded-2xl bg-blue-500/10 border border-blue-500/20 text-blue-400 flex items-center justify-center mx-auto">
              <Bot className="w-6 h-6" />
            </div>
            <div className="max-w-md mx-auto space-y-1">
              <h4 className="text-sm font-bold text-white">
                No AI-recommended plans for this client
              </h4>
              <p className="text-xs text-zinc-400">
                Use the AI Assistant to evaluate InBody biometrics, fitness goals, and training history to generate a personalized routine.
              </p>
            </div>
            <div className="pt-2">
              <Link
                href={`/trainer/customers/${customerId}/ai-plan`}
                onClick={() => onOpenChange(false)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow-sm transition-colors"
              >
                <Sparkles className="w-4 h-4 text-white" />
                <span>Open AI Assistant to Generate Plan</span>
                <ArrowRight className="w-4 h-4 ml-1" />
              </Link>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 pt-2 w-full min-w-0">
            {/* Step 1: Select AI Plan */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-zinc-300 flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <span>1. Select AI-Recommended Plan:</span>
                </span>
                <span className="text-[11px] font-semibold text-blue-400 bg-blue-500/10 border border-blue-500/20 px-2 py-0.5 rounded">
                  {plans.length} AI routines
                </span>
              </label>

              <div className="space-y-2">
                {plans.map((p) => {
                  const isSelected = selectedPlanId === p.id;
                  return (
                    <div
                      key={p.id}
                      onClick={() => setSelectedPlanId(p.id)}
                      className={`p-3 rounded-xl border text-left cursor-pointer transition-all flex items-center justify-between gap-3 ${
                        isSelected
                          ? "bg-blue-600/15 border-blue-500 text-white ring-1 ring-blue-500/50 shadow-sm"
                          : "bg-zinc-900/70 border-zinc-800 text-zinc-300 hover:border-zinc-700 hover:bg-zinc-850"
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0 flex-1">
                        <div
                          className={`w-8 h-8 rounded-lg flex items-center justify-center font-black text-xs shrink-0 ${
                            isSelected
                              ? "bg-blue-600 text-white"
                              : "bg-zinc-800 text-blue-400 border border-zinc-700"
                          }`}
                        >
                          AI
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-white truncate">
                              {p.planName}
                            </span>
                            <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 shrink-0">
                              Routine
                            </span>
                          </div>
                          <p className="text-[11px] text-zinc-400 mt-0.5 truncate">
                            {p.durationWeeks} weeks · {p.daysPerWeek} days/week · Goal: {p.goal}
                          </p>
                        </div>
                      </div>
                      {isSelected && (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Step 2: Start Date & Package Info */}
            <div className="space-y-2.5 pt-1">
              {previewData?.availablePackages && previewData.availablePackages.length > 1 ? (
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-zinc-300">
                    Select PT package for this routine:
                  </label>
                  <div className="space-y-2">
                    {previewData.availablePackages.map((pkg) => {
                      const isSel = (selectedCpkgId || previewData.ptPackage?.cpkgId) === pkg.cpkgId;
                      return (
                        <div
                          key={pkg.cpkgId}
                          onClick={() => setSelectedCpkgId(pkg.cpkgId)}
                          className={`p-2.5 px-3 rounded-xl border text-xs cursor-pointer transition-all flex items-center justify-between gap-3 ${
                            isSel
                              ? "bg-emerald-500/15 border-emerald-500 text-white ring-1 ring-emerald-500 shadow-sm"
                              : "bg-zinc-900/80 border-zinc-800 text-zinc-300 hover:border-zinc-700"
                          }`}
                        >
                          <div className="flex items-center gap-2 min-w-0 flex-1">
                            <span className="font-bold text-white text-xs truncate">
                              {pkg.packageName}
                            </span>
                          </div>
                          <div className="flex items-center gap-3 shrink-0 text-[11px]">
                            <span className="text-zinc-400">Exp: {pkg.endDate}</span>
                            <span className="font-bold text-emerald-400">
                              {pkg.bookableSessions ?? pkg.remainingSessions}/{pkg.totalSessions} sessions available
                              {(pkg.scheduledSessions ?? 0) > 0 && (
                                <span className="text-zinc-400 font-normal ml-1">
                                  ({pkg.scheduledSessions} scheduled)
                                </span>
                              )}
                            </span>
                            {isSel && (
                              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : (packageInfo || previewData?.ptPackage) ? (
                <div className="px-3 py-2 bg-emerald-950/20 border border-emerald-900/40 rounded-xl flex items-center justify-between text-xs">
                  <span className="text-zinc-400">
                    Applied to package:{" "}
                    <strong className="text-white">
                      {packageInfo?.packageName || previewData?.ptPackage?.packageName}
                    </strong>
                  </span>
                  <span className="font-bold text-emerald-400">
                    Remaining: {packageInfo?.remainingSessions ?? previewData?.ptPackage?.remainingSessions ?? 0} sessions
                  </span>
                </div>
              ) : null}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-zinc-300">
                    2. Routine Start Date:
                  </label>
                  <input
                    type="date"
                    min={new Date().toISOString().split("T")[0]}
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    required
                    className="w-full h-10 px-3 bg-zinc-900 border border-zinc-700 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 font-mono"
                  />
                </div>

                <div className="space-y-1.5">
                  <span className="block text-xs font-semibold text-zinc-400">
                    Expected Duration:
                  </span>
                  <div className="w-full h-10 px-3 bg-zinc-900/80 border border-zinc-800 rounded-xl flex items-center">
                    <span className="text-xs font-bold text-emerald-400 truncate">
                      {selectedPlan
                        ? `${selectedPlan.durationWeeks} weeks · ${selectedPlan.daysPerWeek} days/week (${selectedPlan.durationWeeks * selectedPlan.daysPerWeek} sessions)`
                        : "No plan selected"}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Step 3: Match Schedule Slots */}
            <div className="space-y-2 pt-2 border-t border-zinc-800">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-zinc-200 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-emerald-400" />
                  <span>3. Match available slots for weekly workout days:</span>
                </label>
                {loadingPreview && (
                  <span className="text-[11px] text-zinc-400 flex items-center gap-1">
                    <Loader2 className="w-3 h-3 animate-spin text-emerald-400" /> Matching slots...
                  </span>
                )}
              </div>

              {previewData && (
                <div className="space-y-2">
                  {(previewData.daySchedules || []).map((ds) => {
                    const dow = ds.dayOfWeek;
                    const currentCfg = scheduleConfig[dow] || {
                      slotNumber: ds.recommendedSlot?.slotNumber || 2,
                      startTime: ds.recommendedSlot?.startTime || "07:00",
                      endTime: ds.recommendedSlot?.endTime || "08:30",
                    };

                    return (
                      <div
                        key={dow}
                        className="p-2.5 bg-zinc-900/80 border border-zinc-800 rounded-xl flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-2 min-w-0 flex-1">
                          <span className="px-2 py-0.5 min-w-[50px] text-center rounded-lg bg-blue-500/15 border border-blue-500/30 text-blue-400 font-bold text-xs shrink-0 whitespace-nowrap">
                            {ds.dayLabel}
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-semibold text-white truncate">
                              {ds.exercisesCount > 0
                                ? `${ds.exercisesCount} exercises`
                                : selectedPlan?.planName}
                            </p>
                          </div>
                        </div>

                        <div className="shrink-0">
                          <select
                            value={currentCfg.slotNumber}
                            onChange={(e) => {
                              const sNum = Number(e.target.value);
                              const matched = STANDARD_SLOTS.find(
                                (s) => s.slotNumber === sNum
                              );
                              if (matched) {
                                setScheduleConfig((prev) => ({
                                  ...prev,
                                  [dow]: {
                                    slotNumber: matched.slotNumber,
                                    startTime: matched.startTime,
                                    endTime: matched.endTime,
                                  },
                                }));
                              }
                            }}
                            className="w-[220px] sm:w-[245px] px-2 py-1.5 bg-zinc-950 border border-zinc-700 rounded-lg text-xs text-white focus:border-blue-500 cursor-pointer"
                          >
                            {STANDARD_SLOTS.map((sl) => {
                              const slotAvail = ds.availableSlots?.find(
                                (a) => a.slotNumber === sl.slotNumber
                              );
                              const isTrainerBusy = slotAvail?.isTrainerBusy;
                              const hasTrainerConflict = slotAvail?.hasTrainerConflict;
                              const isBooked = slotAvail?.isBooked;
                              const hasCustomerAvail = Boolean(
                                ds.hasCustomerAvailability ||
                                ds.availableSlots?.some((a) => a.isCustomerAvailable)
                              );
                              const isCustomerFree = slotAvail?.isCustomerAvailable;
                              const isLockedBusy = hasCustomerAvail && !isCustomerFree;
                              const isDisabled = Boolean(hasTrainerConflict || isBooked || isLockedBusy);

                              let statusLabel = "";
                              if (isTrainerBusy) {
                                statusLabel = " · Trainer session conflict";
                              } else if (hasTrainerConflict) {
                                statusLabel = " · Trainer on leave";
                              } else if (isBooked) {
                                statusLabel = " · Client has another session";
                              } else if (isLockedBusy) {
                                statusLabel = " · Client busy";
                              } else if (isCustomerFree) {
                                statusLabel = " · Free";
                              }

                              return (
                                <option
                                  key={sl.slotNumber}
                                  value={sl.slotNumber}
                                  disabled={isDisabled}
                                  className={
                                    isDisabled
                                      ? "text-zinc-600 bg-zinc-900 cursor-not-allowed"
                                      : isCustomerFree
                                      ? "text-emerald-300 font-semibold"
                                      : ""
                                  }
                                >
                                  {sl.name} ({sl.startTime} - {sl.endTime}){statusLabel}
                                </option>
                              );
                            })}
                          </select>
                        </div>
                      </div>
                    );
                  })}

                  <div className="space-y-2">
                    <div className="p-3 bg-zinc-900/90 border border-zinc-800 rounded-xl flex items-center justify-between text-xs">
                      <div>
                        <span className="text-zinc-400">Total sessions to schedule: </span>
                        <span className="font-bold text-white">
                          {previewData.totalSchedulableSessions ?? previewData.totalPlannedSessions ?? (selectedPlan ? selectedPlan.durationWeeks * selectedPlan.daysPerWeek : 0)} sessions ({selectedPlan?.durationWeeks} weeks)
                        </span>
                      </div>
                      <div>
                        <span className="text-zinc-400">Available package sessions: </span>
                        <span
                          className={`font-bold ${
                            (previewData.ptPackage?.bookableSessions ?? previewData.ptPackage?.remainingSessions ?? 0) > 0
                              ? "text-emerald-400"
                              : "text-amber-400"
                          }`}
                        >
                          {previewData.ptPackage?.bookableSessions ?? previewData.ptPackage?.remainingSessions ?? 0} sessions
                          {(previewData.ptPackage?.scheduledSessions ?? 0) > 0 && (
                            <span className="text-zinc-400 font-normal ml-1">
                              ({previewData.ptPackage?.scheduledSessions} scheduled)
                            </span>
                          )}
                        </span>
                      </div>
                    </div>

                    <div className="p-2.5 bg-emerald-950/20 border border-emerald-900/40 rounded-xl text-[11px] text-zinc-300">
                      ℹ️ <strong>Advance booking notice:</strong> Sessions must be scheduled at least 12 hours in advance. Sessions too close to current time will automatically shift to the subsequent slot.
                    </div>
                  </div>
                </div>
              )}
            </div>

            <DialogFooter className="pt-3 border-t border-zinc-800 flex items-center justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => onOpenChange(false)}
                className="text-xs bg-zinc-900 border-zinc-700 hover:bg-zinc-800 text-zinc-300 cursor-pointer"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                disabled={submitting || !selectedPlanId}
                className="text-xs font-bold bg-emerald-500 hover:bg-emerald-400 text-zinc-950 shadow-sm cursor-pointer disabled:opacity-50"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin mr-1.5" />
                    Activating...
                  </>
                ) : (
                  "Activate & Schedule Routine"
                )}
              </Button>
            </DialogFooter>
          </form>
        )}

        {showOverrideConfirm && previewData?.activePlanInfo && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in-0 duration-200">
            <div className="bg-[#111622] border border-white/[0.08] rounded-xl max-w-md w-full p-5 shadow-2xl space-y-4 text-zinc-100">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400 flex items-center justify-center shrink-0">
                  <AlertCircle className="w-5 h-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="text-base font-bold text-white">
                    Confirm Plan Replacement
                  </h3>
                  <p className="text-xs text-zinc-400 mt-0.5">
                    Client is currently enrolled in another workout plan
                  </p>
                </div>
              </div>

              <div className="p-3.5 bg-zinc-900/90 border border-zinc-800 rounded-xl text-xs space-y-2">
                <p className="text-zinc-300 leading-relaxed">
                  Client is currently assigned to <strong className="text-white">&quot;{previewData.activePlanInfo.planName}&quot;</strong> with <strong className="text-amber-400">{previewData.activePlanInfo.futureScheduledSessionsCount} upcoming sessions</strong>.
                </p>
                <p className="text-zinc-400 text-[11px] leading-relaxed">
                  Activating the new routine will archive the previous plan and remove pending future sessions to align with gym training policy.
                </p>
              </div>

              <div className="flex items-center justify-end gap-2 pt-1">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={submitting}
                  onClick={() => setShowOverrideConfirm(false)}
                  className="text-xs bg-zinc-900 border-zinc-700 hover:bg-zinc-800 text-zinc-300"
                >
                  Cancel
                </Button>
                <Button
                  type="button"
                  size="sm"
                  disabled={submitting}
                  onClick={executeAssignment}
                  className="text-xs font-bold bg-blue-600 hover:bg-blue-500 text-white shadow-sm"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin mr-1.5" />
                      Replacing...
                    </>
                  ) : (
                    "Agree to Replace"
                  )}
                </Button>
              </div>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
