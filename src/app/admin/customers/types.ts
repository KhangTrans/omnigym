export type AccountStatus = "ACTIVE" | "LOCKED";
export type Gender = "MALE" | "FEMALE";

export interface Customer {
  cus_id: string; // UUID [PK, FK -> Account.acc_id]
  customerCode: string; // VARCHAR(50) [UQ]
  fullName: string; // VARCHAR(100)
  email: string; // VARCHAR(100) [UQ]
  phone: string | null; // VARCHAR(20) [UQ]
  gender: Gender; // ENUM('MALE', 'FEMALE')
  dob?: string | null; // DATE
  address?: string | null; // VARCHAR(255)
  health_notes?: string | null; // TEXT
  avatarUrl?: string | null; // VARCHAR(500)
  status: AccountStatus; // ENUM('ACTIVE', 'LOCKED')
  lockReason?: string | null; // VARCHAR(255) lý do khóa tài khoản
  createdAt: string; // TIMESTAMP
  checkInCount?: number;
  currentPackage?: string | null;
}

export interface CustomerStats {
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

export const GENDER_CONFIG: Record<Gender, { label: string; color: string }> = {
  MALE: { label: "Nam", color: "text-blue-400" },
  FEMALE: { label: "Nữ", color: "text-pink-400" },
};
