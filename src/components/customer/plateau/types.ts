export interface PlateauWeeklyMetric {
  weekLabel: string;
  startDate: string;
  volumeKg: number;
  estimated1rmKg: number;
  topSet?: string;
}

export interface PlateauAlertItem {
  id: string;
  customerId: string;
  customerName: string;
  customerCode?: string;
  customerAvatar?: string | null;
  trainerId?: string | null;
  trainerName?: string | null;
  exerciseId: string;
  exerciseName: string;
  muscleGroup: string;
  triggeredAt: string;
  consecutiveWeeks: number;
  avgRpe?: number | null;
  alertStatus: "ACTIVE" | "ACKNOWLEDGED" | "RESOLVED" | "DISMISSED";
  adjustmentNote?: string | null;
  resolvedAt?: string | null;
  stagnantVolume: number;
  estimated1rm: number;
  weeklyMetrics: PlateauWeeklyMetric[];
  detectedCause: "OVERTRAINING" | "ADAPTIVE_RESISTANCE" | "UNDER_STIMULATION";
  systemRecommendation: string;
}

export interface PlateauAlertsResponse {
  alerts: PlateauAlertItem[];
  activeCount: number;
  resolvedCount: number;
}
