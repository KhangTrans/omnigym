// --- 8 STANDARD SLOTS OF OMNIGYM ---
export interface StandardSlotDef {
  slotNumber: number;
  name: string;
  startTime: string;
  endTime: string;
  period: "morning" | "afternoon" | "evening";
  periodLabel: string;
}

export const STANDARD_SLOTS: StandardSlotDef[] = [
  { slotNumber: 1, name: "Slot 1", startTime: "05:00", endTime: "06:30", period: "morning", periodLabel: "Morning" },
  { slotNumber: 2, name: "Slot 2", startTime: "07:00", endTime: "08:30", period: "morning", periodLabel: "Morning" },
  { slotNumber: 3, name: "Slot 3", startTime: "09:00", endTime: "10:30", period: "morning", periodLabel: "Morning" },
  { slotNumber: 4, name: "Slot 4", startTime: "11:00", endTime: "12:30", period: "afternoon", periodLabel: "Noon" },
  { slotNumber: 5, name: "Slot 5", startTime: "13:00", endTime: "14:30", period: "afternoon", periodLabel: "Afternoon" },
  { slotNumber: 6, name: "Slot 6", startTime: "15:00", endTime: "16:30", period: "afternoon", periodLabel: "Afternoon" },
  { slotNumber: 7, name: "Slot 7", startTime: "17:00", endTime: "18:30", period: "evening", periodLabel: "Evening" },
  { slotNumber: 8, name: "Slot 8", startTime: "19:00", endTime: "20:30", period: "evening", periodLabel: "Evening" },
];

// --- TYPES FOR TRAINER PERSONAL CALENDAR ---
export interface PersonalCustomerInfo {
  id: string;
  fullName: string;
  avatarUrl: string | null;
  phone: string | null;
  customerCode: string;
}

export interface PersonalPackageInfo {
  id: string;
  name: string;
  remainingSessions: number;
  totalSessions: number;
}

export interface PersonalSessionExerciseItem {
  id: string;
  dayOfWeek: number;
  targetSets: number;
  targetReps: string;
  targetWeightKg?: number | null;
  restSeconds?: number | null;
  setDetails?: Array<{
    set: number;
    reps: string;
    weight?: number | null;
  }> | null;
  exercise: {
    id: string;
    name: string;
    muscleGroup: string;
    equipment?: string | null;
    videoUrl?: string | null;
    instruction?: string | null;
  };
}

export interface PersonalSessionItem {
  sessionId: string;
  startTime: string;
  endTime: string;
  status: "SCHEDULED" | "COMPLETED" | "RESCHEDULED" | "CANCELLED";
  rescheduleTime: string | null;
  rescheduleReason: string | null;
  rescheduleCount?: number;
  sessionNotes: string | null;
  trainerFeedback?: string | null;
  rpeScore: number | null;
  customer: PersonalCustomerInfo;
  package: PersonalPackageInfo;
  workoutPlanId?: string | null;
  workoutPlanTitle: string | null;
  workoutPlanDetails?: PersonalSessionExerciseItem[];
  isAdvanceBookingCompliant: boolean;
  isVerifiedCompleted: boolean;
  isReviewed?: boolean;
}

export interface PersonalDayOffItem {
  id: string;
  offDate: string | null;
  dayOfWeek: number | null;
  reason: string | null;
  status: string;
}

export interface PersonalKpiSummary {
  totalSessions: number;
  scheduledSessions: number;
  completedSessions: number;
  rescheduledSessions: number;
  cancelledSessions: number;
  totalTeachingHours: number;
  activeClientsCount: number;
}

export interface PersonalScheduleApiResponse {
  timeRange: {
    startDate: string;
    endDate: string;
  };
  kpi: PersonalKpiSummary;
  sessions: PersonalSessionItem[];
  dayOffs: PersonalDayOffItem[];
}
