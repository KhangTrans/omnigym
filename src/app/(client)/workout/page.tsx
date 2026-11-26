"use client";

import React, { useState, useMemo, useEffect, useSyncExternalStore, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { createPortal } from "react-dom";
import useSWR from "swr";
import {
  Clock,
  AlertCircle,
  CheckCircle,
  User,
  Video,
  Loader2,
  Dumbbell,
  Award,
  X,
  Flame,
  Activity,
} from "lucide-react";
import { formatTime } from "@/lib/format";
import { api } from "@/lib/api-client";
import { cn } from "@/lib/utils";
import { Avatar } from "@/components/ops/kit";
import { GymLoader } from "@/components/ui/gym-loader";
import {
  ExerciseItem,
  ExerciseDetailModal,
} from "@/components/customer/exercises";
import {
  CustomerScheduleCalendar,
  CustomerScheduleSession,
  CustomerAvailabilitySlot,
  ScheduledExercise,
  CustomerSessionVerifyModal,
  CustomerRescheduleModal,
  CustomerSessionFeedbackModal,
  CustomerWorkoutFeedbackModal,
} from "@/components/customer/schedule";
import { RoadmapTab, RoadmapExercise } from "@/components/customer/roadmap";
import { CustomerPlateauBanner } from "@/components/customer/plateau";

interface PTPackageSummary {
  cpkgId: string;
  packageName: string;
  trainerTier?: string;
  trainerName?: string;
  totalSessions: number;
  remainingSessions: number;
  startDate: string;
  endDate: string;
}

interface ActivePlanSummary {
  id: string;
  name: string;
  goal?: string;
  durationWeeks?: number;
  totalDaysPerWeek?: number;
}

const emptySubscribe = () => () => {};

function formatLocalDate(d: Date): string {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

// Helper to generate exercise set items
function getExerciseSets(ex: ScheduledExercise) {
  const count = ex.sets > 0 ? ex.sets : 3;
  let repsText = ex.reps?.trim() || "10 - 12";
  if (!repsText.toLowerCase().includes("rep")) {
    repsText = `${repsText} reps`;
  }
  const weightText =
    ex.weightKg && ex.weightKg > 0 ? `${ex.weightKg} kg` : "Bodyweight";

  return Array.from({ length: count }, (_, i) => ({
    set: i + 1,
    reps: repsText,
    weight: weightText,
  }));
}

function formatRestTime(seconds?: number): string {
  if (!seconds || seconds <= 0) return "60s";
  if (seconds < 60) return `${seconds}s`;
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return s > 0 ? `${m}m ${s}s` : `${m} mins`;
}

interface ParsedTrainerFeedback {
  techniqueScore?: number;
  focusScore?: number;
  enduranceScore?: number;
  rpeScore?: number;
  strengths: string;
  improvements?: string;
  recoveryAdvice?: string;
  nextSessionAdjustments?: string[];
}

function parseTrainerFeedback(rawNotes?: string | null): ParsedTrainerFeedback | string | null {
  if (!rawNotes) return null;
  try {
    const parsed = JSON.parse(rawNotes);
    if (parsed && typeof parsed === "object" && parsed.strengths) {
      return parsed as ParsedTrainerFeedback;
    }
  } catch {
    // raw plain text note
  }
  return rawNotes;
}
function ClientWorkoutsPageContent() {
  const searchParams = useSearchParams();
  const dateParam = searchParams?.get("date");
  const highlightParam = searchParams?.get("highlight");

  // Tab chuyển đổi giữa Lịch tập tuần và Lộ trình rèn luyện
  const [activeTab, setActiveTab] = useState<"calendar" | "roadmap">("calendar");

  // Calendar range management
  const [viewMode, setViewMode] = useState<"1week" | "2weeks" | "4weeks">("1week");
  const [startDate, setStartDate] = useState<string>(() => {
    if (typeof window !== "undefined") {
      const urlDate = new URLSearchParams(window.location.search).get("date");
      if (urlDate) {
        const targetDate = new Date(`${urlDate}T00:00:00`);
        if (!isNaN(targetDate.getTime())) {
          const day = targetDate.getDay();
          const diff = (day === 0 ? -6 : 1) - day;
          const targetMonday = new Date(targetDate);
          targetMonday.setDate(targetDate.getDate() + diff);
          return formatLocalDate(targetMonday);
        }
      }
    }
    const now = new Date();
    const day = now.getDay();
    const diff = (day === 0 ? -6 : 1) - day;
    const monday = new Date(now);
    monday.setDate(now.getDate() + diff);
    return formatLocalDate(monday);
  });

  const [highlightDate, setHighlightDate] = useState<string | null>(() => {
    if (typeof window !== "undefined") {
      return new URLSearchParams(window.location.search).get("date");
    }
    return null;
  });

  const clearHighlight = () => {
    setHighlightDate(null);
    try {
      const url = new URL(window.location.href);
      url.searchParams.delete("highlight");
      window.history.replaceState({}, "", url.pathname + (url.searchParams.has("date") ? `?date=${url.searchParams.get("date")}` : ""));
    } catch {}
  };

  // Jump to specific date when navigating from notifications
  useEffect(() => {
    if (dateParam) {
      const targetDate = new Date(`${dateParam}T00:00:00`);
      if (!isNaN(targetDate.getTime())) {
        const day = targetDate.getDay();
        const diff = (day === 0 ? -6 : 1) - day;
        const targetMonday = new Date(targetDate);
        targetMonday.setDate(targetDate.getDate() + diff);
        setStartDate(formatLocalDate(targetMonday));
        setHighlightDate(dateParam);
      }
    }
  }, [dateParam]);

  // Auto-dismiss highlight after 8 seconds
  useEffect(() => {
    if (highlightDate) {
      const timer = setTimeout(() => {
        setHighlightDate(null);
      }, 8000);
      return () => clearTimeout(timer);
    }
  }, [highlightDate]);
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Exercise guide modal
  const [guideExercise, setGuideExercise] = useState<ExerciseItem | null>(null);
  const [isGuideOpen, setIsGuideOpen] = useState(false);
  const [activeGuideName, setActiveGuideName] = useState<string | null>(null);

  // Session detail modal
  const [sessionDetailModalOpen, setSessionDetailModalOpen] = useState(false);
  const [modalSession, setModalSession] = useState<CustomerScheduleSession | null>(null);

  // Reschedule request modal (UC-25)
  const [rescheduleModalOpen, setRescheduleModalOpen] = useState(false);

  // Process reschedule proposal from trainer (UC-26)
  const [isProcessingRescheduleAction, setIsProcessingRescheduleAction] = useState<string | null>(null);
  const [rescheduleActionError, setRescheduleActionError] = useState<string | null>(null);

  // Session verification modal (UC-32)
  const [verifyModalOpen, setVerifyModalOpen] = useState(false);
  const [verifyingSession, setVerifyingSession] = useState<CustomerScheduleSession | null>(null);

  // Post-Session Feedback modal (UC-62)
  const [feedbackModalOpen, setFeedbackModalOpen] = useState(false);
  const [feedbackSession, setFeedbackSession] = useState<CustomerScheduleSession | null>(null);

  // Customer Post-Session Feedback modal (UC-31)
  const [customerFeedbackModalOpen, setCustomerFeedbackModalOpen] = useState(false);
  const [customerFeedbackSession, setCustomerFeedbackSession] = useState<CustomerScheduleSession | null>(null);

  // Reschedule eligibility check (BR-042: At least 4 hours advance notice, not in past, not pending)
  const isRescheduleDisabled = useMemo(() => {
    if (!modalSession || modalSession.status !== "SCHEDULED") return true;
    if (modalSession.rescheduleTime) return true;
    if (modalSession.canReschedule === false) return true;
    if (((modalSession as any)?.rescheduleCount || 0) >= 2) return true;

    try {
      let sessionStartMs = 0;
      if (modalSession.startTime && modalSession.startTime.includes("T")) {
        sessionStartMs = new Date(modalSession.startTime).getTime();
      } else if (modalSession.date && modalSession.startTime) {
        sessionStartMs = new Date(`${modalSession.date}T${modalSession.startTime}:00`).getTime();
      }

      if (sessionStartMs > 0) {
        const diffHours = (sessionStartMs - Date.now()) / (1000 * 60 * 60);
        if (diffHours < 4) return true;
      }
    } catch {
      return true;
    }
    return false;
  }, [modalSession]);

  const rescheduleDisabledReason = useMemo(() => {
    if (!modalSession) return "";
    if (modalSession.status !== "SCHEDULED") return "Chỉ có thể dời lịch ca tập sắp diễn ra";
    if (modalSession.rescheduleTime) return "Yêu cầu dời lịch đang chờ Huấn luyện viên phản hồi";
    if (((modalSession as any)?.rescheduleCount || 0) >= 2) return "Buổi tập đã đạt giới hạn dời lịch tối đa (2 lần) theo quy định";
    try {
      let sessionStartMs = 0;
      if (modalSession.startTime && modalSession.startTime.includes("T")) {
        sessionStartMs = new Date(modalSession.startTime).getTime();
      } else if (modalSession.date && modalSession.startTime) {
        sessionStartMs = new Date(`${modalSession.date}T${modalSession.startTime}:00`).getTime();
      }
      if (sessionStartMs > 0) {
        if (sessionStartMs <= Date.now()) return "Buổi tập đã qua thời gian bắt đầu";
        const diffHours = (sessionStartMs - Date.now()) / (1000 * 60 * 60);
        if (diffHours < 4) return "Không thể dời lịch khi cách giờ tập dưới 4 tiếng";
      }
    } catch {
      // ignore
    }
    if (modalSession.canReschedule === false) return "Không đủ điều kiện dời lịch";
    return "";
  }, [modalSession]);

  // Hydration safety for React Portals
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  // Prevent background scroll when session modal is open
  useEffect(() => {
    if (sessionDetailModalOpen) {
      const originalStyle = window.getComputedStyle(document.body).overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = originalStyle;
      };
    }
  }, [sessionDetailModalOpen]);

  // Restore view mode from localStorage
  useEffect(() => {
    try {
      const savedMode = localStorage.getItem("omnigym_customer_calendar_viewmode");
      if (savedMode === "1week" || savedMode === "2weeks" || savedMode === "4weeks") {
        setViewMode(savedMode);
      }
    } catch {}
  }, []);

  const handleViewModeChange = (mode: "1week" | "2weeks" | "4weeks") => {
    setViewMode(mode);
    try {
      localStorage.setItem("omnigym_customer_calendar_viewmode", mode);
    } catch {}
  };

  const daysCount = viewMode === "1week" ? 7 : viewMode === "2weeks" ? 14 : 28;
  const endDate = useMemo(() => {
    const d = new Date(startDate);
    d.setDate(d.getDate() + daysCount - 1);
    return formatLocalDate(d);
  }, [startDate, daysCount]);

  const handlePrevPeriod = () => {
    const d = new Date(startDate);
    d.setDate(d.getDate() - daysCount);
    setStartDate(formatLocalDate(d));
  };

  const handleNextPeriod = () => {
    const d = new Date(startDate);
    d.setDate(d.getDate() + daysCount);
    setStartDate(formatLocalDate(d));
  };

  const handleToday = () => {
    const now = new Date();
    const day = now.getDay();
    const diff = (day === 0 ? -6 : 1) - day;
    const monday = new Date(now);
    monday.setDate(now.getDate() + diff);
    setStartDate(formatLocalDate(monday));
  };

  // FETCH SWR WORKOUT SCHEDULE (UC-24)
  const queryParams = useMemo(() => {
    const p = new URLSearchParams();
    p.set("startDate", startDate);
    p.set("viewMode", viewMode);
    return p.toString();
  }, [startDate, viewMode]);

  const { data, error, isLoading, mutate } = useSWR<{
    data: {
      sessions: CustomerScheduleSession[];
      availabilities: CustomerAvailabilitySlot[];
      ptPackage: PTPackageSummary | null;
      activePlan: ActivePlanSummary | null;
    };
  }>(`/api/workout-plans/my-calendar?${queryParams}`, (url: string) =>
    api.get(url)
  );

  const sessions = data?.data?.sessions || [];
  const availabilities = data?.data?.availabilities || [];
  const ptPackage = data?.data?.ptPackage || null;

  // Live session synchronization for Customer (UC-47.1 / AF-2)
  const { data: liveRes } = useSWR<{ data: any } | any>(
    "/api/workout-plans/customer/active-live-session",
    (url: string) => api.get(url),
    { refreshInterval: 5000 }
  );
  const activeLiveSession =
    (liveRes && "data" in liveRes ? liveRes.data : liveRes) || null;

  const [liveElapsedSeconds, setLiveElapsedSeconds] = useState(0);

  useEffect(() => {
    if (!activeLiveSession?.isLive || !activeLiveSession?.startedAt) {
      setLiveElapsedSeconds(0);
      return;
    }

    if (activeLiveSession.isPaused) {
      setLiveElapsedSeconds(activeLiveSession.elapsedSeconds || 0);
      return;
    }

    const baseElapsed = activeLiveSession.elapsedSeconds || 0;
    const fetchTimestamp = Date.now();
    setLiveElapsedSeconds(baseElapsed);

    const timer = setInterval(() => {
      const deltaSeconds = Math.floor((Date.now() - fetchTimestamp) / 1000);
      setLiveElapsedSeconds(baseElapsed + deltaSeconds);
    }, 1000);

    return () => clearInterval(timer);
  }, [
    activeLiveSession?.isLive,
    activeLiveSession?.startedAt,
    activeLiveSession?.isPaused,
    activeLiveSession?.elapsedSeconds,
  ]);

  const liveMm = String(Math.floor(liveElapsedSeconds / 60)).padStart(2, "0");
  const liveSs = String(liveElapsedSeconds % 60).padStart(2, "0");

  // Selected session
  const selectedSession = useMemo(() => {
    if (!selectedSessionId) return null;
    return sessions.find((s: CustomerScheduleSession) => s.id === selectedSessionId) || null;
  }, [sessions, selectedSessionId]);

  // Statistics
  const { completedCount, scheduledCount } = useMemo(() => {
    let completed = 0;
    let scheduled = 0;
    for (const s of sessions) {
      if (s.status === "COMPLETED") completed++;
      else if (s.status === "SCHEDULED") scheduled++;
    }
    return { completedCount: completed, scheduledCount: scheduled };
  }, [sessions]);

  // Quick toast message
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  // Process reschedule proposal from trainer (UC-26: Accept or Decline)
  const handleCustomerProcessReschedule = async (action: "ACCEPT" | "DECLINE") => {
    if (!modalSession) return;
    setIsProcessingRescheduleAction(action);
    setRescheduleActionError(null);
    try {
      const res = await api.post<{ message?: string }>(
        `/api/workout-plans/sessions/${modalSession.id}/customer-reschedule-response`,
        { action }
      );
      const msg =
        res?.message ||
        (action === "ACCEPT"
          ? "Reschedule proposal accepted! Workout schedule has been updated."
          : "Reschedule proposal declined. Original schedule preserved.");
      showToast(msg);
      setSessionDetailModalOpen(false);
      await mutate();
    } catch (err: unknown) {
      const errorObj = err as Error;
      setRescheduleActionError(
        errorObj?.message || "Failed to process reschedule response. Please try again!"
      );
    } finally {
      setIsProcessingRescheduleAction(null);
    }
  };

  // Open reschedule modal (UC-25)
  const handleOpenRescheduleModal = (session: CustomerScheduleSession) => {
    if (session.hoursUntilStart < 4) {
      showToast(
        "Rescheduling is only permitted at least 4 hours prior to session start time."
      );
      return;
    }
    setRescheduleModalOpen(true);
  };

  // Open exercise guide with direct video and details from scheduled exercise
  const handleOpenExerciseGuide = async (
    scheduledEx?: ScheduledExercise | null,
    fallbackName?: string,
    fallbackMuscle?: string,
    note?: string
  ) => {
    const exerciseName = scheduledEx?.name || fallbackName || "";
    setActiveGuideName(exerciseName);

    // 1. Nếu ca tập đã có sẵn videoUrl và thông tin đầy đủ, mở modal ngay lập tức
    if (scheduledEx?.videoUrl) {
      setGuideExercise({
        id: scheduledEx.id || "ex-temp",
        name: scheduledEx.name,
        muscle_group: scheduledEx.muscleGroup || fallbackMuscle || "General",
        equipment: scheduledEx.equipment || "Standard",
        level: "Beginner",
        videoUrl: scheduledEx.videoUrl,
        instruction:
          note || "Maintain proper form and contract the target muscle group throughout the movement.",
        isCustom: false,
        acc_id: null,
      });
      setIsGuideOpen(true);
      setActiveGuideName(null);
      return;
    }

    // 2. Nếu chưa có videoUrl trong session, thử truy vấn chi tiết bài tập theo UUID hoặc search tên
    try {
      if (scheduledEx?.id && scheduledEx.id.length > 20) {
        // Thử lấy trực tiếp theo ID bài tập
        const byIdRes = await api.get<{ data: ExerciseItem } | ExerciseItem>(
          `/api/exercises/${scheduledEx.id}`
        );
        const exData =
          byIdRes && "data" in byIdRes && (byIdRes as { data: ExerciseItem }).data
            ? (byIdRes as { data: ExerciseItem }).data
            : (byIdRes as ExerciseItem);
        if (exData && exData.id) {
          setGuideExercise(exData);
          setIsGuideOpen(true);
          return;
        }
      }

      // Tìm kiếm theo tham số chuẩn `search` của Backend DTO (thay vì `keyword`)
      const searchRes = await api.get<{ data: ExerciseItem[] } | ExerciseItem[]>(
        `/api/exercises?search=${encodeURIComponent(exerciseName)}&limit=5`
      );
      const list = Array.isArray(searchRes)
        ? searchRes
        : searchRes?.data || [];

      if (list.length > 0) {
        // Tìm bài tập khớp tên nhất có videoUrl
        const matched =
          list.find(
            (e) =>
              e.name.toLowerCase().trim() === exerciseName.toLowerCase().trim() &&
              Boolean(e.videoUrl)
          ) ||
          list.find(
            (e) =>
              e.name.toLowerCase().trim() === exerciseName.toLowerCase().trim()
          ) ||
          list[0];

        setGuideExercise(matched);
        setIsGuideOpen(true);
      } else {
        setGuideExercise({
          id: scheduledEx?.id || "ex-temp",
          name: exerciseName,
          muscle_group: scheduledEx?.muscleGroup || fallbackMuscle || "General",
          equipment: scheduledEx?.equipment || "Standard",
          level: "Beginner",
          videoUrl: scheduledEx?.videoUrl || "",
          instruction:
            note || "Maintain proper form and contract the target muscle group.",
          isCustom: false,
          acc_id: null,
        });
        setIsGuideOpen(true);
      }
    } catch {
      setGuideExercise({
        id: scheduledEx?.id || "ex-temp",
        name: exerciseName,
        muscle_group: scheduledEx?.muscleGroup || fallbackMuscle || "General",
        equipment: scheduledEx?.equipment || "Standard",
        level: "Beginner",
        videoUrl: scheduledEx?.videoUrl || "",
        instruction:
          note || "Maintain proper form and contract the target muscle group.",
        isCustom: false,
        acc_id: null,
      });
      setIsGuideOpen(true);
    } finally {
      setActiveGuideName(null);
    }
  };

  // Mở ExerciseDetailModal khi chọn bài tập trên lộ trình rèn luyện (UC-27 / UC-28)
  const handleRoadmapSelectExercise = (exercise: RoadmapExercise) => {
    setGuideExercise({
      id: exercise.id,
      name: exercise.name,
      muscle_group: exercise.muscleGroup,
      equipment: exercise.equipment || null,
      level: exercise.level || "Trung bình",
      videoUrl: exercise.videoUrl || null,
      instruction:
        exercise.instruction ||
        "Duy trì đúng tư thế kỹ thuật, hít thở đều và kiểm soát cơ bắp mục tiêu trong suốt bài tập.",
      isCustom: false,
      acc_id: null,
    });
    setIsGuideOpen(true);
  };

  return (
    <div className="space-y-6 pb-20 max-w-7xl mx-auto px-4 sm:px-6">
      {/* Toast Alert */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 rounded-2xl bg-zinc-900 border border-emerald-500/40 text-emerald-400 p-4 shadow-2xl flex items-center gap-3 animate-in fade-in slide-in-from-bottom-4">
          <CheckCircle className="size-5 shrink-0 text-emerald-400" />
          <span className="text-xs font-semibold">{toastMessage}</span>
        </div>
      )}

      {/* TOP BAR */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pt-2">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 rounded-full">
              Workouts & Fitness
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
            {activeTab === "calendar" ? "My Training Schedule" : "Training Roadmap"}
          </h1>
          <p className="text-xs sm:text-sm text-zinc-400">
            {activeTab === "calendar"
              ? "Track sessions with your trainer, independent workouts, and verify session completions"
              : "Personalized training roadmap structured across weekly sessions designed by your trainer"}
          </p>
        </div>
      </div>

      {/* NAVIGATION TABS */}
      <div className="grid grid-cols-2 sm:flex items-center gap-2 border-b border-zinc-800 pb-3">
        <button
          type="button"
          onClick={() => setActiveTab("calendar")}
          className={cn(
            "flex items-center justify-center gap-1.5 sm:gap-2 px-2.5 sm:px-4 py-2.5 min-h-[44px] sm:min-h-0 rounded-xl font-semibold text-xs sm:text-sm whitespace-nowrap transition-all cursor-pointer",
            activeTab === "calendar"
              ? "bg-emerald-500 text-zinc-950 shadow-md shadow-emerald-500/20"
              : "text-zinc-400 hover:text-white hover:bg-zinc-800/60"
          )}
        >
          <Clock className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
          <span>Training Schedule</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("roadmap")}
          className={cn(
            "flex items-center justify-center gap-1.5 sm:gap-2 px-2.5 sm:px-4 py-2.5 min-h-[44px] sm:min-h-0 rounded-xl font-semibold text-xs sm:text-sm whitespace-nowrap transition-all cursor-pointer",
            activeTab === "roadmap"
              ? "bg-emerald-500 text-zinc-950 shadow-md shadow-emerald-500/20"
              : "text-zinc-400 hover:text-white hover:bg-zinc-800/60"
          )}
        >
          <Dumbbell className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
          <span>Training Roadmap</span>
        </button>
      </div>

      {/* TAB CONTENT: CALENDAR OR ROADMAP */}
      {/* UC-61: Training Plateau Alert & Coach Guidance Banner */}
      <CustomerPlateauBanner />

      {activeTab === "calendar" ? (
        <>
          {/* LIVE WORKOUT ACTIVITY BANNER (UC-47.1 / AF-2) */}
          {activeLiveSession && activeLiveSession.isLive && (
            <div className="rounded-2xl border border-emerald-500/40 bg-emerald-500/10 p-4 sm:p-5 text-white shadow-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="relative flex size-12 items-center justify-center rounded-2xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 shrink-0">
                  <Activity className="size-6 animate-pulse" />
                  <span className="absolute -top-1 -right-1 flex size-3">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full size-3 bg-emerald-500"></span>
                  </span>
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                      Live Workout Session In Progress
                    </span>
                    {activeLiveSession.isPaused && (
                      <span className="text-[10px] font-semibold bg-amber-500/20 text-amber-300 border border-amber-500/30 px-2 py-0.5 rounded-full">
                        Paused
                      </span>
                    )}
                  </div>
                  <p className="text-sm sm:text-base font-bold text-white mt-0.5">
                    1:1 Live training session with Coach {activeLiveSession.trainerName} is in progress. Started at {formatTime(activeLiveSession.startedAt)}!
                  </p>
                  <p className="text-xs text-zinc-300 mt-0.5">
                    Elapsed time: <span className="font-mono font-bold text-emerald-300">{liveMm}:{liveSs}</span>
                    {activeLiveSession.planName && (
                      <span className="ml-2 text-zinc-400">• {activeLiveSession.planName}</span>
                    )}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* KPI METRICS & PT PACKAGE INFO */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {/* Completed */}
            <div className="rounded-2xl border border-zinc-800 bg-[#0e1626]/80 p-4 shadow-sm">
              <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 block mb-1">
                Completed Sessions
              </span>
              <div className="text-2xl font-black tracking-tight text-white">
                {completedCount} <span className="text-xs font-normal text-zinc-400">sessions</span>
              </div>
              <div className="mt-1 flex items-center gap-1.5 text-[11px] text-emerald-400">
                <CheckCircle className="size-3" /> Verified completed
              </div>
            </div>

            {/* Scheduled */}
            <div className="rounded-2xl border border-zinc-800 bg-[#0e1626]/80 p-4 shadow-sm">
              <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 block mb-1">
                Upcoming Sessions
              </span>
              <div className="text-2xl font-black tracking-tight text-white">
                {scheduledCount} <span className="text-xs font-normal text-zinc-400">sessions</span>
              </div>
              <div className="mt-1 flex items-center gap-1.5 text-[11px] text-cyan-400">
                <Clock className="size-3 text-cyan-400" /> Upcoming on calendar
              </div>
            </div>

            {/* PT Package */}
            <div className="col-span-2 lg:col-span-1 rounded-2xl border border-zinc-800 bg-[#0e1626]/80 p-4 shadow-sm">
              <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 block mb-1">
                Your PT Package
              </span>
              <div className="text-base font-bold text-white truncate" title={ptPackage?.packageName}>
                {ptPackage?.packageName || "Personal Training"}
              </div>
              <div className="mt-1 text-[11px] text-emerald-400 font-mono tabular-nums">
                {ptPackage?.remainingSessions ?? 0}/{ptPackage?.totalSessions ?? 0} sessions remaining
              </div>
            </div>

            {/* Trainer */}
            <div className="col-span-2 lg:col-span-1 rounded-2xl border border-zinc-800 bg-[#0e1626]/80 p-4 shadow-sm">
              <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 block mb-1">
                Assigned Trainer
              </span>
              <div className="text-base font-bold text-white truncate">
                {ptPackage?.trainerName || "1:1 Personal Trainer"}
              </div>
              <div className="mt-1 flex items-center gap-1.5 text-[11px] text-emerald-400">
                <User className="size-3 text-emerald-400 shrink-0" /> 1:1 Dedicated Coach
              </div>
            </div>
          </div>

          {/* MAIN SCHEDULE CALENDAR */}
          <div className="rounded-3xl border border-zinc-800 bg-[#0c1424] shadow-xl overflow-hidden p-4 sm:p-6">
            <div className="relative">
              {isLoading && (
                <div className="absolute inset-0 bg-[#0c1424]/75 backdrop-blur-xs flex items-center justify-center z-20 rounded-2xl">
                  <GymLoader size="md" label="Loading workout schedule..." />
                </div>
              )}

              {error ? (
                <div className="p-10 text-center space-y-3">
                  <div className="w-12 h-12 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-400 flex items-center justify-center mx-auto">
                    <Dumbbell className="w-6 h-6" />
                  </div>
                  <p className="text-sm font-bold text-white">
                    Unable to load workout schedule
                  </p>
                  <p className="text-xs text-zinc-400 max-w-sm mx-auto">
                    {error.message && !error.message.includes("<")
                      ? error.message
                      : "We could not retrieve your training calendar. Please try refreshing or checking your connection."}
                  </p>
                  <button
                    type="button"
                    onClick={() => mutate()}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 text-xs font-bold transition cursor-pointer shadow-lg shadow-emerald-500/20"
                  >
                    Retry
                  </button>
                </div>
              ) : (
                <CustomerScheduleCalendar
                  sessions={sessions}
                  availabilities={availabilities}
                  startDate={startDate}
                  endDate={endDate}
                  onPrevPeriod={handlePrevPeriod}
                  onNextPeriod={handleNextPeriod}
                  onToday={handleToday}
                  viewMode={viewMode}
                  onChangeViewMode={handleViewModeChange}
                  selectedSessionId={selectedSessionId}
                  targetDate={highlightDate}
                  onSelectSession={(session) => {
                    clearHighlight();
                    setSelectedSessionId(session.id);
                    if (session.status === "COMPLETED") {
                      setFeedbackSession(session);
                      setFeedbackModalOpen(true);
                    } else {
                      setModalSession(session);
                      setSessionDetailModalOpen(true);
                    }
                  }}
                  onViewFeedback={(session) => {
                    clearHighlight();
                    setSelectedSessionId(session.id);
                    setFeedbackSession(session);
                    setFeedbackModalOpen(true);
                  }}
                  onGiveFeedback={(session) => {
                    clearHighlight();
                    setSelectedSessionId(session.id);
                    setCustomerFeedbackSession(session);
                    setCustomerFeedbackModalOpen(true);
                  }}
                />
              )}
            </div>
          </div>
        </>
      ) : (
        <RoadmapTab onSelectExercise={handleRoadmapSelectExercise} />
      )}

      {/* SESSION DETAIL MODAL */}
      {sessionDetailModalOpen && modalSession && isClient &&
        createPortal(
          <div
            className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-6 bg-black/40 backdrop-blur-[2px] animate-fade-in"
            style={{ isolation: "isolate" }}
            onClick={() => setSessionDetailModalOpen(false)}
          >
            <div
              className="relative w-full max-w-4xl max-h-[88vh] flex flex-col rounded-3xl border border-white/[0.08] bg-[#0c1424] shadow-2xl text-white overflow-hidden text-left"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Close button */}
              <button
                type="button"
                onClick={() => setSessionDetailModalOpen(false)}
                className="absolute right-4 top-4 rounded-xl p-2 text-zinc-400 hover:bg-white/[0.06] hover:text-white z-10 transition cursor-pointer"
              >
                <X className="size-5" />
              </button>

              {/* Modal Header */}
              <div className="flex items-start gap-4 p-5 sm:p-6 border-b border-white/[0.07] bg-[#111622] shrink-0 pr-12">
                <div className="flex size-12 items-center justify-center rounded-2xl bg-cyan-500/15 text-cyan-400 border border-cyan-500/30 shrink-0">
                  <Dumbbell className="size-6" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[10px] font-mono font-bold text-emerald-400 uppercase tracking-wider bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-md">
                      {modalSession.dayLabel} · {modalSession.date}
                    </span>
                    <span className="text-[10px] font-mono font-semibold text-cyan-300 bg-cyan-500/10 border border-cyan-500/20 px-2 py-0.5 rounded-md">
                      {modalSession.startTime} – {modalSession.endTime}
                    </span>
                  </div>
                  <h3 className="text-xl font-black text-white mt-1.5 tracking-tight">
                    {modalSession.planName}
                  </h3>
                </div>
              </div>

              {/* Modal Body */}
              <div
                style={{ colorScheme: "dark" }}
                className="flex-1 overflow-y-auto min-h-0 p-5 sm:p-6 space-y-5 overscroll-contain custom-scrollbar"
              >
                {/* Pending Reschedule Review & Action (UC-26) */}
                {modalSession.rescheduleTime && (
                  <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-4 text-xs space-y-3">
                    <div className="flex items-start gap-3">
                      <Clock className="size-5 shrink-0 text-amber-400 mt-0.5" />
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex items-center justify-between gap-2 flex-wrap">
                          <span className="font-bold text-amber-300 text-sm">
                            Reschedule Proposal Pending
                          </span>
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                            Awaiting Your Decision
                          </span>
                        </div>
                        <p className="text-zinc-200">
                          <span className="text-zinc-400">Proposed New Time: </span>
                          <strong className="text-white font-mono">
                            {new Date(modalSession.rescheduleTime).toLocaleString("en-US", {
                              weekday: "short",
                              year: "numeric",
                              month: "short",
                              day: "numeric",
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </strong>
                        </p>
                        {modalSession.rescheduleReason && (
                          <p className="text-zinc-300 text-[11px] bg-black/20 p-2 rounded-xl border border-white/5">
                            <span className="text-zinc-400 font-semibold">Coach Reason: </span>
                            &ldquo;{modalSession.rescheduleReason}&rdquo;
                          </p>
                        )}
                      </div>
                    </div>

                    {rescheduleActionError && (
                      <div className="p-2.5 bg-rose-500/10 border border-rose-500/20 rounded-xl text-rose-400 text-xs">
                        {rescheduleActionError}
                      </div>
                    )}

                    {/* Customer Action Buttons */}
                    <div className="flex items-center justify-end gap-2.5 pt-1 border-t border-amber-500/20">
                      <button
                        type="button"
                        disabled={Boolean(isProcessingRescheduleAction)}
                        onClick={() => handleCustomerProcessReschedule("DECLINE")}
                        className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-white/[0.04] hover:bg-rose-500/10 hover:border-rose-500/30 text-zinc-300 hover:text-rose-300 border border-white/10 transition cursor-pointer disabled:opacity-50 flex items-center gap-1.5"
                      >
                        {isProcessingRescheduleAction === "DECLINE" ? (
                          <>
                            <Loader2 className="size-3.5 animate-spin" />
                            <span>Declining...</span>
                          </>
                        ) : (
                          <>
                            <X className="size-3.5" />
                            <span>Decline</span>
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        disabled={Boolean(isProcessingRescheduleAction)}
                        onClick={() => handleCustomerProcessReschedule("ACCEPT")}
                        className="px-4 py-2 rounded-xl text-xs font-bold bg-emerald-500 hover:bg-emerald-400 text-zinc-950 transition cursor-pointer disabled:opacity-50 flex items-center gap-1.5 shadow-md shadow-emerald-500/20"
                      >
                        {isProcessingRescheduleAction === "ACCEPT" ? (
                          <>
                            <Loader2 className="size-3.5 animate-spin" />
                            <span>Accepting...</span>
                          </>
                        ) : (
                          <>
                            <CheckCircle className="size-3.5" />
                            <span>Accept New Time</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                )}

                {/* Pending Completion Verification Alert (UC-32) */}
                {modalSession.status === "SCHEDULED" && modalSession.completionRequestedAt && (
                  <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-2xl p-3.5 flex items-center justify-between gap-3 text-xs text-emerald-300">
                    <div className="flex items-start gap-2.5">
                      <CheckCircle className="size-4 shrink-0 text-emerald-400 mt-0.5" />
                      <div>
                        <span className="font-bold">Completion Sign-off Requested:</span>
                        <p className="text-zinc-300 mt-0.5">
                          Coach {modalSession.trainerName} has requested session sign-off. Please verify with your 6-digit OTP or scan the QR code.
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setVerifyingSession(modalSession);
                        setVerifyModalOpen(true);
                      }}
                      className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-emerald-500 hover:bg-emerald-400 text-black transition shrink-0 cursor-pointer shadow-md shadow-emerald-500/20"
                    >
                      Verify Now
                    </button>
                  </div>
                )}

                {/* Trainer & Package Info Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-[#090d14] border border-white/[0.07]">
                    <Avatar
                      name={modalSession.trainerName}
                      src={modalSession.trainer?.avatarUrl || undefined}
                      className="size-11 border-2 border-emerald-500/30 shrink-0 shadow-sm"
                    />
                    <div className="min-w-0">
                      <span className="text-zinc-400 text-[10px] uppercase font-bold tracking-wider block">
                        Assigned Trainer
                      </span>
                      <span className="font-bold text-white text-sm block truncate">
                        {modalSession.trainerName}
                      </span>
                      {modalSession.trainer?.phone && (
                        <span className="text-[11px] text-zinc-400 font-mono block">
                          {modalSession.trainer.phone}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between p-3.5 rounded-2xl bg-[#090d14] border border-white/[0.07]">
                    <div>
                      <span className="text-zinc-400 text-[10px] uppercase font-bold tracking-wider block">
                        Active Package
                      </span>
                      <span className="font-bold text-emerald-400 text-sm block truncate">
                        {modalSession.packageName}
                      </span>
                    </div>
                    <span className="text-[10px] text-emerald-400 font-medium bg-emerald-500/10 border border-emerald-500/20 px-2 py-1 rounded-lg">
                      1:1 Coaching
                    </span>
                  </div>
                </div>

                {/* Trainer Post-Session Evaluation / Notes (UC-47.3) */}
                {(() => {
                  const parsed = parseTrainerFeedback(modalSession.sessionNotes);
                  if (!parsed) return null;

                  if (typeof parsed === "string") {
                    return (
                      <div className="p-3.5 bg-amber-500/10 border border-amber-500/20 rounded-2xl text-xs text-amber-300 flex items-start gap-2.5">
                        <span className="font-bold uppercase tracking-wider text-[10px] bg-amber-500/20 text-amber-300 px-1.5 py-0.5 rounded border border-amber-500/30 shrink-0 mt-0.5">
                          Trainer Notes
                        </span>
                        <span className="leading-relaxed flex-1">{parsed}</span>
                      </div>
                    );
                  }

                  return (
                    <div className="p-4 sm:p-5 rounded-2xl bg-zinc-900/80 border border-emerald-500/30 space-y-4 shadow-lg shadow-emerald-500/5">
                      <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
                        <div className="flex items-center gap-2">
                          <div className="size-7 rounded-lg bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                            <Award className="size-4" />
                          </div>
                          <div>
                            <h4 className="text-xs font-bold text-white uppercase tracking-wider">
                              Trainer Post-Session Evaluation
                            </h4>
                            <p className="text-[11px] text-zinc-400">
                              Professional feedback recorded by Coach {modalSession.trainerName}
                            </p>
                          </div>
                        </div>
                        <span className="text-[10px] font-mono font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-md uppercase">
                          Evaluated
                        </span>
                      </div>

                      {/* 4 Score Metrics */}
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                        <div className="p-2.5 rounded-xl bg-zinc-950/60 border border-white/[0.06] text-center">
                          <span className="text-[10px] uppercase font-bold text-zinc-400 block tracking-wider">
                            Technique
                          </span>
                          <span className="text-base font-black font-mono text-emerald-400 block mt-0.5">
                            {parsed.techniqueScore ?? 8}<span className="text-xs text-zinc-500 font-normal">/10</span>
                          </span>
                        </div>
                        <div className="p-2.5 rounded-xl bg-zinc-950/60 border border-white/[0.06] text-center">
                          <span className="text-[10px] uppercase font-bold text-zinc-400 block tracking-wider">
                            Focus
                          </span>
                          <span className="text-base font-black font-mono text-cyan-400 block mt-0.5">
                            {parsed.focusScore ?? 8}<span className="text-xs text-zinc-500 font-normal">/10</span>
                          </span>
                        </div>
                        <div className="p-2.5 rounded-xl bg-zinc-950/60 border border-white/[0.06] text-center">
                          <span className="text-[10px] uppercase font-bold text-zinc-400 block tracking-wider">
                            Endurance
                          </span>
                          <span className="text-base font-black font-mono text-purple-400 block mt-0.5">
                            {parsed.enduranceScore ?? 7}<span className="text-xs text-zinc-500 font-normal">/10</span>
                          </span>
                        </div>
                        <div className="p-2.5 rounded-xl bg-zinc-950/60 border border-white/[0.06] text-center">
                          <span className="text-[10px] uppercase font-bold text-zinc-400 block tracking-wider">
                            Exertion
                          </span>
                          <span className="text-base font-black font-mono text-emerald-400 block mt-0.5">
                            {parsed.rpeScore ?? 7}<span className="text-xs text-zinc-500 font-normal">/10</span>
                          </span>
                        </div>
                      </div>

                      {/* Strengths */}
                      <div className="p-3 rounded-xl bg-emerald-500/5 border border-emerald-500/15 space-y-1">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                          <CheckCircle className="size-3" />
                          <span>Member Performance & Attitude</span>
                        </span>
                        <p className="text-xs text-zinc-200 leading-relaxed">
                          {parsed.strengths}
                        </p>
                      </div>

                      {/* Improvements / Form Correction */}
                      {parsed.improvements && (
                        <div className="p-3 rounded-xl bg-amber-500/5 border border-amber-500/15 space-y-1">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
                            <AlertCircle className="size-3" />
                            <span>Form Correction & Technical Errors</span>
                          </span>
                          <p className="text-xs text-zinc-200 leading-relaxed">
                            {parsed.improvements}
                          </p>
                        </div>
                      )}

                      {/* Additional Notes */}
                      {parsed.recoveryAdvice && (
                        <div className="p-3 rounded-xl bg-white/[0.03] border border-white/[0.08] space-y-1">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
                            <span>Additional Notes</span>
                          </span>
                          <p className="text-xs text-zinc-200 leading-relaxed">
                            {parsed.recoveryAdvice}
                          </p>
                        </div>
                      )}


                    </div>
                  );
                })()}

                {/* Exercise List - Only displayed for upcoming sessions */}
                {modalSession.status !== "COMPLETED" && (
                <div className="space-y-3.5">
                  <div className="flex items-center justify-between px-0.5">
                    <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-wider flex items-center gap-2">
                      <span>Exercise List</span>
                      <span className="text-emerald-400 font-mono">
                        ({modalSession.exercises.length} exercises)
                      </span>
                    </h4>
                    <span className="text-xs text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 rounded-full font-medium">
                      {modalSession.dayLabel}
                    </span>
                  </div>

                  {modalSession.exercises.length === 0 ? (
                    <div className="text-center py-10 px-4 rounded-2xl border border-dashed border-white/[0.08] bg-[#090d14]">
                      <Dumbbell className="size-8 mx-auto text-zinc-600 mb-2" />
                      <p className="text-xs text-zinc-400">
                        No exercises assigned for this session yet.
                      </p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {modalSession.exercises.map((ex, idx) => (
                        <div
                          key={ex.id || idx}
                          className="rounded-2xl border border-white/[0.08] bg-[#090d14] p-4 shadow-sm hover:border-white/20 transition-all flex flex-col justify-between"
                        >
                          <div>
                            {/* Exercise Card Header */}
                            <div className="flex items-start justify-between gap-2 mb-2">
                              <div className="min-w-0 pr-1 flex-1">
                                <h5 className="font-bold text-white text-sm sm:text-base line-clamp-1">
                                  {ex.name}
                                </h5>
                                <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
                                  <span className="text-[11px] font-medium text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-md flex items-center gap-1">
                                    <Flame className="size-3 text-emerald-400" />
                                    <span>{ex.muscleGroup}</span>
                                  </span>
                                  {ex.equipment && (
                                    <span className="text-[11px] text-zinc-300 bg-white/[0.06] border border-white/[0.08] px-2 py-0.5 rounded-md">
                                      {ex.equipment}
                                    </span>
                                  )}
                                </div>
                              </div>

                              {/* Video Guide Button */}
                              <button
                                type="button"
                                onClick={() =>
                                  handleOpenExerciseGuide(ex, ex.name, ex.muscleGroup)
                                }
                                disabled={activeGuideName === ex.name}
                                className="shrink-0 flex items-center gap-1.5 text-xs font-semibold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 hover:bg-emerald-500/20 px-2.5 py-1.5 rounded-xl transition-all cursor-pointer"
                                title="Watch exercise demonstration video"
                              >
                                <Video className="size-3.5" />
                                <span>Watch Video</span>
                              </button>
                            </div>

                            {/* Exercise Summary Row */}
                            <div className="flex items-center gap-2 text-xs text-zinc-400 my-2.5 pt-1.5 border-t border-white/[0.07] flex-wrap">
                              <span className="font-medium text-white">
                                {ex.sets} sets
                              </span>
                              <span>•</span>
                              <span>{ex.reps} reps</span>
                              <span>•</span>
                              <span>Rest: {formatRestTime(ex.restSeconds)}</span>
                            </div>

                            {/* Exercise Sets Table */}
                            <div className="mt-2.5 overflow-hidden rounded-xl border border-white/[0.08] bg-[#05080f]">
                              <table className="w-full text-xs">
                                <thead>
                                  <tr className="border-b border-white/[0.08] bg-[#090d14] text-zinc-400 font-medium">
                                    <th className="py-2 px-3 text-left">Set</th>
                                    <th className="py-2 px-3 text-center">
                                      Reps
                                    </th>
                                    <th className="py-2 px-3 text-right">
                                      Target Weight
                                    </th>
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-white/[0.06]">
                                  {getExerciseSets(ex).map((s) => (
                                    <tr
                                      key={s.set}
                                      className="hover:bg-white/[0.03] transition-colors"
                                    >
                                      <td className="py-2 px-3 font-semibold text-white">
                                        Set {s.set}
                                      </td>
                                      <td className="py-2 px-3 text-center text-zinc-300">
                                        {s.reps}
                                      </td>
                                      <td className="py-2 px-3 text-right font-semibold text-emerald-400">
                                        {s.weight}
                                      </td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                )}              </div>

              {/* Modal Footer */}
              <div className="p-4 sm:px-6 border-t border-white/[0.07] flex flex-col-reverse sm:flex-row sm:justify-between sm:items-center gap-2.5 bg-[#111622] shrink-0">
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full sm:w-auto">
                  <button
                    type="button"
                    disabled={isRescheduleDisabled}
                    onClick={() => !isRescheduleDisabled && handleOpenRescheduleModal(modalSession)}
                    className={cn(
                      "px-4 py-2.5 min-h-[44px] sm:min-h-0 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 whitespace-nowrap shadow-sm",
                      isRescheduleDisabled
                        ? "bg-zinc-900/80 border border-white/[0.07] text-zinc-400 cursor-not-allowed opacity-60 select-none shadow-none"
                        : "bg-amber-500/15 border border-amber-500/30 hover:bg-amber-500/25 text-amber-300 cursor-pointer"
                    )}
                    title={
                      isRescheduleDisabled
                        ? rescheduleDisabledReason || "Không thể dời lịch ca tập này"
                        : "Yêu cầu dời lịch buổi tập"
                    }
                  >
                    <Clock className="size-3.5 shrink-0" />
                    <span>Request Reschedule</span>
                  </button>
                  {modalSession.status === "SCHEDULED" && (
                    <button
                      type="button"
                      onClick={() => {
                        setVerifyingSession(modalSession);
                        setVerifyModalOpen(true);
                      }}
                      className="px-4 py-2.5 min-h-[44px] sm:min-h-0 rounded-xl text-xs font-bold bg-emerald-500 hover:bg-emerald-400 active:scale-[0.98] text-zinc-950 transition-all cursor-pointer shadow-md shadow-emerald-500/20 flex items-center justify-center gap-1.5 whitespace-nowrap"
                    >
                      <CheckCircle className="size-3.5 shrink-0" />
                      <span>Verify &amp; Finish</span>
                    </button>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setSessionDetailModalOpen(false)}
                  className="w-full sm:w-auto px-5 py-2.5 min-h-[44px] sm:min-h-0 rounded-xl text-xs font-bold bg-[#090d14] hover:bg-white/[0.06] border border-white/[0.08] text-white transition cursor-pointer shadow-sm whitespace-nowrap"
                >
                  Close
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}

      {/* UC-25: RESCHEDULE REQUEST MODAL */}
      <CustomerRescheduleModal
        isOpen={rescheduleModalOpen}
        session={modalSession}
        onClose={() => setRescheduleModalOpen(false)}
        onSuccess={(msg) => {
          showToast(msg);
          setSessionDetailModalOpen(false);
          mutate();
        }}
      />

      {/* UC-32: CUSTOMER SESSION VERIFICATION MODAL */}
      {verifyModalOpen && verifyingSession && isClient &&
        createPortal(
          <CustomerSessionVerifyModal
            isOpen={verifyModalOpen}
            onClose={() => {
              setVerifyModalOpen(false);
              setVerifyingSession(null);
            }}
            session={verifyingSession}
            onSuccess={() => {
              mutate();
              if (modalSession && modalSession.id === verifyingSession.id) {
                setModalSession((prev) =>
                  prev ? { ...prev, status: "COMPLETED" } : null
                );
              }
            }}
          />,
          document.body
        )}

      {/* UC-62: CUSTOMER SESSION FEEDBACK MODAL */}
      {feedbackModalOpen && feedbackSession && isClient &&
        createPortal(
          <CustomerSessionFeedbackModal
            isOpen={feedbackModalOpen}
            onClose={() => {
              setFeedbackModalOpen(false);
              setFeedbackSession(null);
            }}
            session={feedbackSession}
            onOpenCustomerFeedback={(sess) => {
              setCustomerFeedbackSession(sess);
              setCustomerFeedbackModalOpen(true);
            }}
          />,
          document.body
        )}

      {/* UC-31: CUSTOMER WORKOUT FEEDBACK MODAL */}
      {customerFeedbackModalOpen && customerFeedbackSession && isClient &&
        createPortal(
          <CustomerWorkoutFeedbackModal
            isOpen={customerFeedbackModalOpen}
            onClose={() => {
              setCustomerFeedbackModalOpen(false);
              setCustomerFeedbackSession(null);
            }}
            session={customerFeedbackSession}
            onSuccess={() => {
              mutate();
              showToast("Feedback sent to your Coach successfully!");
            }}
          />,
          document.body
        )}

      {/* Exercise Video/Detail Modal */}
      <ExerciseDetailModal
        exercise={guideExercise}
        isOpen={isGuideOpen}
        onClose={() => setIsGuideOpen(false)}
      />
    </div>
  );
}

export default function ClientWorkoutsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[50vh] flex items-center justify-center p-8">
          <GymLoader size="lg" label="Loading workout schedule..." />
        </div>
      }
    >
      <ClientWorkoutsPageContent />
    </Suspense>
  );
}
