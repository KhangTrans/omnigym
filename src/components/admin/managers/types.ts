export type AccountStatus = "ACTIVE" | "LOCKED" | "UNVERIFIED";

export type Gender = "MALE" | "FEMALE";

export interface Manager {
  mgr_id: string;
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
  ACTIVE: { label: "Active", tone: "success" },
  LOCKED: { label: "Locked", tone: "neutral" },
  UNVERIFIED: { label: "Unverified", tone: "warning" },
};
