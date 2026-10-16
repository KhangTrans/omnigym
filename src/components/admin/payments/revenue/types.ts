export interface TotalRevenueTimeRangeInfo {
  timeRange: string;
  startDate: string;
  endDate: string;
  groupBy: string;
  previousStartDate: string;
  previousEndDate: string;
}

export interface TotalRevenueSummary {
  grossRevenue: number;
  netRevenue: number;
  totalRefunded: number;
  membershipRevenue: number;
  membershipTransactions: number;
  membershipPercentage: number;
  ptRevenue: number;
  ptTransactions: number;
  ptPercentage: number;
  totalPaidTransactions: number;
  periodGrowthRate: number | null;
  membershipGrowthRate: number | null;
  ptGrowthRate: number | null;
  averageOrderValue: number;
}

export interface TotalRevenueTrendPoint {
  period: string;
  label: string;
  membershipRevenue: number;
  ptRevenue: number;
  grossRevenue: number;
  refunded: number;
  netRevenue: number;
  transactionCount: number;
}

export interface TotalRevenueSource {
  type: string;
  typeName: string;
  revenue: number;
  percentage: number;
  transactionCount: number;
}

export interface TotalRevenueTopPackage {
  packageId: string;
  packageName: string;
  packageType: string;
  unitsSold: number;
  totalRevenue: number;
  percentage: number;
}

export interface TotalRevenueData {
  timeRangeInfo: TotalRevenueTimeRangeInfo;
  summary: TotalRevenueSummary;
  trend: TotalRevenueTrendPoint[];
  revenueBySource: TotalRevenueSource[];
  topRevenuePackages: TotalRevenueTopPackage[];
}

export type TimeRangePresetType =
  | 'TODAY'
  | 'LAST_7_DAYS'
  | 'LAST_30_DAYS'
  | 'THIS_MONTH'
  | 'LAST_MONTH'
  | 'THIS_QUARTER'
  | 'THIS_YEAR'
  | 'CUSTOM';

export interface TotalRevenueFilterState {
  timeRange: TimeRangePresetType;
  startDate: string;
  endDate: string;
  groupBy?: 'DAY' | 'WEEK' | 'MONTH';
}
