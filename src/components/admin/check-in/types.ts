export interface CheckInCustomer {
  customerId: string;
  customerCode: string;
  fullName: string;
  avatarUrl?: string | null;
  phone?: string | null;
}

export interface CheckInPackageInfo {
  hasActivePackage: boolean;
  packageName: string;
  endDate: string;
  remainingDays: number;
  tier: string;
}

export interface CheckInVerifyResponse {
  success: boolean;
  message: string;
  checkInId?: string;
  checkInTime?: string;
  customer?: CheckInCustomer;
  packageInfo?: CheckInPackageInfo;
  nextAllowedCheckInTime?: string;
}

export interface CheckInInspectResponse {
  readyToConfirm: boolean;
  mode: "QR" | "MANUAL";
  challengeId: string | null;
  challengeStatus: "PENDING" | "APPROVED" | "REJECTED" | "EXPIRED" | "CONSUMED" | null;
  expiresAt: string | null;
  requiresAppConfirmation: boolean;
  requiresPhotoVerification: boolean;
  hasProfilePhoto: boolean;
  customer: CheckInCustomer;
  packageInfo: CheckInPackageInfo;
}

export interface TodayLogItem {
  chkId: string;
  checkInTime: string;
  method: string;
  status: string;
  customer: {
    id: string;
    fullName: string;
    customerCode: string;
    avatarUrl?: string | null;
    phone?: string | null;
    packageName: string;
  };
  staffName: string;
}

export interface TodayLogsResponse {
  stats: {
    totalToday: number;
    uniqueMembers: number;
  };
  logs: TodayLogItem[];
}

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
  method: "ALL" | "QR" | "MANUAL";
  status: "ALL" | "SUCCESS" | "EXPIRED";
}
