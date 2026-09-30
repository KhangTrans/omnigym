// Khớp với sơ đồ Database: Account (ISA) -> Staff (account_status_enum: ACTIVE, LOCKED)
export type AccountStatus = "ACTIVE" | "LOCKED";
export type Gender = "MALE" | "FEMALE";
export type CheckInMethod = "QR" | "FACE" | "MANUAL";
export type CheckInStatus = "SUCCESS" | "FAILED" | "ALREADY_CHECKED_IN";

export interface Staff {
  // Bảng Staff
  staff_id: string; // UUID [PK, FK -> Account.acc_id]
  fullName: string; // VARCHAR(100)
  staffCode: string; // VARCHAR(50) [UQ]
  gender?: Gender | null;
  dob?: string | null;
  hometown?: string | null;

  // Thuộc tính kế thừa từ Account
  email: string; // VARCHAR(100) [UQ]
  phone: string; // VARCHAR(20) [UQ]
  avatarUrl?: string | null; // VARCHAR(500)
  status: AccountStatus; // ENUM('ACTIVE', 'LOCKED')
  createdAt: string; // TIMESTAMP

  // Thông tin tổng hợp từ CheckInLog
  checkInCount?: number;
}

export interface StaffCheckInLog {
  chk_id: string; // UUID [PK]
  cus_id: string; // UUID [FK]
  customerName: string;
  customerCode: string;
  staff_id: string | null; // UUID [FK, Nullable]
  checkInTime: string; // TIMESTAMP
  checkOutTime?: string | null; // TIMESTAMP
  method: CheckInMethod; // ENUM('QR', 'FACE', 'MANUAL')
  status: CheckInStatus; // ENUM('SUCCESS', 'FAILED', 'ALREADY_CHECKED_IN')
}

export interface StaffStats {
  total: number;
  active: number;
  locked: number;
}

export const ACCOUNT_STATUS_CONFIG: Record<
  AccountStatus,
  { label: string; badge: string; dot: string; textColor: string }
> = {
  ACTIVE: {
    label: "Đang hoạt động",
    badge: "bg-emerald-500/10 text-emerald-400 border-emerald-500/30",
    dot: "bg-emerald-400",
    textColor: "text-emerald-400",
  },
  LOCKED: {
    label: "Đã khóa",
    badge: "bg-rose-500/10 text-rose-400 border-rose-500/30",
    dot: "bg-rose-400",
    textColor: "text-rose-400",
  },
};

export const CHECKIN_METHOD_CONFIG: Record<
  CheckInMethod,
  { label: string; badge: string }
> = {
  QR: { label: "Quét mã QR", badge: "bg-sky-500/10 text-sky-400 border-sky-500/20" },
  FACE: { label: "Khuôn mặt", badge: "bg-purple-500/10 text-purple-400 border-purple-500/20" },
  MANUAL: { label: "Thủ công", badge: "bg-zinc-500/10 text-zinc-400 border-zinc-500/20" },
};
