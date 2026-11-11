export interface MetricSummary {
  weight: number;
  startWeight: number;
  weightTrend: number;
  height?: number | null;
  bmi?: number | null;
  bmiCategory: string;
  bodyFat?: number | null;
  bodyFatTrend?: number | null;
  muscleMass?: number | null;
  muscleMassTrend?: number | null;
  completedSessions: number;
  totalSessions: number;
}

export interface CoachFeedbackItem {
  id: string;
  title: string;
  phase?: string | null;
  trainerNotes: string;
  nextPhaseGoals?: string | null;
  reviewedAt: string;
  trainerName: string;
  trainerAvatarUrl?: string | null;
}

export interface MetricHistoryItem {
  id: string;
  date: string;
  recordedDate: string;
  weightKg: number;
  heightCm?: number | null;
  bmi?: number | null;
  bodyFatPercentage?: number | null;
  muscleMassKg?: number | null;
  coachFeedback?: CoachFeedbackItem | null;
}

export interface AssignedTrainerInfo {
  id: string;
  fullName: string;
  avatarUrl?: string | null;
  phone?: string | null;
  packageName?: string | null;
}

export interface CustomerBodyMetricsResponse {
  summary: MetricSummary | null;
  history: MetricHistoryItem[];
  assignedTrainer: AssignedTrainerInfo | null;
}
