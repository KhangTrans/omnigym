import {
  PersonalSessionExerciseItem,
  PersonalSessionItem,
  StandardSlotDef,
} from "./types";

// Format local date YYYY-MM-DD
export function formatLocalDate(d: Date): string {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function getSessionLocalDateStr(isoString: string): string {
  try {
    const d = new Date(isoString);
    return formatLocalDate(d);
  } catch {
    return isoString.split("T")[0] || "";
  }
}

// Format time HH:mm
export function formatTime(isoString: string): string {
  try {
    const d = new Date(isoString);
    if (isNaN(d.getTime())) return "";
    return `${String(d.getHours()).padStart(2, "0")}:${String(
      d.getMinutes()
    ).padStart(2, "0")}`;
  } catch {
    return "";
  }
}

// Format full readable date
export function formatFullDate(isoString: string): string {
  try {
    const d = new Date(isoString);
    return d.toLocaleDateString("en-US", {
      weekday: "long",
      month: "short",
      day: "2-digit",
      year: "numeric",
    });
  } catch {
    return isoString;
  }
}

// Session time relative status
export function getSessionTimeStatus(
  startTimeStr: string,
  endTimeStr: string
): "upcoming" | "active" | "ended" {
  try {
    const now = new Date().getTime();
    const start = new Date(startTimeStr).getTime();
    const end = new Date(endTimeStr).getTime();

    // Allow trainer to enter 15 minutes before session
    const earlyWindow = 15 * 60 * 1000;

    if (now < start - earlyWindow) {
      return "upcoming";
    }
    if (now > end) {
      return "ended";
    }
    return "active";
  } catch {
    return "upcoming";
  }
}

export function getSessionDayOfWeek(isoString: string): number {
  try {
    const d = new Date(isoString);
    const day = d.getDay(); // 0 = Sunday, 1 = Mon...
    return day === 0 ? 8 : day + 1; // 2..8
  } catch {
    return 2;
  }
}

export function getDayOfWeekLabel(dayNum: number): string {
  switch (dayNum) {
    case 2:
      return "Monday";
    case 3:
      return "Tuesday";
    case 4:
      return "Wednesday";
    case 5:
      return "Thursday";
    case 6:
      return "Friday";
    case 7:
      return "Saturday";
    case 8:
      return "Sunday";
    default:
      return `Day ${dayNum}`;
  }
}

export function formatRestTime(seconds?: number | null): string {
  if (!seconds || seconds <= 0) return "60s";
  if (seconds < 60) return `${seconds}s`;
  const minutes = seconds / 60;
  if (Number.isInteger(minutes)) return `${minutes} min`;
  return `${Number(minutes.toFixed(1))} min`;
}

export function getWeightSummary(item: PersonalSessionExerciseItem): string {
  if (Array.isArray(item.setDetails) && item.setDetails.length > 0) {
    const weights = item.setDetails
      .map((s) => s.weight)
      .filter((w): w is number => w !== undefined && w !== null && w > 0);
    if (weights.length === 0) return "Bodyweight";
    const minW = Math.min(...weights);
    const maxW = Math.max(...weights);
    return minW === maxW ? `${minW} kg` : `${minW} - ${maxW} kg`;
  }
  if (
    item.targetWeightKg !== null &&
    item.targetWeightKg !== undefined &&
    item.targetWeightKg > 0
  ) {
    return `${item.targetWeightKg} kg`;
  }
  return "Bodyweight";
}

export function getRepsSummary(item: PersonalSessionExerciseItem): string {
  if (Array.isArray(item.setDetails) && item.setDetails.length > 0) {
    const allReps = item.setDetails.map((s) => s.reps.trim()).filter(Boolean);
    const uniqueReps = Array.from(new Set(allReps));
    if (uniqueReps.length === 1) return uniqueReps[0]!;

    const numericReps = allReps.flatMap((r) => {
      const parts = r
        .split("-")
        .map((p) => parseFloat(p.trim()))
        .filter((n) => !isNaN(n) && isFinite(n));
      return parts;
    });

    if (numericReps.length > 0) {
      const minR = Math.min(...numericReps);
      const maxR = Math.max(...numericReps);
      if (isFinite(minR) && isFinite(maxR)) {
        return minR === maxR ? `${minR}` : `${minR} - ${maxR}`;
      }
    }
    if (uniqueReps.length > 0) {
      return uniqueReps.join(", ");
    }
  }
  return item.targetReps || "10-12";
}

// Exercise set details table
export function getExerciseSetsTable(item: PersonalSessionExerciseItem) {
  if (Array.isArray(item.setDetails) && item.setDetails.length > 0) {
    return item.setDetails.map((s) => {
      let repsText = `${s.reps}`.trim();
      if (!repsText.toLowerCase().includes("rep")) {
        repsText = `${repsText} reps`;
      }
      return {
        set: s.set,
        reps: repsText,
        weight:
          s.weight !== undefined && s.weight !== null && s.weight > 0
            ? `${s.weight} kg`
            : item.targetWeightKg && item.targetWeightKg > 0
            ? `${item.targetWeightKg} kg`
            : "Bodyweight",
      };
    });
  }

  const count = item.targetSets > 0 ? item.targetSets : 3;
  const defaultReps = item.targetReps?.trim()
    ? item.targetReps.toLowerCase().includes("rep")
      ? item.targetReps
      : `${item.targetReps} reps`
    : "10 - 12 reps";
  const defaultWeight =
    item.targetWeightKg && item.targetWeightKg > 0
      ? `${item.targetWeightKg} kg`
      : "Bodyweight";

  return Array.from({ length: count }, (_, i) => ({
    set: i + 1,
    reps: defaultReps,
    weight: defaultWeight,
  }));
}

// Match session to slot
export function findSessionInSlot(
  daySessions: PersonalSessionItem[],
  slot: StandardSlotDef
): PersonalSessionItem | undefined {
  return daySessions.find((s) => {
    const sStart = formatTime(s.startTime);
    if (!sStart) return false;
    if (sStart === slot.startTime) return true;

    const [sH, sM] = sStart.split(":").map(Number);
    const [slotH, slotM] = slot.startTime.split(":").map(Number);
    const [slotEndH, slotEndM] = slot.endTime.split(":").map(Number);
    if (isNaN(sH) || isNaN(slotH)) return false;

    const sTotalMin = sH * 60 + (sM || 0);
    const slotStartMin = slotH * 60 + (slotM || 0);
    const slotEndMin = (slotEndH || slotH + 1) * 60 + (slotEndM || 30);

    // Session starts within slot window or within 45 min
    if (sTotalMin >= slotStartMin - 15 && sTotalMin < slotEndMin - 15) return true;
    return Math.abs(sTotalMin - slotStartMin) <= 45;
  });
}

// Check if a completed session has trainer evaluation review
export function isSessionReviewed(session: PersonalSessionItem): boolean {
  if (session.isReviewed) return true;
  if (session.trainerFeedback) {
    try {
      const p = JSON.parse(session.trainerFeedback);
      if (
        p &&
        typeof p === "object" &&
        (p.strengths || p.techniqueScore || p.rpeScore)
      ) {
        return true;
      }
    } catch {
      // ignore
    }
  }
  if (session.rpeScore !== null && session.rpeScore !== undefined) return true;
  if (!session.sessionNotes) return false;
  try {
    const p = JSON.parse(session.sessionNotes);
    return Boolean(
      p &&
        typeof p === "object" &&
        (p.strengths || p.techniqueScore || p.rpeScore)
    );
  } catch {
    return false;
  }
}
