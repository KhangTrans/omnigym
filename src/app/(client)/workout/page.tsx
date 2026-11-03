"use client";

import React, { useState, useMemo, useEffect, useSyncExternalStore } from "react";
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
  X,
  Flame,
} from "lucide-react";
import { api } from "@/lib/api-client";
import { cn } from "@/lib/utils";
import { Avatar } from "@/components/ops/kit";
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
} from "@/components/customer/schedule";
import { RoadmapTab, RoadmapExercise } from "@/components/customer/roadmap";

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

export default function ClientWorkoutsPage() {
  // Tab chuyển đổi giữa Lịch tập tuần và Lộ trình rèn luyện
  const [activeTab, setActiveTab] = useState<"calendar" | "roadmap">("calendar");

  // Calendar range management
  const [viewMode, setViewMode] = useState<"1week" | "2weeks" | "4weeks">("1week");
  const [startDate, setStartDate] = useState<string>(() => {
    const now = new Date();
    const day = now.getDay();
    const diff = (day === 0 ? -6 : 1) - day;
    const monday = new Date(now);
    monday.setDate(now.getDate() + diff);
    return formatLocalDate(monday);
  });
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
  const [rescheduleDate, setRescheduleDate] = useState("");
  const [rescheduleTime, setRescheduleTime] = useState("");
  const [rescheduleReason, setRescheduleReason] = useState("");
  const [isSubmittingReschedule, setIsSubmittingReschedule] = useState(false);
  const [rescheduleError, setRescheduleError] = useState<string | null>(null);

  // Session verification modal (UC-32)
  const [verifyModalOpen, setVerifyModalOpen] = useState(false);
  const [verifyingSession, setVerifyingSession] = useState<CustomerScheduleSession | null>(null);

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

  // Open reschedule modal (UC-25)
  const handleOpenRescheduleModal = (session: CustomerScheduleSession) => {
    if (session.hoursUntilStart < 4) {
      showToast(
        "Rescheduling is only permitted at least 4 hours prior to session start time."
      );
      return;
    }
    const sessionD = new Date(session.date);
    const nextDay = new Date(sessionD);
    nextDay.setDate(nextDay.getDate() + 1);
    setRescheduleDate(formatLocalDate(nextDay));
    setRescheduleTime(session.startTime || "09:00");
    setRescheduleReason(session.rescheduleReason || "");
    setRescheduleError(null);
    setRescheduleModalOpen(true);
  };

  // Submit reschedule request (UC-25)
  const handleSubmitReschedule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!modalSession) return;
    if (!rescheduleDate || !rescheduleTime) {
      setRescheduleError("Please select a proposed date and start time.");
      return;
    }
    if (rescheduleReason.trim().length < 5) {
      setRescheduleError("Reason must be at least 5 characters long.");
      return;
    }

    const proposedDateTime = new Date(`${rescheduleDate}T${rescheduleTime}:00`);
    if (isNaN(proposedDateTime.getTime())) {
      setRescheduleError("Please select a valid date and time.");
      return;
    }

    // 1. Không được chọn thời gian trong quá khứ
    if (proposedDateTime.getTime() <= Date.now()) {
      setRescheduleError("Proposed time cannot be in the past.");
      return;
    }

    // 2. Không được chọn trùng chính xác khung giờ hiện tại
    if (
      rescheduleDate === modalSession.date &&
      rescheduleTime === modalSession.startTime
    ) {
      setRescheduleError(
        "Proposed time cannot be the same as the current session time."
      );
      return;
    }

    // 3. Khung giờ mới đề xuất phải cách thời điểm hiện tại tối thiểu 4 tiếng
    const fourHoursMs = 4 * 60 * 60 * 1000;
    if (proposedDateTime.getTime() - Date.now() < fourHoursMs) {
      setRescheduleError(
        "Proposed time must be at least 4 hours from the current time."
      );
      return;
    }

    setIsSubmittingReschedule(true);
    setRescheduleError(null);
    try {
      await api.post(`/api/workout-plans/sessions/${modalSession.id}/reschedule-request`, {
        proposedStartTime: proposedDateTime.toISOString(),
        reason: rescheduleReason.trim(),
      });

      showToast("Reschedule request submitted to trainer successfully!");
      setRescheduleModalOpen(false);
      setSessionDetailModalOpen(false);
      mutate();
    } catch (err: unknown) {
      const error = err as Error;
      setRescheduleError(error?.message || "Failed to submit reschedule request. Please try again!");
    } finally {
      setIsSubmittingReschedule(false);
    }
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
              Rèn luyện & Thể lực
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
            {activeTab === "calendar" ? "Lịch tập của tôi" : "Lộ trình rèn luyện"}
          </h1>
          <p className="text-xs sm:text-sm text-zinc-400">
            {activeTab === "calendar"
              ? "Theo dõi lịch hẹn tập cùng HLV, buổi tập tự luyện và xác thực hoàn thành ca tập"
              : "Lộ trình rèn luyện cá nhân hóa theo từng giai đoạn được thiết kế bởi Huấn luyện viên"}
          </p>
        </div>
      </div>

      {/* NAVIGATION TABS */}
      <div className="flex items-center gap-2 border-b border-zinc-800 pb-3">
        <button
          type="button"
          onClick={() => setActiveTab("calendar")}
          className={cn(
            "flex items-center gap-2 px-4 py-2.5 rounded-xl font-semibold text-sm transition-all cursor-pointer",
            activeTab === "calendar"
              ? "bg-emerald-500 text-zinc-950 shadow-md shadow-emerald-500/20"
              : "text-zinc-400 hover:text-white hover:bg-zinc-800/60"
          )}
        >
          <Clock className="w-4 h-4" />
          <span>Lịch tập của tôi</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("roadmap")}
          className={cn(
            "flex items-center gap-2 px-4 py-2.5 rounded-xl font-semibold text-sm transition-all cursor-pointer",
            activeTab === "roadmap"
              ? "bg-emerald-500 text-zinc-950 shadow-md shadow-emerald-500/20"
              : "text-zinc-400 hover:text-white hover:bg-zinc-800/60"
          )}
        >
          <Dumbbell className="w-4 h-4" />
          <span>Lộ trình rèn luyện</span>
        </button>
      </div>

      {/* TAB CONTENT: CALENDAR OR ROADMAP */}
      {activeTab === "calendar" ? (
        <>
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
            <div className="rounded-2xl border border-zinc-800 bg-[#0e1626]/80 p-4 shadow-sm">
              <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 block mb-1">
                Your PT Package
              </span>
              <div className="text-base font-bold text-white truncate" title={ptPackage?.packageName}>
                {ptPackage?.packageName || "Personal Training"}
              </div>
              <div className="mt-1 text-[11px] text-emerald-400 font-mono">
                {ptPackage?.remainingSessions ?? 0}/{ptPackage?.totalSessions ?? 0} sessions remaining
              </div>
            </div>

            {/* Trainer */}
            <div className="rounded-2xl border border-zinc-800 bg-[#0e1626]/80 p-4 shadow-sm">
              <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 block mb-1">
                Assigned Trainer
              </span>
              <div className="text-base font-bold text-white truncate">
                {ptPackage?.trainerName || "1:1 Personal Trainer"}
              </div>
              <div className="mt-1 flex items-center gap-1.5 text-[11px] text-emerald-400">
                <User className="size-3 text-emerald-400" /> 1:1 Dedicated Coach
              </div>
            </div>
          </div>

          {/* MAIN SCHEDULE CALENDAR */}
          <div className="rounded-3xl border border-zinc-800 bg-[#0c1424] shadow-xl overflow-hidden p-4 sm:p-6">
            <div className="relative">
              {isLoading && (
                <div className="absolute inset-0 bg-[#0c1424]/70 backdrop-blur-xs flex items-center justify-center z-20 rounded-2xl">
                  <div className="flex items-center gap-2 text-xs font-bold text-emerald-400">
                    <Loader2 className="size-5 animate-spin" />
                    <span>Loading workout schedule...</span>
                  </div>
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
                  onSelectSession={(session) => {
                    setSelectedSessionId(session.id);
                    setModalSession(session);
                    setSessionDetailModalOpen(true);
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
                {/* Pending Reschedule Alert (UC-25) */}
                {modalSession.rescheduleTime && (
                  <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-3.5 flex items-start gap-3 text-xs text-amber-300">
                    <AlertCircle className="size-4 shrink-0 text-amber-400 mt-0.5" />
                    <div>
                      <span className="font-bold">Pending Trainer Review for Reschedule:</span>
                      <p className="text-zinc-300 mt-0.5">
                        Proposed Time: {new Date(modalSession.rescheduleTime).toLocaleString("en-US")}
                      </p>
                      {modalSession.rescheduleReason && (
                        <p className="text-zinc-400 italic text-[11px] mt-0.5">
                          Reason: &quot;{modalSession.rescheduleReason}&quot;
                        </p>
                      )}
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

                {/* Trainer Notes */}
                {modalSession.sessionNotes && (
                  <div className="p-3.5 bg-amber-500/10 border border-amber-500/20 rounded-2xl text-xs text-amber-300 flex items-start gap-2.5">
                    <span className="font-bold uppercase tracking-wider text-[10px] bg-amber-500/20 text-amber-300 px-1.5 py-0.5 rounded border border-amber-500/30 shrink-0 mt-0.5">
                      Trainer Notes
                    </span>
                    <span className="leading-relaxed flex-1">
                      {modalSession.sessionNotes}
                    </span>
                  </div>
                )}

                {/* Exercise List */}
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
              </div>

              {/* Modal Footer */}
              <div className="p-4 sm:px-6 border-t border-white/[0.07] flex justify-between items-center gap-2 bg-[#111622] shrink-0">
                <div className="flex items-center gap-2">
                  {modalSession.status === "SCHEDULED" && (
                    <button
                      type="button"
                      onClick={() => handleOpenRescheduleModal(modalSession)}
                      className="px-4 py-2.5 rounded-xl text-xs font-bold bg-amber-500/15 border border-amber-500/30 hover:bg-amber-500/25 text-amber-300 transition cursor-pointer flex items-center gap-1.5 shadow-sm"
                    >
                      <Clock className="size-3.5" />
                      <span>Request Reschedule</span>
                    </button>
                  )}
                  {modalSession.status === "SCHEDULED" && (
                    <button
                      type="button"
                      onClick={() => {
                        setVerifyingSession(modalSession);
                        setVerifyModalOpen(true);
                      }}
                      className="px-4 py-2.5 rounded-xl text-xs font-bold bg-emerald-500 hover:bg-emerald-400 text-black transition-all cursor-pointer shadow-md shadow-emerald-500/20 flex items-center gap-1.5"
                    >
                      <CheckCircle className="size-3.5" />
                      <span>Verify & Finish</span>
                    </button>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setSessionDetailModalOpen(false)}
                  className="px-5 py-2.5 rounded-xl text-xs font-bold bg-[#090d14] hover:bg-white/[0.06] border border-white/[0.08] text-white transition cursor-pointer shadow-sm"
                >
                  Close
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}

      {/* UC-25: RESCHEDULE REQUEST MODAL */}
      {rescheduleModalOpen && modalSession && isClient &&
        createPortal(
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-[2px] z-[10000] flex items-center justify-center p-4 animate-in fade-in duration-150"
            style={{ isolation: "isolate" }}
            onClick={() => setRescheduleModalOpen(false)}
          >
            <div
              className="relative w-full max-w-lg rounded-3xl border border-white/[0.08] bg-[#0c1424] shadow-2xl text-white overflow-hidden animate-in zoom-in-95 duration-150 p-6 space-y-5"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-3 border-b border-white/[0.07] pb-4">
                <div>
                  <h3 className="text-lg font-black text-white flex items-center gap-2">
                    <Clock className="size-5 text-amber-400" />
                    Request Session Reschedule
                  </h3>
                  <p className="text-xs text-zinc-400 mt-1">
                    Submit a reschedule proposal to Trainer {modalSession.trainerName}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setRescheduleModalOpen(false)}
                  className="rounded-xl p-1.5 text-zinc-400 hover:bg-white/[0.06] hover:text-white transition cursor-pointer"
                >
                  <X className="size-5" />
                </button>
              </div>

              {/* Current Session Summary */}
              <div className="bg-[#090d14] border border-white/[0.07] rounded-2xl p-3.5 text-xs space-y-1">
                <span className="text-[10px] uppercase font-bold text-zinc-400 tracking-wider">
                  Current Session
                </span>
                <p className="font-semibold text-white">
                  {modalSession.planName}
                </p>
                <p className="text-zinc-300 font-mono">
                  {modalSession.startTime} – {modalSession.endTime}, {modalSession.date} ({modalSession.dayLabel})
                </p>
              </div>

              {/* Form */}
              <form onSubmit={handleSubmitReschedule} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-zinc-300">
                      Proposed New Date <span className="text-rose-400">*</span>
                    </label>
                    <input
                      type="date"
                      required
                      min={formatLocalDate(new Date())}
                      value={rescheduleDate}
                      onChange={(e) => setRescheduleDate(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#090d14] border border-white/[0.08] text-white text-xs focus:outline-none focus:border-emerald-500/50"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-zinc-300">
                      Proposed Start Time <span className="text-rose-400">*</span>
                    </label>
                    <input
                      type="time"
                      required
                      min="06:00"
                      max="21:00"
                      value={rescheduleTime}
                      onChange={(e) => setRescheduleTime(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#090d14] border border-white/[0.08] text-white text-xs focus:outline-none focus:border-emerald-500/50"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-zinc-300">
                    Reason for Reschedule <span className="text-rose-400">*</span>
                  </label>
                  <textarea
                    required
                    rows={3}
                    minLength={5}
                    maxLength={255}
                    value={rescheduleReason}
                    onChange={(e) => setRescheduleReason(e.target.value)}
                    placeholder="Enter reason for reschedule request (minimum 5 characters)..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#090d14] border border-white/[0.08] text-white text-xs focus:outline-none focus:border-emerald-500/50 resize-none"
                  />
                </div>

                {/* Policy note */}
                <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-xl text-[11px] text-amber-300 leading-relaxed">
                  <strong>Reschedule Policy:</strong> Requests must be submitted at least 4 hours before session start time and within package validity. Your Trainer will review available slots and process your request.
                </div>

                {rescheduleError && (
                  <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl text-xs text-rose-400">
                    {rescheduleError}
                  </div>
                )}

                <div className="flex justify-end gap-2.5 pt-2 border-t border-white/[0.07]">
                  <button
                    type="button"
                    onClick={() => setRescheduleModalOpen(false)}
                    className="px-4 py-2.5 rounded-xl text-xs font-bold bg-[#090d14] hover:bg-white/[0.06] border border-white/[0.08] text-zinc-300 transition cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmittingReschedule}
                    className="px-5 py-2.5 rounded-xl text-xs font-bold bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-zinc-950 transition cursor-pointer flex items-center gap-1.5 shadow-md shadow-emerald-500/20"
                  >
                    {isSubmittingReschedule ? (
                      <>
                        <Loader2 className="size-3.5 animate-spin" />
                        <span>Submitting...</span>
                      </>
                    ) : (
                      <span>Submit Request</span>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>,
          document.body
        )}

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

      {/* Exercise Video/Detail Modal */}
      <ExerciseDetailModal
        exercise={guideExercise}
        isOpen={isGuideOpen}
        onClose={() => setIsGuideOpen(false)}
      />
    </div>
  );
}
