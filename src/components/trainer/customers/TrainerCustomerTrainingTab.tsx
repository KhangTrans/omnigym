"use client";

import { useState, useEffect, useCallback, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  MoreVertical,
  Clock,
  FolderPlus,
  Loader2,
  Edit,
  Trash2,
  AlertCircle,
  ShieldAlert,
} from "lucide-react";
import { EditScheduledSessionModal } from "./EditScheduledSessionModal";
import { Button } from "@/components/ui/button";
import { GymLoader } from "@/components/ui/gym-loader";
import { authFetch } from "@/app/AuthProvider";
import { toast } from "@/lib/toast";
import { getGymMonday, getGymOmniDay, getGymYMD, addDaysYMD } from "@/lib/format";

const getApiUrl = (path: string) => {
  return `/api${path.startsWith("/") ? path : `/${path}`}`;
};

const emptySubscribe = () => () => {};

export type CalendarViewMode = "1week" | "2weeks" | "4weeks";

export interface SetDetailItem {
  set: number;
  reps: string;
  weight?: number;
}

export interface ExerciseItem {
  id: string;
  name: string;
  muscleGroup: string;
  sets: number;
  reps: string;
  weightKg: number | null;
  restSeconds?: number | null;
  setDetails?: SetDetailItem[] | null;
}

export interface WorkoutSessionItem {
  id: string;
  planId: string | null;
  planName: string;
  date: string; // YYYY-MM-DD
  dayOfWeek: number;
  dayLabel: string;
  slotNumber?: number | null;
  startTime: string;
  endTime: string;
  status: string;
  sessionNotes: string | null;
  trainerName: string;
  exercisesCount: number;
  exercises: ExerciseItem[];
}

export interface CustomerAvailabilitySlot {
  id: string;
  dayOfWeek: number;
  dayLabel: string;
  startTime: string;
  endTime: string;
  note: string | null;
}

export interface CalendarData {
  customer: {
    id: string;
    fullName: string;
    customerCode: string;
    avatarUrl: string | null;
  };
  viewMode: CalendarViewMode;
  startDate: string;
  endDate: string;
  ptPackage: {
    cpkgId: string;
    allCpkgIds?: string[];
    packageName: string;
    trainerTier?: string;
    totalSessions: number;
    remainingSessions: number;
    startDate: string;
    endDate: string;
    isMerged?: boolean;
    mergedCount?: number;
  } | null;
  availablePackages?: Array<{
    cpkgId: string;
    allCpkgIds: string[];
    packageName: string;
    trainerTier: string;
    totalSessions: number;
    remainingSessions: number;
    startDate: string;
    endDate: string;
    isMerged: boolean;
    mergedCount: number;
    isSelected: boolean;
  }>;
  activePlan: {
    id: string;
    name: string;
    goal: string;
    durationWeeks: number;
    totalDaysPerWeek: number;
  } | null;
  sessions: WorkoutSessionItem[];
  availabilities: CustomerAvailabilitySlot[];
}

interface Props {
  customerId: string;
  refreshKey?: number;
  onCustomerLoaded?: (
    customer: {
      id: string;
      fullName: string;
      customerCode: string;
    },
    availabilities?: CustomerAvailabilitySlot[]
  ) => void;
  onOpenAddSession?: (dateStr: string, daySessions?: WorkoutSessionItem[], cpkgId?: string) => void;
  onOpenAssignPlan?: (cpkgId?: string, pkgInfo?: { packageName: string; remainingSessions: number }) => void;
  selectedCpkgId?: string;
  onSelectPackage?: (cpkgId: string) => void;
  hasCompletedAssessment?: boolean;
}

const DAY_HEADERS = [
  { key: 2, label: "MON", viLabel: "Monday" },
  { key: 3, label: "TUE", viLabel: "Tuesday" },
  { key: 4, label: "WED", viLabel: "Wednesday" },
  { key: 5, label: "THU", viLabel: "Thursday" },
  { key: 6, label: "FRI", viLabel: "Friday" },
  { key: 7, label: "SAT", viLabel: "Saturday" },
  { key: 8, label: "SUN", viLabel: "Sunday" },
];

export function TrainerCustomerTrainingTab({
  customerId,
  refreshKey = 0,
  onCustomerLoaded,
  onOpenAddSession,
  onOpenAssignPlan,
  selectedCpkgId,
  onSelectPackage,
  hasCompletedAssessment = true,
}: Props) {
  // Calendar states
  const [viewMode, setViewMode] = useState<CalendarViewMode>("2weeks");
  const [filterMode, setFilterMode] = useState<"assignment" | "history">(
    "assignment"
  );
  const [currentBaseDate, setCurrentBaseDate] = useState<Date>(() => {
    return getGymMonday(new Date());
  });

  const [loading, setLoading] = useState<boolean>(true);
  const [calendarData, setCalendarData] = useState<CalendarData | null>(null);
  const [hoveredDate, setHoveredDate] = useState<string | null>(null);
  const [selectedSessionForDetails, setSelectedSessionForDetails] =
    useState<WorkoutSessionItem | null>(null);
  const [sessionToEdit, setSessionToEdit] =
    useState<WorkoutSessionItem | null>(null);
  const [sessionToDelete, setSessionToDelete] =
    useState<WorkoutSessionItem | null>(null);
  const [deletingSession, setDeletingSession] = useState<boolean>(false);

  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  useEffect(() => {
    if (selectedSessionForDetails || sessionToDelete) {
      const originalStyle = window.getComputedStyle(document.body).overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = originalStyle;
      };
    }
  }, [selectedSessionForDetails, sessionToDelete]);

  const handleDeleteSession = async () => {
    if (!sessionToDelete) return;
    try {
      setDeletingSession(true);
      const res = await authFetch(
        getApiUrl(`/workout-plans/sessions/${sessionToDelete.id}`),
        {
          method: "DELETE",
        }
      );
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json?.message || "Unable to cancel this session.");
      }
      toast.success(json?.message || "Session removed from schedule successfully!");
      setSessionToDelete(null);
      fetchCalendarData();
    } catch (err: any) {
      toast.error(err.message || "Error cancelling session.");
    } finally {
      setDeletingSession(false);
    }
  };

  const getSessionStartTime = (dateStr: string, timeStr: string) => {
    try {
      const [y, m, d] = dateStr.split("-").map(Number);
      const [sh, sm] = (timeStr || "00:00").split(":").map(Number);
      return new Date(y, m - 1, d, sh, sm, 0, 0);
    } catch {
      return new Date();
    }
  };

  const sessionStartForDelete = sessionToDelete
    ? getSessionStartTime(sessionToDelete.date, sessionToDelete.startTime)
    : null;
  const hoursRemainingForDelete = sessionStartForDelete
    ? (sessionStartForDelete.getTime() - Date.now()) / (1000 * 60 * 60)
    : 0;
  const isCancellable = hoursRemainingForDelete >= 12;

  // Helper format YYYY-MM-DD
  const formatYMD = (d: Date): string => {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  };

  // Helper for Monday baseDate in HCM
  const getMonday = (date: Date): Date => {
    return getGymMonday(date);
  };

  const totalDays =
    viewMode === "1week" ? 7 : viewMode === "4weeks" ? 28 : 14;

  const startDate = getMonday(currentBaseDate);
  const startTime = startDate.getTime();
  const endDate = new Date(startDate.getTime() + (totalDays - 1) * 24 * 60 * 60 * 1000);

  // Fetch calendar from API
  const fetchCalendarData = useCallback(async () => {
    if (!customerId) return;
    try {
      setLoading(true);
      const startStr = formatYMD(startDate);
      const endStr = formatYMD(endDate);
      const cpkgParam = selectedCpkgId ? `&cpkgId=${selectedCpkgId}` : "";
      const url = getApiUrl(
        `/workout-plans/customers/${customerId}/training-calendar?startDate=${startStr}&endDate=${endStr}&viewMode=${viewMode}${cpkgParam}`
      );

      const res = await authFetch(url);
      if (!res.ok) {
        throw new Error("Unable to load client training schedule.");
      }
      const json = await res.json();
      if (json?.data) {
        setCalendarData(json.data);
        if (json.data.customer && onCustomerLoaded) {
          onCustomerLoaded(json.data.customer, json.data.availabilities || []);
        }
      }
    } catch (err: any) {
      console.error("Error loading client schedule:", err);
      toast.error(err.message || "Error loading schedule data.");
    } finally {
      setLoading(false);
    }
  }, [customerId, startTime, viewMode, refreshKey, selectedCpkgId]);

  useEffect(() => {
    fetchCalendarData();
  }, [fetchCalendarData]);

  const handleToday = () => {
    const now = new Date();
    setCurrentBaseDate(getMonday(now));
  };

  const handlePrev = () => {
    const nextDate = new Date(startDate);
    nextDate.setDate(startDate.getDate() - totalDays);
    setCurrentBaseDate(nextDate);
  };

  const handleNext = () => {
    const nextDate = new Date(startDate);
    nextDate.setDate(startDate.getDate() + totalDays);
    setCurrentBaseDate(nextDate);
  };

  const calendarDays: Array<{
    date: Date;
    dateStr: string;
    dayNumber: number;
    dayOfWeek: number; // 2..8
    isToday: boolean;
    isPast: boolean;
  }> = [];

  const todayStr = getGymYMD(new Date());
  const startYMD = getGymYMD(startDate);

  for (let i = 0; i < totalDays; i++) {
    const dateStr = addDaysYMD(startYMD, i);
    const d = new Date(`${dateStr}T00:00:00.000+07:00`);
    const omniDay = getGymOmniDay(d);

    const isPast = dateStr < todayStr;

    calendarDays.push({
      date: d,
      dateStr,
      dayNumber: Number(dateStr.slice(8, 10)),
      dayOfWeek: omniDay,
      isToday: dateStr === todayStr,
      isPast,
    });
  }

  const formatHeaderRange = (): string => {
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const startM = months[startDate.getMonth()];
    const endM = months[endDate.getMonth()];
    const y = endDate.getFullYear();
    return `${startM} ${startDate.getDate()} - ${endM} ${endDate.getDate()}, ${y}`;
  };

  const weeks: (typeof calendarDays)[] = [];
  for (let i = 0; i < calendarDays.length; i += 7) {
    weeks.push(calendarDays.slice(i, i + 7));
  }

  return (
    <div className="space-y-4">
      {/* 1. TOP TOOLBAR */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-zinc-950/80 border border-zinc-800/80 p-3 sm:p-4 rounded-2xl shadow-sm">
        {/* Left: Today, Week Nav & Filter Mode */}
        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleToday}
            className="h-8 px-3 text-xs font-semibold bg-zinc-900 border-zinc-700/80 hover:bg-zinc-800 text-zinc-100 rounded-lg"
          >
            Today
          </Button>

          <div className="flex items-center gap-1 bg-zinc-900/90 border border-zinc-800 rounded-lg p-0.5">
            <button
              type="button"
              onClick={handlePrev}
              className="p-1.5 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-md transition-colors"
              title="Previous period"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="px-2 text-xs font-semibold text-zinc-200 select-none">
              {formatHeaderRange()}
            </span>
            <button
              type="button"
              onClick={handleNext}
              className="p-1.5 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-md transition-colors"
              title="Next period"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Toggle Assignment vs History */}
          <div className="flex items-center bg-zinc-900/90 border border-zinc-800 rounded-lg p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setFilterMode("assignment")}
              className={`px-3 py-1 font-semibold rounded-md transition-all ${
                filterMode === "assignment"
                  ? "bg-emerald-500 text-zinc-950 font-bold shadow-sm"
                  : "text-zinc-400 hover:text-zinc-200"
              }`}
            >
              Schedule
            </button>
            <button
              type="button"
              onClick={() => setFilterMode("history")}
              className={`px-3 py-1 font-semibold rounded-md transition-all ${
                filterMode === "history"
                  ? "bg-emerald-500 text-zinc-950 font-bold shadow-sm"
                  : "text-zinc-400 hover:text-zinc-200"
              }`}
            >
              History
            </button>
          </div>
        </div>

        {/* Right: Assign plan & View Switcher */}
        <div className="flex flex-wrap items-center gap-2.5">
          {onOpenAssignPlan && (
            <Button
              type="button"
              disabled={!hasCompletedAssessment}
              title={!hasCompletedAssessment ? "Member must complete Health Assessment first" : undefined}
              onClick={() => onOpenAssignPlan(calendarData?.ptPackage?.cpkgId, calendarData?.ptPackage ? { packageName: calendarData.ptPackage.packageName, remainingSessions: calendarData.ptPackage.remainingSessions } : undefined)}
              className="h-8 px-4 text-xs font-bold bg-emerald-500 hover:bg-emerald-400 text-zinc-950 rounded-lg flex items-center gap-1.5 shadow-sm shadow-emerald-500/20 border-0 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <FolderPlus className="w-3.5 h-3.5 text-zinc-950" />
              <span>Assign AI Plan</span>
            </Button>
          )}

          {/* Selector: 1 Week | 2 Week | 4 Week */}
          <div className="flex items-center bg-zinc-900/90 border border-zinc-800 rounded-lg p-0.5 text-xs font-medium text-zinc-400">
            <button
              type="button"
              onClick={() => setViewMode("1week")}
              className={`px-2.5 py-1 rounded-md transition-colors ${
                viewMode === "1week"
                  ? "bg-zinc-800 text-white font-semibold"
                  : "hover:text-zinc-200"
              }`}
            >
              1 Week
            </button>
            <button
              type="button"
              onClick={() => setViewMode("2weeks")}
              className={`px-2.5 py-1 rounded-md transition-colors ${
                viewMode === "2weeks"
                  ? "bg-zinc-800 text-white font-semibold"
                  : "hover:text-zinc-200"
              }`}
            >
              2 Weeks
            </button>
            <button
              type="button"
              onClick={() => setViewMode("4weeks")}
              className={`px-2.5 py-1 rounded-md transition-colors ${
                viewMode === "4weeks"
                  ? "bg-zinc-800 text-white font-semibold"
                  : "hover:text-zinc-200"
              }`}
            >
              4 Weeks
            </button>
          </div>
        </div>
      </div>

      {/* 2. PT PACKAGE PROGRESS & SESSIONS OVERVIEW */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {/* Card 1: PT Package */}
        <div className="bg-zinc-900/60 border border-zinc-800/80 rounded-xl p-3 flex flex-col justify-between gap-2.5">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider flex items-center gap-1.5">
                1:1 PT Package
                {calendarData?.ptPackage?.isMerged && (
                  <span className="text-[9px] font-bold px-1.5 py-0.5 bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 rounded">
                    Merged {calendarData.ptPackage.mergedCount} contracts
                  </span>
                )}
              </span>
              <p className="text-xs font-bold text-white mt-0.5">
                {calendarData?.ptPackage?.packageName || "No PT contract"}
                {calendarData?.ptPackage?.trainerTier && (
                  <span className="text-[10px] text-zinc-400 font-normal ml-1.5">
                    ({calendarData.ptPackage.trainerTier})
                  </span>
                )}
              </p>
            </div>
            {calendarData?.ptPackage ? (
              <div className="text-right">
                <span className="text-[10px] text-zinc-400 block">Remaining Sessions</span>
                <span className="text-sm font-extrabold text-emerald-400">
                  {calendarData.ptPackage.remainingSessions}/
                  {calendarData.ptPackage.totalSessions} sessions
                </span>
              </div>
            ) : (
              <span className="text-xs text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded">
                Expired / Not purchased
              </span>
            )}
          </div>
        </div>

        {/* Card 2: Sessions overview in view */}
        <div className="bg-zinc-900/60 border border-zinc-800/80 rounded-xl p-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider block">
              Sessions in View
            </span>
            <p className="text-xs font-bold text-white mt-0.5">
              {calendarData?.sessions?.length || 0} sessions
              {calendarData?.sessions && calendarData.sessions.length > 0 && (
                <span className="text-zinc-400 font-normal ml-2">
                  ({calendarData.sessions.filter((s) => s.status === "COMPLETED").length} completed ·{" "}
                  {calendarData.sessions.filter((s) => s.status === "SCHEDULED" || s.status === "RESCHEDULED").length} upcoming)
                </span>
              )}
            </p>
          </div>
          <span className="text-[11px] text-zinc-400 bg-zinc-800 border border-zinc-700/60 px-2.5 py-1 rounded-lg shrink-0">
            {viewMode === "1week" ? "7 days" : viewMode === "4weeks" ? "28 days" : "14 days"}
          </span>
        </div>
      </div>

      {/* 3. CALENDAR GRID (Desktop/Tablet) & AGENDA LIST (Mobile-First) */}
      <div className="bg-zinc-950 border border-zinc-800/90 rounded-2xl overflow-hidden shadow-xl">
        {loading ? (
          <div className="py-24 flex flex-col items-center justify-center text-zinc-400">
            <GymLoader size="md" label="Loading training calendar grid..." />
          </div>
        ) : (
          <>
            {/* Mobile-First Daily Agenda View (< md) */}
            <div className="md:hidden divide-y divide-zinc-800/80">
              {weeks.flat().map((cell) => {
                const daySessions = (calendarData?.sessions || []).filter(
                  (s) => s.date === cell.dateStr
                );
                const freeSlots = (calendarData?.availabilities || []).filter(
                  (a) => a.dayOfWeek === cell.dayOfWeek
                );
                const dayHeader = DAY_HEADERS.find((d) => d.key === cell.dayOfWeek);

                return (
                  <div
                    key={cell.dateStr}
                    className={`p-3.5 space-y-2.5 ${
                      cell.isToday ? "bg-emerald-500/[0.04]" : ""
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className={`inline-flex items-center justify-center w-8 h-8 rounded-full text-xs font-bold shrink-0 ${
                            cell.isToday
                              ? "bg-emerald-500 text-zinc-950 font-extrabold shadow-md shadow-emerald-500/20"
                              : "bg-zinc-900 text-zinc-200 border border-zinc-800"
                          }`}
                        >
                          {cell.dayNumber}
                        </span>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs font-bold text-white">
                              {dayHeader?.viLabel || dayHeader?.label}
                            </span>
                            {cell.isToday && (
                              <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-400 text-[10px] font-bold">
                                Today
                              </span>
                            )}
                          </div>
                          <span className="text-[11px] font-mono text-zinc-400">
                            {cell.dateStr}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {freeSlots.length > 0 && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-1 rounded-md">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                            Free {freeSlots[0]?.startTime.substring(0, 5)}
                            {freeSlots.length > 1 && ` +${freeSlots.length - 1}`}
                          </span>
                        )}
                        {onOpenAddSession && !cell.isPast && (
                          <button
                            type="button"
                            disabled={!hasCompletedAssessment}
                            onClick={() => onOpenAddSession(cell.dateStr, daySessions)}
                            className="h-9 px-3 rounded-lg flex items-center gap-1 bg-zinc-900 border border-zinc-700/80 hover:border-emerald-500/60 hover:bg-emerald-500 hover:text-zinc-950 text-xs font-semibold text-zinc-200 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-zinc-900 disabled:hover:text-zinc-200 disabled:hover:border-zinc-700/80"
                            title={!hasCompletedAssessment ? "Member must complete Health Assessment first" : `Add workout session for ${cell.dateStr}`}
                          >
                            <Plus className="w-3.5 h-3.5" />
                            <span>Add</span>
                          </button>
                        )}
                      </div>
                    </div>

                    {daySessions.length > 0 ? (
                      <div className="space-y-2">
                        {daySessions.map((sess) => (
                          <div
                            key={sess.id}
                            onClick={() => setSelectedSessionForDetails(sess)}
                            className="rounded-xl border border-zinc-700/80 bg-zinc-900/90 p-3 text-left shadow-sm active:scale-[0.99] transition-colors cursor-pointer"
                          >
                            <div className="flex items-start justify-between gap-2 mb-1">
                              <h4 className="text-xs font-black uppercase text-emerald-400 leading-snug">
                                {sess.planName}
                              </h4>
                              <span className="px-1.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shrink-0">
                                {sess.status === "COMPLETED" ? "Done" : "Scheduled"}
                              </span>
                            </div>

                            {sess.exercisesCount > 0 ? (
                              <p className="text-xs font-semibold text-zinc-200 line-clamp-1">
                                {sess.exercises[0]?.name}
                              </p>
                            ) : (
                              <p className="text-[11px] text-zinc-400 italic line-clamp-1">
                                {sess.sessionNotes || "Specialized session"}
                              </p>
                            )}

                            <div className="flex items-center justify-between gap-2 mt-2 pt-2 border-t border-zinc-800/80 text-[11px] text-zinc-400">
                              <span className="flex items-center gap-1 font-mono">
                                <Clock className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                                {sess.startTime} - {sess.endTime}
                              </span>
                              <span className="font-semibold text-zinc-300">
                                + {sess.exercisesCount} exercises
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-[11px] text-zinc-500 pl-10.5">
                        No sessions scheduled
                      </p>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Desktop / Tablet 7-Column Grid (>= md) */}
            <div className="hidden md:block overflow-x-auto">
              <div className="min-w-[820px]">
                {/* 7 DAY COLUMN HEADERS */}
                <div className="grid grid-cols-7 border-b border-zinc-800 bg-zinc-900/90 text-center text-xs font-bold uppercase tracking-wider text-zinc-400 py-2.5">
                  {DAY_HEADERS.map((h) => (
                    <div key={h.key} className="flex flex-col items-center justify-center">
                      <span className="text-[11px]">{h.label}</span>
                      <span className="text-[10px] text-zinc-400 font-normal">
                        {h.viLabel}
                      </span>
                    </div>
                  ))}
                </div>

                {/* WEEKS ROWS */}
                <div className="divide-y divide-zinc-800/80">
                  {weeks.map((week, wIdx) => (
                    <div key={wIdx} className="grid grid-cols-7 divide-x divide-zinc-800/80 min-h-[170px]">
                      {week.map((cell) => {
                        const daySessions = (calendarData?.sessions || []).filter(
                          (s) => s.date === cell.dateStr
                        );

                        const freeSlots = (calendarData?.availabilities || []).filter(
                          (a) => a.dayOfWeek === cell.dayOfWeek
                        );

                        const isHovered = hoveredDate === cell.dateStr;

                        return (
                          <div
                            key={cell.dateStr}
                            onMouseEnter={() => setHoveredDate(cell.dateStr)}
                            onMouseLeave={() => setHoveredDate(null)}
                            className={`relative p-2.5 flex flex-col justify-between transition-colors group ${
                              cell.isToday
                                ? "bg-zinc-900/40"
                                : "hover:bg-zinc-900/20"
                            }`}
                          >
                            {/* Cell Top Bar */}
                            <div>
                              <div className="flex items-center justify-between mb-2">
                                <span
                                  className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-xs font-bold ${
                                    cell.isToday
                                      ? "bg-emerald-500 text-zinc-950 font-extrabold shadow-md shadow-emerald-500/20"
                                      : "text-zinc-400 group-hover:text-zinc-200"
                                  }`}
                                >
                                  {cell.dayNumber}
                                </span>

                                {onOpenAddSession && !cell.isPast && (
                                  <button
                                    type="button"
                                    disabled={!hasCompletedAssessment}
                                    onClick={() => onOpenAddSession(cell.dateStr, daySessions)}
                                    className={`w-5 h-5 rounded-full flex items-center justify-center bg-zinc-800/90 hover:bg-emerald-500 hover:text-zinc-950 text-zinc-300 transition-all shadow-sm disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-zinc-800/90 disabled:hover:text-zinc-300 ${
                                      isHovered ? "opacity-100 scale-100" : "opacity-0 scale-90"
                                    }`}
                                    title={!hasCompletedAssessment ? "Member must complete Health Assessment first" : `Add workout session for ${cell.dateStr}`}
                                  >
                                    <Plus className="w-3 h-3" />
                                  </button>
                                )}
                              </div>

                              {/* Free slots indicator */}
                              {freeSlots.length > 0 && (
                                <div className="mb-2">
                                  <span className="inline-flex items-center gap-1 text-[9px] font-semibold text-emerald-400/90 bg-emerald-500/10 border border-emerald-500/20 px-1.5 py-0.5 rounded leading-none truncate max-w-full">
                                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0"></span>
                                    <span>Free: {freeSlots[0]?.startTime.substring(0, 5)}</span>
                                    {freeSlots.length > 1 && ` (+${freeSlots.length - 1})`}
                                  </span>
                                </div>
                              )}

                              {/* SESSION CARDS */}
                              <div className="space-y-1.5">
                                {daySessions.map((sess) => (
                                  <div
                                    key={sess.id}
                                    onClick={() => setSelectedSessionForDetails(sess)}
                                    className="rounded-xl border border-zinc-700/80 bg-zinc-900/90 p-2.5 text-left shadow-sm hover:border-emerald-500/60 hover:bg-zinc-850 transition-all cursor-pointer group/card relative"
                                  >
                                    <div className="flex items-start justify-between gap-1 mb-1">
                                      <h4
                                        className="text-[11px] font-black uppercase text-emerald-400 group-hover/card:text-emerald-300 leading-snug line-clamp-1"
                                        title={sess.planName}
                                      >
                                        {sess.planName}
                                      </h4>
                                      <MoreVertical className="w-3 h-3 text-zinc-400 group-hover/card:text-zinc-200 shrink-0 opacity-70" />
                                    </div>

                                    {sess.exercisesCount > 0 ? (
                                      <p className="text-[11px] font-bold text-zinc-200 line-clamp-1">
                                        {sess.exercises[0]?.name}
                                      </p>
                                    ) : (
                                      <p className="text-[10px] text-zinc-400 italic line-clamp-1">
                                        {sess.sessionNotes || "Specialized session"}
                                      </p>
                                    )}

                                    <div className="flex items-center gap-1 text-[10px] text-zinc-400 mt-1.5">
                                      <Clock className="w-3 h-3 text-zinc-400 shrink-0" />
                                      <span>
                                        {sess.startTime} - {sess.endTime}
                                      </span>
                                    </div>

                                    <div className="flex items-center justify-between gap-1 mt-2 pt-1.5 border-t border-zinc-800/80 text-[10px]">
                                      <span className="font-semibold text-zinc-400">
                                        + {sess.exercisesCount} exercises
                                      </span>
                                      <span
                                        className={`px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider ${
                                          sess.status === "COMPLETED"
                                            ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                                            : "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                                        }`}
                                      >
                                        {sess.status === "COMPLETED" ? "Done" : "Scheduled"}
                                      </span>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>

                            {daySessions.length === 0 && onOpenAddSession && !cell.isPast && (
                              <div className="pt-2 text-center opacity-0 group-hover:opacity-100 transition-opacity">
                                <button
                                  type="button"
                                  onClick={() => onOpenAddSession(cell.dateStr, daySessions)}
                                  className="inline-flex items-center gap-1 text-[10px] font-semibold text-zinc-400 hover:text-emerald-400 transition-colors"
                                >
                                  <Plus className="w-3 h-3" />
                                  <span>Add session</span>
                                </button>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </>
        )}
      </div>

      {/* 4. SESSION DETAILS MODAL */}
      {selectedSessionForDetails && isClient &&
        createPortal(
          <div
            className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-6 bg-black/40 backdrop-blur-[2px] animate-fade-in"
            style={{ isolation: "isolate" }}
            onClick={() => setSelectedSessionForDetails(null)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="bg-[#111622] border border-white/[0.08] rounded-2xl max-w-md w-full p-5 sm:p-6 shadow-2xl space-y-4 text-left text-zinc-100 max-h-[88vh] flex flex-col my-auto"
            >
              <div className="flex items-start justify-between shrink-0">
                <div>
                  <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider block">
                    Session Details
                  </span>
                  <h3 className="text-base font-extrabold text-white mt-0.5">
                    {selectedSessionForDetails.planName}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedSessionForDetails(null)}
                  className="w-7 h-7 rounded-lg bg-[#090d14] text-zinc-400 hover:text-white hover:bg-white/[0.06] border border-white/[0.08] flex items-center justify-center text-sm cursor-pointer transition-colors"
                >
                  ✕
                </button>
              </div>

              <div className="bg-[#090d14] rounded-xl p-3.5 border border-white/[0.07] space-y-2 text-xs shrink-0">
                <div className="flex justify-between">
                  <span className="text-zinc-400">Time:</span>
                  <span className="font-semibold text-white">
                    {selectedSessionForDetails.dayLabel},{" "}
                    {selectedSessionForDetails.date} ({selectedSessionForDetails.startTime} -{" "}
                    {selectedSessionForDetails.endTime})
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-400">Trainer:</span>
                  <span className="font-semibold text-white">
                    {selectedSessionForDetails.trainerName}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-400">Status:</span>
                  <span className="font-bold text-emerald-400">
                    {selectedSessionForDetails.status}
                  </span>
                </div>
                {selectedSessionForDetails.sessionNotes && (
                  <div className="pt-2 border-t border-white/[0.07]">
                    <span className="text-zinc-400 block mb-1">Session Notes:</span>
                    <p className="text-zinc-200 italic">
                      {selectedSessionForDetails.sessionNotes}
                    </p>
                  </div>
                )}
              </div>

              {/* Exercises list in session */}
              <div className="flex-1 overflow-y-auto min-h-0 overscroll-contain custom-scrollbar space-y-2">
                <span className="text-xs font-bold text-zinc-300 block">
                  Exercise List ({selectedSessionForDetails.exercises.length}):
                </span>
                <div className="space-y-1.5 pr-1">
                  {selectedSessionForDetails.exercises.map((ex, idx) => (
                    <div
                      key={ex.id || idx}
                      className="flex items-center justify-between bg-[#090d14] p-2.5 rounded-xl border border-white/[0.06] text-xs"
                    >
                      <div>
                        <span className="font-semibold text-white">
                          {idx + 1}. {ex.name}
                        </span>
                        <span className="text-[10px] text-zinc-400 block">
                          {ex.muscleGroup}
                        </span>
                      </div>
                      <div className="text-right">
                        <span className="text-[11px] text-emerald-400 font-medium block">
                          {ex.sets} sets × {ex.reps}
                        </span>
                        <span className="text-[10px] text-zinc-400">
                          {ex.weightKg != null ? `${ex.weightKg}kg · ` : ""}{!ex.restSeconds || ex.restSeconds === 60 ? "1 min rest" : ex.restSeconds % 60 === 0 ? `${ex.restSeconds / 60} mins rest` : ex.restSeconds < 60 ? `${ex.restSeconds}s rest` : `${(ex.restSeconds / 60).toFixed(1)} mins rest`}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-3 border-t border-white/[0.07] flex justify-end gap-2 shrink-0">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setSelectedSessionForDetails(null)}
                  className="text-xs border-white/[0.08] bg-[#090d14] hover:bg-white/[0.06] text-zinc-200"
                >
                  Close
                </Button>

                {/* Cancel session button */}
                {selectedSessionForDetails.status !== "COMPLETED" && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      const sess = selectedSessionForDetails;
                      setSelectedSessionForDetails(null);
                      setSessionToDelete(sess);
                    }}
                    className="text-xs border-rose-500/30 text-rose-400 hover:bg-rose-500/10 hover:text-rose-300 flex items-center gap-1 cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>Cancel Session</span>
                  </Button>
                )}

                {/* Edit session button */}
                {selectedSessionForDetails.status !== "COMPLETED" && (
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => {
                      const sess = selectedSessionForDetails;
                      setSelectedSessionForDetails(null);
                      setSessionToEdit(sess);
                    }}
                    className="text-xs bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold flex items-center gap-1 cursor-pointer"
                  >
                    <Edit className="w-3 h-3" />
                    <span>Edit Session</span>
                  </Button>
                )}
              </div>
            </div>
          </div>,
          document.body
        )}

      {/* MODAL: Edit scheduled session */}
      <EditScheduledSessionModal
        open={Boolean(sessionToEdit)}
        onOpenChange={(open) => {
          if (!open) setSessionToEdit(null);
        }}
        session={sessionToEdit}
        customerName={calendarData?.customer?.fullName}
        onSuccess={() => {
          setSessionToEdit(null);
          fetchCalendarData();
        }}
        onDelete={() => {
          const s = sessionToEdit;
          setSessionToEdit(null);
          setSessionToDelete(s);
        }}
      />

      {/* MODAL: Confirm delete/cancel session */}
      {sessionToDelete && isClient &&
        createPortal(
          <div
            className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-6 bg-black/40 backdrop-blur-[2px] animate-fade-in"
            style={{ isolation: "isolate" }}
            onClick={() => setSessionToDelete(null)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="bg-[#111622] border border-white/[0.08] rounded-2xl max-w-md w-full p-5 sm:p-6 shadow-2xl space-y-4 text-left text-zinc-100 my-auto"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2.5">
                  <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${
                    isCancellable ? "bg-rose-500/10 text-rose-400 border border-rose-500/20" : "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                  }`}>
                    {isCancellable ? <Trash2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
                  </div>
                  <div>
                    <h3 className="text-base font-extrabold text-white">
                      {isCancellable ? "Confirm Session Cancellation" : "Cannot Cancel Session"}
                    </h3>
                    <span className="text-[11px] text-zinc-400">12-Hour Cancellation Rule</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSessionToDelete(null)}
                  className="w-7 h-7 rounded-lg bg-[#090d14] text-zinc-400 hover:text-white hover:bg-white/[0.06] border border-white/[0.08] flex items-center justify-center text-sm cursor-pointer transition-colors"
                >
                  ✕
                </button>
              </div>

              {/* Session info */}
              <div className="bg-[#090d14] rounded-xl p-3.5 border border-white/[0.07] space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-zinc-400">Workout:</span>
                  <span className="font-semibold text-white">{sessionToDelete.planName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-400">Time:</span>
                  <span className="font-semibold text-white">
                    {sessionToDelete.dayLabel}, {sessionToDelete.date} ({sessionToDelete.startTime} - {sessionToDelete.endTime})
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-400">Client:</span>
                  <span className="font-semibold text-white">{calendarData?.customer?.fullName || "Client"}</span>
                </div>
              </div>

              {/* 12-hour rule message */}
              {isCancellable ? (
                <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-300 space-y-1">
                  <div className="flex items-center gap-1.5 font-semibold text-emerald-400">
                    <span>✓ Eligible for Cancellation</span>
                  </div>
                  <p className="text-[11px] text-emerald-200/80 leading-relaxed">
                    The session will be removed from the schedule. Your client's package session credit will be preserved for rescheduling.
                  </p>
                </div>
              ) : (
                <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-xs text-rose-300 space-y-1.5">
                  <div className="flex items-center gap-1.5 font-bold text-rose-400">
                    <ShieldAlert className="w-4 h-4 shrink-0" />
                    <span>12-Hour Rule Violation</span>
                  </div>
                  <p className="text-[11px] text-rose-200/90 leading-relaxed">
                    This session is scheduled to start in <strong className="text-white">{Math.max(0, hoursRemainingForDelete).toFixed(1)} hours</strong>. Per gym policy, trainers may only cancel sessions at least 12 hours prior to start time to prevent last-minute schedule disruption for clients.
                  </p>
                  <p className="text-[10px] text-rose-300/70 italic">
                    * For unavoidable emergencies or client-requested cancellations, please contact gym management for special assistance.
                  </p>
                </div>
              )}

              {/* Actions */}
              <div className="pt-3 border-t border-white/[0.07] flex justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setSessionToDelete(null)}
                  className="text-xs border-white/[0.08] bg-[#090d14] hover:bg-white/[0.06] text-zinc-200 cursor-pointer"
                >
                  {isCancellable ? "Dismiss" : "Understood & Close"}
                </Button>

                {isCancellable && (
                  <Button
                    type="button"
                    size="sm"
                    disabled={deletingSession}
                    onClick={handleDeleteSession}
                    className="text-xs bg-rose-600 hover:bg-rose-500 text-white flex items-center gap-1 font-semibold cursor-pointer"
                  >
                    {deletingSession ? (
                      <>
                        <Loader2 className="w-3 h-3 animate-spin" />
                        <span>Deleting session...</span>
                      </>
                    ) : (
                      <>
                        <Trash2 className="w-3 h-3" />
                        <span>Confirm Cancellation</span>
                      </>
                    )}
                  </Button>
                )}
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
