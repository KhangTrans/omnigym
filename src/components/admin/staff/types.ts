// Account (ISA) -> Staff (account_status_enum: ACTIVE, LOCKED)
export type AccountStatus = "ACTIVE" | "LOCKED";
export type Gender = "MALE" | "FEMALE";
export type CheckInMethod = "QR" | "FACE" | "MANUAL";
export type CheckInStatus = "SUCCESS" | "FAILED" | "ALREADY_CHECKED_IN";

export interface Staff {
  staff_id: string;
  fullName: string;
  staffCode: string;
  gender?: Gender | null;
  dob?: string | null;
  hometown?: string | null;

  email: string;
  phone: string;
  avatarUrl?: string | null;
  status: AccountStatus;
  createdAt: string;

  checkInCount?: number;
}

export interface StaffCheckInLog {
  chk_id: string;
  cus_id: string;
  customerName: string;
  customerCode: string;
  staff_id: string | null;
  checkInTime: string;
  checkOutTime?: string | null;
  method: CheckInMethod;
  status: CheckInStatus;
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
    label: "Active",
    badge: "bg-emerald-500/10 text-emerald-400 border-emerald-500/30",
    dot: "bg-emerald-400",
    textColor: "text-emerald-400",
  },
  LOCKED: {
    label: "Locked",
    badge: "bg-rose-500/10 text-rose-400 border-rose-500/30",
    dot: "bg-rose-400",
    textColor: "text-rose-400",
  },
};

export const CHECKIN_METHOD_CONFIG: Record<
  CheckInMethod,
  { label: string; badge: string }
> = {
  QR: { label: "QR Code Scan", badge: "bg-sky-500/10 text-sky-400 border-sky-500/20" },
  FACE: { label: "Face Recognition", badge: "bg-purple-500/10 text-purple-400 border-purple-500/20" },
  MANUAL: { label: "Manual", badge: "bg-zinc-500/10 text-zinc-400 border-zinc-500/20" },
};
