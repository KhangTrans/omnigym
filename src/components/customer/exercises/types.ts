export interface ExerciseItem {
  id: string;
  name: string;
  muscle_group: string;
  equipment: string | null;
  level?: string | null;
  videoUrl: string | null;
  instruction: string | null;
  isCustom: boolean;
  acc_id: string | null;
  accounts?: {
    id: string;
    email: string;
    managers?: {
      fullName: string;
      managerCode?: string;
    } | null;
    trainers?: {
      fullName: string;
    } | null;
  } | null;
}

export interface ExerciseListResponse {
  data: ExerciseItem[];
  total: number;
  standardCount?: number;
  withVideoCount?: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ExerciseFilters {
  search: string;
  muscle_group: string;
  equipment: string;
  level: string;
  hasVideoOnly: boolean;
}

export const MUSCLE_GROUPS = [
  { value: "Tất cả", label: "All" },
  { value: "Ngực", label: "Chest" },
  { value: "Lưng", label: "Back" },
  { value: "Bụng", label: "Abs" },
  { value: "Chân", label: "Legs" },
  { value: "Vai", label: "Shoulders" },
  { value: "Tay trước", label: "Biceps" },
  { value: "Tay sau", label: "Triceps" },
] as const;

export const EQUIPMENTS = [
  { value: "Tất cả", label: "All Equipment" },
  { value: "Tạ đơn", label: "Dumbbell" },
  { value: "Tạ đòn", label: "Barbell" },
  { value: "Máy khối", label: "Machine" },
  { value: "Dây cáp", label: "Cable" },
  { value: "Trọng lượng cơ thể", label: "Bodyweight" },
] as const;

export const LEVEL_OPTIONS = [
  { value: "Tất cả", label: "All Levels" },
  { value: "Mới bắt đầu", label: "Beginner" },
  { value: "Trung bình", label: "Intermediate" },
  { value: "Nâng cao", label: "Advanced" },
] as const;

export function formatExerciseLevel(level?: string | null): string {
  if (!level) return "Beginner";
  if (level === "Nâng cao" || level.toLowerCase() === "advanced") return "Advanced";
  if (level === "Trung bình" || level.toLowerCase() === "intermediate") return "Intermediate";
  return "Beginner";
}

export function formatMuscleGroup(muscle?: string | null): string {
  if (!muscle) return "Full Body";
  const map: Record<string, string> = {
    "Ngực": "Chest",
    "Lưng": "Back",
    "Bụng": "Abs",
    "Chân": "Legs",
    "Vai": "Shoulders",
    "Tay trước": "Biceps",
    "Tay sau": "Triceps",
  };
  return map[muscle] || muscle;
}

export function formatEquipment(eq?: string | null): string {
  if (!eq || eq === "Không yêu cầu") return "None / Bodyweight";
  const map: Record<string, string> = {
    "Tạ đơn": "Dumbbell",
    "Tạ đòn": "Barbell",
    "Máy khối": "Machine",
    "Dây cáp": "Cable",
    "Trọng lượng cơ thể": "Bodyweight",
  };
  return map[eq] || eq;
}
