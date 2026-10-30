"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  LockKeyhole,
  Calendar,
  CheckCircle2,
  Loader2,
  ShieldAlert,
  X,
  ArrowRight,
  Sparkles,
  Sun,
  Sunrise,
  Moon,
  Copy,
  LayoutGrid,
  CalendarDays,
  Check,
  AlertCircle,
} from "lucide-react";
import { api } from "@/lib/api-client";

export interface AvailabilitySlot {
  id?: string;
  dayOfWeek: number;
  dayLabel?: string;
  startTime: string;
  endTime: string;
  note?: string;
}

export const DAYS_OF_WEEK = [
  { value: 2, label: "Mon", short: "Mon", full: "Monday" },
  { value: 3, label: "Tue", short: "Tue", full: "Tuesday" },
  { value: 4, label: "Wed", short: "Wed", full: "Wednesday" },
  { value: 5, label: "Thu", short: "Thu", full: "Thursday" },
  { value: 6, label: "Fri", short: "Fri", full: "Friday" },
  { value: 7, label: "Sat", short: "Sat", full: "Saturday" },
  { value: 8, label: "Sun", short: "Sun", full: "Sunday" },
];

export const STANDARD_SLOTS = [
  {
    id: 1,
    name: "Slot 1",
    startTime: "05:00",
    endTime: "06:30",
    period: "morning",
    periodLabel: "Morning",
  },
  {
    id: 2,
    name: "Slot 2",
    startTime: "07:00",
    endTime: "08:30",
    period: "morning",
    periodLabel: "Morning",
  },
  {
    id: 3,
    name: "Slot 3",
    startTime: "09:00",
    endTime: "10:30",
    period: "morning",
    periodLabel: "Morning",
  },
  {
    id: 4,
    name: "Slot 4",
    startTime: "11:00",
    endTime: "12:30",
    period: "afternoon",
    periodLabel: "Afternoon",
  },
  {
    id: 5,
    name: "Slot 5",
    startTime: "13:00",
    endTime: "14:30",
    period: "afternoon",
    periodLabel: "Afternoon",
  },
  {
    id: 6,
    name: "Slot 6",
    startTime: "15:00",
    endTime: "16:30",
    period: "afternoon",
    periodLabel: "Afternoon",
  },
  {
    id: 7,
    name: "Slot 7",
    startTime: "17:00",
    endTime: "18:30",
    period: "evening",
    periodLabel: "Evening",
  },
  {
    id: 8,
    name: "Slot 8",
    startTime: "19:00",
    endTime: "20:30",
    period: "evening",
    periodLabel: "Evening",
  },
];

interface AvailabilityTabProps {
  onToast: (msg: string) => void;
  hasCompletedAssessment?: boolean;
}

export default function AvailabilityTab({
  onToast,
  hasCompletedAssessment = false,
}: AvailabilityTabProps) {
  const router = useRouter();
  const [slots, setSlots] = useState<AvailabilitySlot[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [syncStatus, setSyncStatus] = useState<"idle" | "saving" | "saved">("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const [isLocked, setIsLocked] = useState(false);
  const [lockReason, setLockReason] = useState<string | null>(null);
  const [activePackageInfo, setActivePackageInfo] = useState<{
    cpkgId: string;
    packageName: string;
    trainerName?: string | null;
    totalSessions: number;
    remainingSessions: number;
    startDate: string;
    endDate: string;
  } | null>(null);

  // View Mode: "day" or "week"
  const [viewMode, setViewMode] = useState<"day" | "week">("day");
  // Selected day in "day" view mode (2 = Monday to 8 = Sunday)
  const [selectedDay, setSelectedDay] = useState<number>(2);

  // Precondition & Gatekeeper State
  const [isAssessmentCompleted, setIsAssessmentCompleted] = useState<boolean>(
    Boolean(hasCompletedAssessment)
  );
  const [checkingAssessment, setCheckingAssessment] = useState(true);
  const [showGatekeeperModal, setShowGatekeeperModal] = useState(false);

  // Sync prop hasCompletedAssessment
  useEffect(() => {
    if (hasCompletedAssessment !== undefined) {
      setIsAssessmentCompleted(Boolean(hasCompletedAssessment));
    }
  }, [hasCompletedAssessment]);

  // Check assessment status from API
  useEffect(() => {
    let isMounted = true;

    async function checkAssessmentStatus() {
      try {
        const res = await api.get<any>("/api/customers/me/assessment");
        if (isMounted && res?.data) {
          setIsAssessmentCompleted(Boolean(res.data.isCompleted));
        }
      } catch (e) {
        // Fallback to prop
      } finally {
        if (isMounted) setCheckingAssessment(false);
      }
    }

    checkAssessmentStatus();

    return () => {
      isMounted = false;
    };
  }, []);

  // Load availability from server
  useEffect(() => {
    let isMounted = true;

    async function fetchAvailability() {
      try {
        setLoading(true);
        const res = await api.get<any>(
          "/api/customer-availabilities/my-availability"
        );
        if (isMounted && res) {
          if (Array.isArray(res.data)) {
            setSlots(res.data);
          }
          if (res.canEdit !== undefined) {
            setIsLocked(!res.canEdit);
          }
          if (res.lockReason) {
            setLockReason(res.lockReason);
          }
          if (res.activePackage) {
            setActivePackageInfo(res.activePackage);
          }
        }
      } catch (err: any) {
        console.error("Failed to load customer availability:", err);
        if (isMounted) {
          setErrorMsg("Unable to load availability schedule from server.");
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    fetchAvailability();

    return () => {
      isMounted = false;
    };
  }, []);

  // Check if slot is selected
  const isSlotSelected = (dayOfWeek: number, startTime: string, endTime: string) => {
    return slots.some(
      (s) =>
        s.dayOfWeek === dayOfWeek &&
        s.startTime === startTime &&
        s.endTime === endTime
    );
  };

  // Sync slots to server
  const saveSlotsToServer = async (newSlots: AvailabilitySlot[], message: string) => {
    if (isLocked) {
      setErrorMsg(
        lockReason ||
          "Availability schedule is locked under your active PT package."
      );
      onToast("Availability schedule is locked under your active PT package.");
      return;
    }

    setSlots(newSlots);
    setSyncStatus("saving");
    setErrorMsg("");

    try {
      setSaving(true);

      const payload = {
        slots: newSlots.map((s) => ({
          dayOfWeek: s.dayOfWeek,
          startTime: s.startTime,
          endTime: s.endTime,
          note: s.note || undefined,
        })),
      };

      const res = await api.put<any>(
        "/api/customer-availabilities/my-availability",
        payload
      );

      if (res?.data && Array.isArray(res.data)) {
        setSlots(res.data);
      }

      setSyncStatus("saved");
      onToast(message);
      setTimeout(() => {
        setSyncStatus("idle");
      }, 1500);
    } catch (err: any) {
      console.error("Failed to save availability:", err);
      setSyncStatus("idle");
      let msg = "Unable to save availability slots. Please try again.";
      if (err?.data?.message) {
        msg = Array.isArray(err.data.message)
          ? err.data.message.join(", ")
          : err.data.message;
      } else if (err?.message) {
        msg = err.message;
      }
      setErrorMsg(msg);
    } finally {
      setSaving(false);
    }
  };

  // Toggle single slot
  const handleToggleSlot = async (
    dayOfWeek: number,
    slotDef: { id: number; name: string; startTime: string; endTime: string }
  ) => {
    if (isLocked) {
      setErrorMsg(
        lockReason ||
          "Availability schedule is locked under your active PT package."
      );
      onToast("Availability schedule is locked under your active PT package.");
      return;
    }

    if (!isAssessmentCompleted) {
      setShowGatekeeperModal(true);
      return;
    }

    const dayObj = DAYS_OF_WEEK.find((d) => d.value === dayOfWeek);
    const dayLabel = dayObj?.full || dayObj?.label || `Day ${dayOfWeek}`;

    const exists = slots.find(
      (s) =>
        s.dayOfWeek === dayOfWeek &&
        s.startTime === slotDef.startTime &&
        s.endTime === slotDef.endTime
    );

    let updatedSlots: AvailabilitySlot[];
    let toastMessage = "";

    if (exists) {
      updatedSlots = slots.filter(
        (s) =>
          !(
            s.dayOfWeek === dayOfWeek &&
            s.startTime === slotDef.startTime &&
            s.endTime === slotDef.endTime
          )
      );
      toastMessage = `Unselected ${slotDef.name} (${slotDef.startTime} – ${slotDef.endTime}) on ${dayLabel}`;
    } else {
      const newSlot: AvailabilitySlot = {
        dayOfWeek,
        dayLabel,
        startTime: slotDef.startTime,
        endTime: slotDef.endTime,
      };

      updatedSlots = [...slots, newSlot].sort((a, b) => {
        if (a.dayOfWeek === b.dayOfWeek) {
          return a.startTime.localeCompare(b.startTime);
        }
        return a.dayOfWeek - b.dayOfWeek;
      });
      toastMessage = `Selected ${slotDef.name} (${slotDef.startTime} – ${slotDef.endTime}) on ${dayLabel}`;
    }

    await saveSlotsToServer(updatedSlots, toastMessage);
  };

  // Select all 8 slots for a day
  const handleSelectAllForDay = async (dayOfWeek: number) => {
    if (isLocked) {
      onToast("Availability schedule is locked under your active PT package.");
      return;
    }
    if (!isAssessmentCompleted) {
      setShowGatekeeperModal(true);
      return;
    }

    const dayObj = DAYS_OF_WEEK.find((d) => d.value === dayOfWeek);
    const dayLabel = dayObj?.full || dayObj?.label || `Day ${dayOfWeek}`;

    const otherSlots = slots.filter((s) => s.dayOfWeek !== dayOfWeek);
    const newDaySlots: AvailabilitySlot[] = STANDARD_SLOTS.map((s) => ({
      dayOfWeek,
      dayLabel,
      startTime: s.startTime,
      endTime: s.endTime,
    }));

    const updatedSlots = [...otherSlots, ...newDaySlots].sort((a, b) => {
      if (a.dayOfWeek === b.dayOfWeek) {
        return a.startTime.localeCompare(b.startTime);
      }
      return a.dayOfWeek - b.dayOfWeek;
    });

    await saveSlotsToServer(
      updatedSlots,
      `Selected all 8 slots for ${dayLabel}!`
    );
  };

  // Clear all slots for a day
  const handleClearForDay = async (dayOfWeek: number) => {
    if (isLocked) {
      onToast("Availability schedule is locked under your active PT package.");
      return;
    }
    const dayObj = DAYS_OF_WEEK.find((d) => d.value === dayOfWeek);
    const dayLabel = dayObj?.full || dayObj?.label || `Day ${dayOfWeek}`;

    const updatedSlots = slots.filter((s) => s.dayOfWeek !== dayOfWeek);
    await saveSlotsToServer(
      updatedSlots,
      `Cleared availability for ${dayLabel}`
    );
  };

  // Copy slots of current day to all days
  const handleApplyCurrentDayToAllDays = async (sourceDayOfWeek: number) => {
    if (isLocked) {
      onToast("Availability schedule is locked under your active PT package.");
      return;
    }
    if (!isAssessmentCompleted) {
      setShowGatekeeperModal(true);
      return;
    }

    const sourceDaySlots = slots.filter((s) => s.dayOfWeek === sourceDayOfWeek);
    if (sourceDaySlots.length === 0) {
      onToast("This day does not have any active slots to copy.");
      return;
    }

    const dayObj = DAYS_OF_WEEK.find((d) => d.value === sourceDayOfWeek);
    const dayLabel = dayObj?.full || dayObj?.label || `Day ${sourceDayOfWeek}`;

    const newAllSlots: AvailabilitySlot[] = [];
    for (const d of DAYS_OF_WEEK) {
      for (const slot of sourceDaySlots) {
        newAllSlots.push({
          dayOfWeek: d.value,
          dayLabel: d.label,
          startTime: slot.startTime,
          endTime: slot.endTime,
        });
      }
    }

    await saveSlotsToServer(
      newAllSlots,
      `Applied availability slots from ${dayLabel} to all days of the week!`
    );
  };

  // Select full week (56 slots)
  const handleSelectFullWeek = async () => {
    if (isLocked) {
      onToast("Availability schedule is locked under your active PT package.");
      return;
    }
    if (!isAssessmentCompleted) {
      setShowGatekeeperModal(true);
      return;
    }

    const fullSlots: AvailabilitySlot[] = [];
    for (const d of DAYS_OF_WEEK) {
      for (const s of STANDARD_SLOTS) {
        fullSlots.push({
          dayOfWeek: d.value,
          dayLabel: d.label,
          startTime: s.startTime,
          endTime: s.endTime,
        });
      }
    }

    await saveSlotsToServer(
      fullSlots,
      "Registered available for all weekly slots (56 slots)!"
    );
  };

  // Clear all slots
  const handleClearAll = async () => {
    if (isLocked) {
      onToast("Availability schedule is locked under your active PT package.");
      return;
    }
    if (slots.length === 0) return;
    await saveSlotsToServer([], "Cleared all availability slots for the week.");
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[350px] text-zinc-400">
        <Loader2 className="w-7 h-7 text-emerald-500 animate-spin mb-3" />
        <p className="text-xs font-semibold uppercase tracking-wider">
          Loading your availability schedule...
        </p>
      </div>
    );
  }

  const currentDayObj =
    DAYS_OF_WEEK.find((d) => d.value === selectedDay) || DAYS_OF_WEEK[0];
  const currentDaySlots = slots.filter((s) => s.dayOfWeek === selectedDay);

  // Render single slot card
  const renderSlotCard = (slot: (typeof STANDARD_SLOTS)[0]) => {
    const selected = isSlotSelected(selectedDay, slot.startTime, slot.endTime);

    return (
      <button
        key={slot.id}
        type="button"
        onClick={() => handleToggleSlot(selectedDay, slot)}
        disabled={isLocked || saving}
        title={
          isLocked
            ? "Availability schedule is locked to align with trainer schedule"
            : undefined
        }
        className={`p-4 rounded-2xl border text-left transition-all relative overflow-hidden group ${
          isLocked
            ? selected
              ? "bg-emerald-500/10 border-emerald-500/40 text-white cursor-not-allowed shadow-inner"
              : "bg-zinc-900/30 border-zinc-800/80 text-zinc-600 opacity-50 cursor-not-allowed"
            : selected
            ? "bg-emerald-500/15 border-emerald-500 text-white shadow-lg shadow-emerald-950/30 ring-1 ring-emerald-500/30 cursor-pointer"
            : "bg-[#090d14] border-white/[0.08] text-zinc-400 hover:border-white/20 hover:text-zinc-200 cursor-pointer"
        }`}
      >
        <div className="flex items-center justify-between">
          <span
            className={`text-xs font-black tracking-wide ${
              isLocked && !selected ? "text-zinc-600" : "text-zinc-300"
            }`}
          >
            {slot.name}
          </span>
          <div
            className={`w-6 h-6 rounded-full flex items-center justify-center transition-all ${
              isLocked
                ? selected
                  ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/40"
                  : "bg-zinc-800/50 text-zinc-600"
                : selected
                ? "bg-emerald-500 text-zinc-950"
                : "bg-zinc-800 text-zinc-500 group-hover:text-zinc-300"
            }`}
          >
            {isLocked ? (
              <LockKeyhole className="w-3 h-3 text-current" />
            ) : selected ? (
              <Check className="w-3.5 h-3.5 stroke-[3]" />
            ) : (
              <span className="text-xs font-bold">+</span>
            )}
          </div>
        </div>

        <div className="mt-2.5">
          <p
            className={`text-lg font-black tracking-tight font-mono ${
              selected
                ? isLocked
                  ? "text-emerald-300"
                  : "text-emerald-400"
                : isLocked
                ? "text-zinc-600"
                : "text-white"
            }`}
          >
            {slot.startTime} – {slot.endTime}
          </p>
          <div className="flex items-center gap-2 mt-1">
            <span
              className={`text-[11px] ${
                isLocked ? "text-zinc-600" : "text-zinc-500"
              }`}
            >
              90 mins
            </span>
            <span className="text-zinc-700">•</span>
            <span
              className={`text-[11px] font-bold ${
                selected
                  ? "text-emerald-400"
                  : isLocked
                  ? "text-zinc-600"
                  : "text-zinc-500"
              }`}
            >
              {isLocked
                ? selected
                  ? "Fixed to PT"
                  : "Locked"
                : selected
                ? "Available"
                : "Unavailable"}
            </span>
          </div>
        </div>
      </button>
    );
  };

  // Group slots into 3 periods
  const morningSlots = STANDARD_SLOTS.filter((s) => s.period === "morning");
  const afternoonSlots = STANDARD_SLOTS.filter((s) => s.period === "afternoon");
  const eveningSlots = STANDARD_SLOTS.filter((s) => s.period === "evening");

  return (
    <div className="space-y-5">
      {/* Error alert */}
      {errorMsg && (
        <div className="flex items-start gap-2.5 p-3.5 rounded-xl border border-rose-500/30 bg-rose-500/10 text-rose-300 text-xs">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Lock banner for active PT package */}
      {isLocked && (
        <div className="p-4 sm:p-5 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex flex-col sm:flex-row items-start gap-4 shadow-sm animate-fade-in">
          <div className="p-2.5 rounded-xl bg-amber-500/20 text-amber-300 border border-amber-500/30 shrink-0 mt-0.5">
            <LockKeyhole className="w-5 h-5" />
          </div>
          <div className="space-y-1.5 flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h4 className="text-xs font-bold text-amber-300 uppercase tracking-wider flex items-center gap-1.5">
                <span>Availability schedule is locked under active PT package</span>
              </h4>
              {activePackageInfo && (
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-md bg-amber-500/20 text-amber-200 border border-amber-500/30">
                  {activePackageInfo.remainingSessions}/{activePackageInfo.totalSessions} sessions left · Valid until {activePackageInfo.endDate}
                </span>
              )}
            </div>
            <p className="text-xs text-zinc-300 leading-relaxed">
              {lockReason ||
                "You are currently in an active PT package. Fixed availability is preserved to avoid scheduling conflicts with your personal trainer. You can update this once the package expires."}
            </p>
          </div>
        </div>
      )}

      {/* Fitness assessment banner if pending */}
      {!isAssessmentCompleted && !checkingAssessment && (
        <div className="p-4 rounded-2xl bg-amber-950/20 border border-amber-500/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-sm animate-fade-in">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 shrink-0 mt-0.5">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <h4 className="text-xs font-bold text-amber-300 uppercase tracking-wider">
                Physical safety assessment required before scheduling
              </h4>
              <p className="text-xs text-zinc-300 leading-relaxed max-w-xl">
                Please complete the fitness assessment so your trainer understands your condition and can design the safest training program.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              const returnUrl = encodeURIComponent("/profile?tab=availability");
              router.push(`/khao-sat-suc-khoe?returnUrl=${returnUrl}`);
            }}
            className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-bold transition shrink-0 flex items-center gap-1.5 shadow-md shadow-amber-500/10 cursor-pointer w-full sm:w-auto justify-center"
          >
            <span>Take Assessment Now</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* MAIN CONTROLS BAR (Header & Quick Actions) */}
      <div className="bg-[#111622] border border-white/[0.08] rounded-xl p-4 sm:p-5 shadow-sm space-y-4">
        {/* ROW 1: TITLE & VIEW MODE SWITCH */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-emerald-400" />
              <h3 className="text-sm font-semibold text-white">
                Trainer Matching Availability
              </h3>
            </div>
            <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
              Select your available time slots for optimal PT scheduling. Standard session is{" "}
              <span className="text-zinc-200 font-medium">90 mins</span> (with 30-min break
              between shifts), selectable per slot or across the full week.
            </p>
          </div>

          {/* View Mode Toggle: By Day / Full Week */}
          <div className="flex items-center self-start sm:self-auto bg-[#090d14] p-1 rounded-lg border border-white/[0.08] shrink-0">
            <button
              type="button"
              onClick={() => setViewMode("day")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                viewMode === "day"
                  ? "bg-white/[0.08] text-white border border-white/10"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              <CalendarDays className="w-3.5 h-3.5" />
              <span>By Day</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode("week")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                viewMode === "week"
                  ? "bg-white/[0.08] text-white border border-white/10"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>Full Week</span>
            </button>
          </div>
        </div>

        {/* ROW 2: STATS & ACTION BUTTONS */}
        <div className="pt-3 border-t border-white/[0.08] flex flex-wrap items-center justify-between gap-3">
          {/* Left: Stats badge + sync status */}
          <div className="flex items-center gap-2.5">
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#090d14] border border-white/[0.08] text-xs font-medium text-emerald-400">
              <Sparkles className="w-3.5 h-3.5" />
              <span>
                Selected: <strong className="text-white font-mono text-sm tabular-nums">{slots.length}</strong> / 56 slots
              </span>
            </div>

            {syncStatus === "saving" && (
              <span className="flex items-center gap-1.5 text-[11px] text-zinc-400 animate-pulse">
                <Loader2 className="w-3 h-3 animate-spin text-emerald-400" />
                Saving...
              </span>
            )}
            {syncStatus === "saved" && (
              <span className="flex items-center gap-1 text-[11px] text-emerald-400">
                <CheckCircle2 className="w-3 h-3" />
                Saved to server
              </span>
            )}
          </div>

          {/* Right: Actions */}
          <div className="flex items-center gap-2">
            {slots.length > 0 && (
              <button
                type="button"
                onClick={handleClearAll}
                className="px-3.5 py-1.5 rounded-xl bg-zinc-800/90 hover:bg-rose-500/20 text-zinc-300 hover:text-rose-400 border border-zinc-700 hover:border-rose-500/30 text-xs font-semibold transition cursor-pointer"
              >
                Clear All
              </button>
            )}
            <button
              type="button"
              onClick={handleSelectFullWeek}
              disabled={slots.length === 56}
              className="px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer shadow-sm shadow-emerald-950/20"
            >
              Select Full Week
            </button>
          </div>
        </div>
      </div>

      {/* 7 DAYS SELECTOR PILLS */}
      <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
        {DAYS_OF_WEEK.map((d) => {
          const count = slots.filter((s) => s.dayOfWeek === d.value).length;
          const isSelected = selectedDay === d.value && viewMode === "day";
          const hasSlots = count > 0;

          return (
            <button
              key={d.value}
              type="button"
              onClick={() => {
                setSelectedDay(d.value);
                setViewMode("day");
              }}
              className={`p-2 sm:p-3 rounded-xl border text-center transition-colors cursor-pointer flex flex-col items-center justify-between min-h-[64px] sm:min-h-[72px] ${
                isSelected
                  ? "bg-emerald-500/15 border-emerald-500 text-white shadow-xs"
                  : hasSlots
                  ? "bg-[#111622] border-emerald-500/30 hover:border-emerald-500/50 text-zinc-200"
                  : "bg-[#111622] border-white/[0.08] hover:border-white/20 text-zinc-400"
              }`}
            >
              <span
                className={`text-xs sm:text-sm font-semibold ${
                  isSelected ? "text-emerald-400" : "text-zinc-200"
                }`}
              >
                {d.label}
              </span>
              <div className="mt-1">
                {count === 8 ? (
                  <span className="inline-block px-1.5 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                    Full
                  </span>
                ) : count > 0 ? (
                  <span className="text-[10px] font-semibold text-emerald-400 tabular-nums">
                    {count}/8
                  </span>
                ) : (
                  <span className="text-[10px] text-zinc-500">Empty</span>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* MODE 1: DAY VIEW */}
      {viewMode === "day" && (
        <div className="bg-[#111622] border border-white/[0.08] rounded-xl p-5 sm:p-6 shadow-sm space-y-6">
          {/* Day Title & Day Actions */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-white/[0.08] gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold text-sm">
                {currentDayObj.short}
              </div>
              <div>
                <h4 className="text-base font-semibold text-white flex items-center gap-2">
                  <span>{currentDayObj.full}</span>
                  <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-[#090d14] border border-white/[0.08] text-zinc-400 tabular-nums">
                    {currentDaySlots.length}/8 slots selected
                  </span>
                </h4>
                <p className="text-[11px] text-zinc-400 mt-0.5">
                  Click each slot below to toggle your availability for this day.
                </p>
              </div>
            </div>

            {/* Day action buttons */}
            <div className="flex items-center gap-2 shrink-0">
              {currentDaySlots.length < 8 ? (
                <button
                  type="button"
                  onClick={() => handleSelectAllForDay(selectedDay)}
                  disabled={saving}
                  className="px-3.5 py-2 rounded-lg bg-[#090d14] hover:bg-white/[0.06] text-emerald-400 hover:text-emerald-300 border border-white/[0.08] hover:border-emerald-500/40 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer"
                >
                  Select Entire Day
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => handleClearForDay(selectedDay)}
                  disabled={saving}
                  className="px-3.5 py-2 rounded-lg bg-[#090d14] hover:bg-rose-500/10 text-zinc-400 hover:text-rose-400 border border-white/[0.08] hover:border-rose-500/20 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer"
                >
                  Clear This Day
                </button>
              )}

              {currentDaySlots.length > 0 && (
                <button
                  type="button"
                  onClick={() => handleApplyCurrentDayToAllDays(selectedDay)}
                  disabled={saving}
                  className="px-3.5 py-2 rounded-lg bg-[#090d14] hover:bg-white/[0.06] text-blue-400 hover:text-blue-300 border border-white/[0.08] hover:border-blue-500/30 text-xs font-medium whitespace-nowrap transition-colors flex items-center gap-1.5 cursor-pointer"
                  title="Copy this day's availability to all days of the week"
                >
                  <Copy className="w-3.5 h-3.5 shrink-0" />
                  <span>Apply All Week</span>
                </button>
              )}
            </div>
          </div>

          {/* GROUP 1: MORNING (Slot 1, 2, 3) */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-amber-400 uppercase tracking-wider">
              <Sunrise className="w-4 h-4" />
              <span>Morning (05:00 – 10:30)</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {morningSlots.map((slot) => renderSlotCard(slot))}
            </div>
          </div>

          {/* GROUP 2: AFTERNOON (Slot 4, 5, 6) */}
          <div className="space-y-3 pt-2">
            <div className="flex items-center gap-2 text-xs font-bold text-orange-400 uppercase tracking-wider">
              <Sun className="w-4 h-4" />
              <span>Afternoon (11:00 – 16:30)</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {afternoonSlots.map((slot) => renderSlotCard(slot))}
            </div>
          </div>

          {/* GROUP 3: EVENING (Slot 7, 8) */}
          <div className="space-y-3 pt-2">
            <div className="flex items-center gap-2 text-xs font-bold text-indigo-400 uppercase tracking-wider">
              <Moon className="w-4 h-4" />
              <span>Evening (17:00 – 20:30)</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {eveningSlots.map((slot) => renderSlotCard(slot))}
            </div>
          </div>
        </div>
      )}

      {/* MODE 2: FULL WEEK GRID */}
      {viewMode === "week" && (
        <div className="bg-[#111622] border border-white/[0.08] rounded-xl overflow-hidden shadow-sm">
          <div className="p-4 border-b border-white/[0.08] flex items-center justify-between">
            <h4 className="text-xs font-semibold text-white uppercase tracking-wider flex items-center gap-2">
              <LayoutGrid className="w-4 h-4 text-emerald-400" />
              <span>7-Day Availability Matrix</span>
            </h4>
            <span className="text-[11px] text-zinc-400">
              Click any cell to toggle your availability
            </span>
          </div>

          <div className="overflow-x-auto w-full">
            <table className="w-full text-center border-collapse">
              <thead>
                <tr className="border-b border-white/[0.08] bg-[#090d14] text-xs text-zinc-400 font-medium uppercase">
                  <th className="py-3 px-3 text-left w-32 pl-4">Time Slot</th>
                  {DAYS_OF_WEEK.map((d) => {
                    const daySlotsCount = slots.filter((s) => s.dayOfWeek === d.value).length;
                    return (
                      <th key={d.value} className="py-3 px-2 min-w-[85px]">
                        <div className="flex flex-col items-center">
                          <span className="text-white font-semibold text-xs">{d.short}</span>
                          <span
                            className={`text-[10px] mt-0.5 tabular-nums ${
                              daySlotsCount > 0 ? "text-emerald-400 font-medium" : "text-zinc-500"
                            }`}
                          >
                            {daySlotsCount}/8
                          </span>
                        </div>
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.05] text-xs">
                {STANDARD_SLOTS.map((slotDef) => (
                  <tr key={slotDef.id} className="hover:bg-white/[0.02] transition-colors">
                    <td className="py-2 px-3 text-left pl-4 bg-[#090d14] border-r border-white/[0.08]">
                      <p className="font-semibold text-white text-xs">{slotDef.name}</p>
                      <p className="text-[10px] text-zinc-400 font-mono tabular-nums">
                        {slotDef.startTime} – {slotDef.endTime}
                      </p>
                    </td>

                    {DAYS_OF_WEEK.map((day) => {
                      const selected = isSlotSelected(day.value, slotDef.startTime, slotDef.endTime);
                      return (
                        <td key={day.value} className="py-1.5 px-1.5">
                          <button
                            type="button"
                            onClick={() => handleToggleSlot(day.value, slotDef)}
                            disabled={isLocked || saving}
                            title={isLocked ? "Availability schedule is locked under active PT package" : undefined}
                            className={`w-full py-2 rounded-lg text-xs font-medium transition-colors border flex items-center justify-center gap-1 ${
                              isLocked
                                ? selected
                                  ? "bg-emerald-500/15 border-emerald-500/40 text-emerald-300 cursor-not-allowed"
                                  : "bg-zinc-900/30 border-zinc-800/80 text-zinc-600 opacity-40 cursor-not-allowed"
                                : selected
                                ? "bg-emerald-500/20 border-emerald-500/50 text-emerald-300 shadow-xs cursor-pointer"
                                : "bg-[#090d14] hover:bg-white/[0.04] border-white/[0.08] text-zinc-500 hover:text-zinc-300 cursor-pointer"
                            }`}
                          >
                            {selected ? (
                              <>
                                {isLocked ? (
                                  <LockKeyhole className="w-3 h-3 text-emerald-400" />
                                ) : (
                                  <Check className="w-3 h-3 text-emerald-400 stroke-[3]" />
                                )}
                                <span className="text-[11px]">{isLocked ? "Fixed" : "Free"}</span>
                              </>
                            ) : (
                              <span className="text-[11px] font-normal opacity-40">—</span>
                            )}
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* GATEKEEPER MODAL */}
      {showGatekeeperModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/80 backdrop-blur-sm transition-opacity"
            onClick={() => setShowGatekeeperModal(false)}
          />

          <div className="relative w-full max-w-lg rounded-xl border border-white/[0.08] bg-[#111622] text-zinc-100 shadow-2xl overflow-hidden animate-scale-up">
            <div className="p-5 border-b border-white/[0.08] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-400">
                  <ShieldAlert className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-white">
                    Physical Assessment Required
                  </h3>
                  <p className="text-[11px] text-zinc-400 mt-0.5">
                    Mandatory sports medical safety standard
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowGatekeeperModal(false)}
                className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4 text-xs text-zinc-300 leading-relaxed">
              <p>
                The system detected that you <strong>have not completed the initial physical assessment</strong>.
              </p>
              <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-300 space-y-1.5">
                <p className="font-bold">Benefits of completing the assessment:</p>
                <ul className="list-disc list-inside space-y-1 text-[11px] text-amber-200/90">
                  <li>Your trainer knows your cardiovascular history, blood pressure, and spine/joint conditions.</li>
                  <li>Prevents contraindicated or unsafe exercises.</li>
                  <li>Customizes workout plans precisely to your fitness goals.</li>
                </ul>
              </div>
              <p className="text-zinc-400 text-[11px]">
                The survey takes only about 2 minutes to complete. Would you like to take it now?
              </p>
            </div>

            <div className="p-4 bg-[#111622] border-t border-white/[0.08] flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setShowGatekeeperModal(false)}
                className="px-4 py-2 rounded-lg text-xs font-medium text-zinc-400 hover:text-white hover:bg-white/[0.04] transition cursor-pointer"
              >
                Later
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowGatekeeperModal(false);
                  const returnUrl = encodeURIComponent("/profile?tab=availability");
                  router.push(`/khao-sat-suc-khoe?returnUrl=${returnUrl}`);
                }}
                className="px-4 py-2 rounded-lg text-xs font-semibold text-zinc-950 bg-amber-500 hover:bg-amber-400 transition flex items-center gap-1.5 shadow-xs cursor-pointer"
              >
                <span>Take Assessment Now</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
