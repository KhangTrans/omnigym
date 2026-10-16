export interface LatestBodyMetric {
  id: string;
  heightCm: number;
  weightKg: number;
  bmi: number;
  bmiCategory: string;
  bmiCategoryKey: string;
  bmr: number;
  tdee: number;
  bodyFatPercentage: number | null;
  muscleMassKg: number | null;
  recordedDate: string | null;
  weightDiff: number | null;
  bmiDiff: number | null;
  prevWeightKg?: number | null;
  prevRecordedDate?: string | null;
}

export interface PersonalInfoState {
  fullName: string;
  phone: string;
  email: string;
  dob: string;
  gender: string;
  address: string;
  height: string;
  weight: string;
  fitnessGoal: string;
  staffCode?: string;
  specialization: string;
  certificates: string;
  bio: string;
}

export interface SessionItem {
  id: string;
  device: string;
  ip: string;
  location: string;
  isCurrent: boolean;
  lastActive: string;
  icon?: React.ReactNode;
}

export interface ActivePackageInfo {
  hasActivePackage: boolean;
  packageName: string | null;
  tier: string | null;
  startDate?: string | null;
  endDate: string | null;
  remainingDays: number | null;
  totalSessions?: number;
  remainingSessions?: number;
  totalCheckIns?: number;
}
