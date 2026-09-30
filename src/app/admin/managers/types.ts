export type AccountStatus = "ACTIVE" | "LOCKED" | "UNVERIFIED";

export type Gender = "MALE" | "FEMALE";

export interface Manager {
  mgr_id: string; // UUID
  managerCode: string;
  fullName: string;
  email: string;
  phone?: string | null;
  gender?: Gender | null;
  dob?: string | null;
  hometown?: string | null;
  avatarUrl?: string | null;
  scope?: string;
  status: AccountStatus;
  createdAt: string;
}

export const MANAGER_STATUS_CONFIG: Record<
  string,
  { label: string; tone: "success" | "warning" | "neutral" }
> = {
  ACTIVE: { label: "Đang hoạt động", tone: "success" },
  LOCKED: { label: "Đã khóa", tone: "neutral" },
  UNVERIFIED: { label: "Chưa xác minh", tone: "warning" },
};
