import { getGymMinutesOfDay, getGymOmniDay } from "@/lib/format";

export interface CustomerAvailabilitySlot {
  cavail_id?: string;
  dayOfWeek: number; // 2 = Monday ... 8 = Sunday
  startTime: string; // "HH:mm"
  endTime: string; // "HH:mm"
}

export interface BusySessionItem {
  sessionId?: string;
  startTime: string;
  endTime: string;
}

export interface ContestedSlotItem {
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  waitingCount: number;
  tightCount: number;
  level: "HIGH" | "MODERATE";
}

export interface ContestedMatchItem extends CustomerAvailabilitySlot {
  waitingCount: number;
  tightCount: number;
  level: "HIGH" | "MODERATE";
}

export interface ScheduleCompatibilityResult {
  /** All non-busy slots (clean + contested) */
  matchedCount: number;
  cleanSlots: CustomerAvailabilitySlot[];
  contestedMatches: ContestedMatchItem[];
  conflictedSlots: CustomerAvailabilitySlot[];
  highContestedCount: number;
  moderateContestedCount: number;
}

export function timeToMinutes(timeStr: string): number {
  const [h, m] = timeStr.split(":").map(Number);
  return (h || 0) * 60 + (m || 0);
}

export function checkTrainerCompatibility(
  customerSlots: CustomerAvailabilitySlot[],
  busySessions: BusySessionItem[] = [],
  contestedSlots: ContestedSlotItem[] = []
): ScheduleCompatibilityResult {
  const cleanSlots: CustomerAvailabilitySlot[] = [];
  const contestedMatches: ContestedMatchItem[] = [];
  const conflictedSlots: CustomerAvailabilitySlot[] = [];

  for (const slot of customerSlots) {
    const slotStartMin = timeToMinutes(slot.startTime);
    const slotEndMin = timeToMinutes(slot.endTime);

    const hasBusyConflict = busySessions.some((b) => {
      const bStart = new Date(b.startTime);
      const bEnd = new Date(b.endTime);
      if (isNaN(bStart.getTime()) || isNaN(bEnd.getTime())) return false;
      if (getGymOmniDay(bStart) !== slot.dayOfWeek) return false;
      const bStartMin = getGymMinutesOfDay(bStart);
      const bEndMin = getGymMinutesOfDay(bEnd);
      return Math.max(slotStartMin, bStartMin) < Math.min(slotEndMin, bEndMin);
    });

    if (hasBusyConflict) {
      conflictedSlots.push(slot);
      continue;
    }

    const contested = contestedSlots.find((c) => {
      if (c.dayOfWeek !== slot.dayOfWeek) return false;
      const cStartMin = timeToMinutes(c.startTime);
      const cEndMin = timeToMinutes(c.endTime);
      return Math.max(slotStartMin, cStartMin) < Math.min(slotEndMin, cEndMin);
    });

    if (contested) {
      contestedMatches.push({
        ...slot,
        waitingCount: contested.waitingCount,
        tightCount: contested.tightCount,
        level: contested.level,
      });
    } else {
      cleanSlots.push(slot);
    }
  }

  return {
    matchedCount: cleanSlots.length + contestedMatches.length,
    cleanSlots,
    contestedMatches,
    conflictedSlots,
    highContestedCount: contestedMatches.filter((c) => c.level === "HIGH").length,
    moderateContestedCount: contestedMatches.filter((c) => c.level === "MODERATE").length,
  };
}

export interface ScheduleNoticePayload {
  highCount: number;
  moderateCount: number;
  slots: ContestedMatchItem[];
}

/**
 * Only show a contested-slot notice when fewer than three distinct weekdays
 * still have at least one clean (uncontested) slot.
 */
export function buildScheduleNotice(
  compat: ScheduleCompatibilityResult
): ScheduleNoticePayload | null {
  const cleanDistinctDays = new Set(
    compat.cleanSlots.map((slot) => slot.dayOfWeek)
  ).size;

  if (compat.contestedMatches.length === 0 || cleanDistinctDays >= 3) {
    return null;
  }
  return {
    highCount: compat.highContestedCount,
    moderateCount: compat.moderateContestedCount,
    slots: compat.contestedMatches,
  };
}
