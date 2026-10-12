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
  "Tất cả",
  "Ngực",
  "Lưng",
  "Bụng",
  "Chân",
  "Vai",
  "Tay trước",
  "Tay sau",
] as const;

export const EQUIPMENTS = [
  "Tất cả",
  "Tạ đơn",
  "Tạ đòn",
  "Máy khối",
  "Dây cáp",
  "Trọng lượng cơ thể",
] as const;

export const LEVEL_OPTIONS = [
  "Tất cả",
  "Mới bắt đầu",
  "Trung bình",
  "Nâng cao",
] as const;
