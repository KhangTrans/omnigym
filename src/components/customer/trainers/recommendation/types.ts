export type FitnessGoalCode =
  | "FAT_LOSS"
  | "MUSCLE_GAIN"
  | "STRENGTH"
  | "ENDURANCE"
  | "REHABILITATION";

export interface GoalOption {
  code: FitnessGoalCode;
  label: string;
  desc: string;
  iconName: string;
}

export interface SuggestedSlotItem {
  dayOfWeek: number;
  dayLabel: string;
  startTime: string;
  endTime: string;
}

export interface ScheduleMatchDetails {
  compatibleSlotsCount: number;
  suggestedSlots: SuggestedSlotItem[];
}

export interface RecommendedPackage {
  packageId: string;
  packageName: string;
  totalSessions: number;
  durationDays: number;
  totalPrice: number;
  pricePerSession: number;
}

export interface ScoreBreakdown {
  scheduleScore: number;
  ratingScore: number;
  priceScore: number;
  finalScore: number;
}

export interface RecommendedTrainerItem {
  trainerId: string;
  fullName: string;
  avatarUrl?: string | null;
  trainerTier: string;
  specialization?: string | null;
  matchedGoals: FitnessGoalCode[];
  rating: number;
  reviewCount: number;
  activeClients: number;
  maxClients: number;
  recommendedPackage: RecommendedPackage;
  scheduleMatchDetails: ScheduleMatchDetails;
  scores: ScoreBreakdown;
}

export interface RecommendTrainerRequest {
  goals: FitnessGoalCode[];
  maxBudgetPerSession: number;
  startDate?: string;
}

export interface RecommendTrainerResponse {
  statusCode: number;
  message: string;
  data: RecommendedTrainerItem[];
  totalMatches: number;
}
