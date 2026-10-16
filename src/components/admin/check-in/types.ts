export interface CheckInSummaryKpi {
  totalCheckIns: number;
  uniqueMembers: number;
  peakHour: string;
  peakHourCheckIns: number;
  peakHourPercentage: number;
  successRate: number;
  averageDailyCheckIns: number;
  averageDurationMinutes: number | null;
  periodGrowthRate: number | null;
}

export interface CheckInHourlyDensityItem {
  hour: number;
  label: string;
  displayRange: string;
  checkIns: number;
  percentage: number;
  isPeak: boolean;
  intensity: "LOW" | "NORMAL" | "HIGH" | "PEAK";
}

export interface CheckInDailyTrendItem {
  date: string;
  label: string;
  dayOfWeek: string;
  checkIns: number;
  uniqueMembers: number;
  successCount: number;
  expiredCount: number;
  peakHour: string;
}

export interface CheckInDayOfWeekItem {
  dayIndex: number;
  dayName: string;
  totalCheckIns: number;
  averageCheckIns: number;
  percentage: number;
  isBusiest: boolean;
}

export interface CheckInMethodBreakdownItem {
  method: string;
  methodName: string;
  count: number;
  percentage: number;
}

export interface CheckInStatusBreakdownItem {
  status: string;
  statusName: string;
  count: number;
  percentage: number;
}

export interface CheckInTimeRangeInfo {
  timeRange: string;
  startDate: string;
  endDate: string;
  daysCount: number;
}

export interface CheckInStatisticsData {
  summary: CheckInSummaryKpi;
  hourlyDensity: CheckInHourlyDensityItem[];
  dailyTrend: CheckInDailyTrendItem[];
  dayOfWeekBreakdown: CheckInDayOfWeekItem[];
  methodBreakdown: CheckInMethodBreakdownItem[];
  statusBreakdown: CheckInStatusBreakdownItem[];
  timeRangeInfo: CheckInTimeRangeInfo;
}

export interface CheckInStatisticsResponse {
  statusCode: number;
  message: string;
  data: CheckInStatisticsData;
}

export interface CheckInFilterState {
  timeRange:
    | "TODAY"
    | "LAST_7_DAYS"
    | "LAST_30_DAYS"
    | "THIS_MONTH"
    | "LAST_MONTH"
    | "CUSTOM";
  startDate: string;
  endDate: string;
  specificDate?: string;
  method: "ALL" | "QR" | "FACE" | "MANUAL";
  status: "ALL" | "SUCCESS" | "EXPIRED";
}
