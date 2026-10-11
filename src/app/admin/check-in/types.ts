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
