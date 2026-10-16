export interface TopTrainerItem {
  rank: number;
  id: string;
  fullName: string;
  avatarUrl: string | null;
  specialization: string;
  trainerTier: "JUNIOR" | "SENIOR" | "MASTER" | string;
  performanceScore: number; // OPS 0 - 100
  completedTeachingHours: number;
  completedSessionsCount: number;
  ptRevenue: number;
  ptPackagesSold: number;
  ratingAvg: number;
  reviewCount: number;
  activeMembersCount: number;
}

export interface TopTrainersSummary {
  totalTrainers: number;
  totalPtRevenue: number;
  totalTeachingHours: number;
  totalCompletedSessions: number;
  averageRating: number;
  topPerformer: TopTrainerItem | null;
}

export interface TopTrainersTimeRangeInfo {
  preset: string;
  startDate: string;
  endDate: string;
}

export interface TopTrainersResponse {
  summary: TopTrainersSummary;
  rankings: TopTrainerItem[];
  timeRangeInfo: TopTrainersTimeRangeInfo;
}

export interface TopTrainersFilterState {
  timeRange:
    | "TODAY"
    | "LAST_7_DAYS"
    | "LAST_30_DAYS"
    | "THIS_MONTH"
    | "LAST_MONTH"
    | "THIS_YEAR"
    | "ALL_TIME"
    | "CUSTOM";
  startDate?: string;
  endDate?: string;
  tier?: "ALL" | "JUNIOR" | "SENIOR" | "MASTER" | string;
  sortBy?: "OPS" | "REVENUE" | "HOURS" | "RATING" | string;
  search?: string;
}
