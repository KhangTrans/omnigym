export interface AdditionalPackageItem {
  customerPackageId: string;
  packageId: string;
  packageName: string;
  totalSessions: number;
  remainingSessions: number;
  endDate: string;
  status: string;
}

export interface MyTrainerCustomer {
  id: string;
  customerPackageId: string;
  customerId: string;
  fullName: string;
  customerCode: string;
  avatarUrl: string | null;
  packageId: string;
  packageName: string;
  totalSessions: number;
  remainingSessions: number;
  completedSessions: number;
  progressPercentage: number;
  startDate: string;
  endDate: string;
  status: "ACTIVE" | "EXPIRED" | "CANCELLED" | "PENDING" | string;
  lastSessionDate: string | null;
  latestWeight: number | null;
  phone?: string;
  hasCompletedAssessment?: boolean;
  additionalPackages?: AdditionalPackageItem[];
}
