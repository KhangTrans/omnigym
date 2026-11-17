export type RefundStatus = "PENDING" | "APPROVED" | "REJECTED" | "PROCESSED";

export interface RefundListItem {
  id: string;
  refundCode: string;
  cpkgId: string;
  customerId: string;
  customerName: string;
  customerPhone: string | null;
  customerEmail: string | null;
  packageName: string;
  packageType: "MEMBERSHIP" | "PT";
  originalAmount: number;
  adminFeeAmount: number;
  refundAmount: number;
  reason: string;
  proofUrl: string | null;
  bankName: string;
  bankAccountNumber: string;
  bankAccountHolder: string;
  status: RefundStatus;
  managerNote: string | null;
  rejectionReason: string | null;
  reviewedAt: string | null;
  bankRef: string | null;
  processedAt: string | null;
  createdAt: string;
}

export interface RefundDetail extends RefundListItem {
  customerCode: string;
  purchaseDate: string | null;
  daysSincePurchase: number;
  usedSessions: number;
  totalSessions: number;
  workoutSessionsCount: number;
  isWithin30Days: boolean;
  isUnused: boolean;
  isAuditPassed: boolean;
  isResubmittable: boolean;
  paymentRecordReady: boolean;
}

export interface RefundStats {
  total: number;
  pending: number;
  approved: number;
  processed: number;
  rejected: number;
  totalRefundAmount: number;
}

export interface RefundFilters {
  search: string;
  status: RefundStatus | "ALL";
}
