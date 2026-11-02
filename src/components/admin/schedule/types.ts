export interface TrainerScheduleKpi {
  totalSessions: number;
  scheduledSessions: number;
  completedSessions: number;
  rescheduledSessions: number;
  cancelledSessions: number;
  totalTeachingHours: number;
  activeTrainersCount: number;
  peakHour: string | null;
}

export interface HeatmapSlot {
  date: string;
  dayOfWeek: number;
  timeSlot: string;
  sessionCount: number;
  trainerCount: number;
  densityLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'PEAK' | string;
}

export interface TrainerWorkloadSummary {
  trainerId: string;
  fullName: string;
  avatarUrl: string | null;
  specialization: string | null;
  sessionCount: number;
  totalHours: number;
  completedCount: number;
  scheduledCount: number;
  activeClientsCount: number;
}

export interface TrainerScheduleTrainer {
  id: string;
  fullName: string;
  avatarUrl: string | null;
  specialization: string | null;
  phone: string | null;
  ratingAvg: number;
}

export interface TrainerScheduleCustomer {
  id: string;
  fullName: string;
  avatarUrl: string | null;
  phone: string | null;
}

export interface TrainerSchedulePackage {
  id: string;
  name: string;
  remainingSessions: number;
  totalSessions: number;
}

export interface TrainerScheduleItem {
  sessionId: string;
  startTime: string;
  endTime: string;
  status: 'SCHEDULED' | 'COMPLETED' | 'RESCHEDULED' | 'CANCELLED' | string;
  rescheduleTime: string | null;
  rescheduleReason: string | null;
  sessionNotes: string | null;
  rpeScore: number | null;
  trainer: TrainerScheduleTrainer;
  customer: TrainerScheduleCustomer;
  package: TrainerSchedulePackage;
  workoutPlanTitle: string | null;
}

export interface TrainerDayOffItem {
  id: string;
  trainerId: string;
  trainerName: string;
  offDate: string | null;
  dayOfWeek: number | null;
  reason: string | null;
  status: string;
}

export interface TimeRange {
  startDate: string;
  endDate: string;
}

export interface AdminTrainerScheduleResponse {
  timeRange: TimeRange;
  kpi: TrainerScheduleKpi;
  densityHeatmap: HeatmapSlot[];
  trainerWorkloads: TrainerWorkloadSummary[];
  sessions: TrainerScheduleItem[];
  dayOffs: TrainerDayOffItem[];
}

export type TimeSlotFilter = 'ALL' | 'MORNING' | 'AFTERNOON' | 'EVENING';
