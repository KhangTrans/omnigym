export interface RefundRequestInfo {
  id: string;
  refundCode: string;
  status: "PENDING" | "APPROVED" | "REJECTED" | "PROCESSED";
  originalAmount?: number;
  adminFeeAmount?: number;
  refundAmount: number;
  reason: string;
  proofUrl?: string | null;
  bankName?: string;
  bankAccountNumber?: string;
  bankAccountHolder?: string;
  managerNote?: string | null;
  rejectionReason?: string | null;
  reviewedAt?: string | null;
  bankRef?: string | null;
  processedAt?: string | null;
  createdAt: string;
  isResubmittable?: boolean;
}

export interface TrainerInfo {
  id: string;
  fullName: string;
  specialization: string | null;
  ratingAvg?: number;
  experienceYears?: number;
  avatarUrl: string | null;
  phone: string | null;
}

export interface LatestInvoiceInfo {
  id: string;
  invoiceCode: string;
  orderCode: number | null;
  amount: number;
  paymentMethod: string;
  paymentStatus: "PAID" | "PENDING" | "REFUNDED" | "CANCELLED";
  paymentTime: string;
  transactionRef: string | null;
  refundReason?: string | null;
  checkoutUrl?: string | null;
}

export interface PurchasedPackageItem {
  id: string; // cpkg_id
  packageId: string;
  packageName: string;
  packageType: "MEMBERSHIP" | "PT";
  actualPrice: number;
  listedPrice: number;
  startDate: string;
  endDate: string;
  durationDays: number;
  totalSessions: number;
  remainingSessions: number;
  usedSessions: number;
  sessionProgressPercent: number;
  status: "ACTIVE" | "EXPIRED" | "PENDING" | "CANCELLED";
  isExpired: boolean;
  daysRemaining: number;
  isExpiringSoon: boolean;
  description: string | null;
  benefits?: string[] | null;
  facilityPrivileges?: string[] | null;
  trainer: TrainerInfo | null;
  latestInvoice: LatestInvoiceInfo | null;
  workoutSessionsCount: number;
  refundRequest?: RefundRequestInfo | null;
}

export interface PurchasedPackageSummary {
  totalPurchased: number;
  activeCount: number;
  hasActiveMembership: boolean;
  hasActivePtPackage: boolean;
  totalRemainingPtSessions: number;
  totalSpent: number;
}

export interface PaymentTransactionItem {
  id: string;
  invoiceCode: string;
  orderCode: number | null;
  amount: number;
  paymentMethod: "PAYOS" | "VNPAY" | "CASH";
  status: "PAID" | "PENDING" | "REFUNDED";
  paymentTime: string;
  transactionRef: string | null;
  refundReason: string | null;
  package: {
    id: string;
    packageId: string;
    name: string;
    type: "MEMBERSHIP" | "PT";
    startDate: string;
    endDate: string;
    totalSessions: number;
    remainingSessions: number;
    status: string;
  };
  trainer: {
    id: string;
    fullName: string;
    specialization: string | null;
  } | null;
}

export interface TransactionSummary {
  totalCount: number;
  totalPaidAmount: number;
  totalPendingAmount: number;
  totalRefundedAmount: number;
}

