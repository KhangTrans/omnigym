export type FacilityCategory =
  | 'CARDIO'
  | 'STRENGTH'
  | 'FREE_WEIGHTS'
  | 'FUNCTIONAL'
  | 'RECOVERY'
  | 'AMENITY'
  | 'OTHER';

export type FacilityStatus = 'AVAILABLE' | 'MAINT' | 'DECOMMISSIONED';

export interface Facility {
  id: string;
  name: string;
  category: FacilityCategory | string;
  serialNumber?: string | null;
  manufacturer?: string | null;
  purchaseDate?: string | null;
  warrantyExpiration?: string | null;
  maintenanceInterval?: number | null;
  lastMaintenanceDate?: string | null;
  nextMaintenanceDate?: string | null;
  maintenanceNotes?: string | null;
  location?: string | null;
  description?: string | null;
  imageUrl?: string | null;
  status: FacilityStatus;
  isDeleted?: boolean;
  createdAt?: string;
  updatedAt?: string;
  mgrId?: string | null;
  managers?: {
    fullName: string;
    managerCode: string;
  } | null;
}

export interface FacilityStats {
  total: number;
  available: number;
  maintenance: number;
  decommissioned: number;
}

export const CATEGORY_LABELS: Record<string, { label: string; color: string; badgeBg: string }> = {
  CARDIO: { label: 'Máy Cardio & Sức Bền', color: 'text-sky-400', badgeBg: 'bg-sky-500/10 border-sky-500/20' },
  STRENGTH: { label: 'Máy Khối / Cơ Lực', color: 'text-indigo-400', badgeBg: 'bg-indigo-500/10 border-indigo-500/20' },
  FREE_WEIGHTS: { label: 'Tạ Rời & Đòn Tạ', color: 'text-amber-400', badgeBg: 'bg-amber-500/10 border-amber-500/20' },
  FUNCTIONAL: { label: 'Functional & Crossfit', color: 'text-emerald-400', badgeBg: 'bg-emerald-500/10 border-emerald-500/20' },
  RECOVERY: { label: 'Hồi Phục & Spa', color: 'text-purple-400', badgeBg: 'bg-purple-500/10 border-purple-500/20' },
  AMENITY: { label: 'Tiện Ích & Đo Khám', color: 'text-rose-400', badgeBg: 'bg-rose-500/10 border-rose-500/20' },
  OTHER: { label: 'Khác', color: 'text-zinc-400', badgeBg: 'bg-zinc-500/10 border-zinc-500/20' },
};

export const STATUS_CONFIG: Record<
  FacilityStatus,
  { label: string; badge: string; dot: string; desc: string }
> = {
  AVAILABLE: {
    label: 'Sẵn Sàng Hoạt Động',
    badge: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
    dot: 'bg-emerald-400',
    desc: 'Thiết bị vận hành tốt, phục vụ hội viên bình thường',
  },
  MAINT: {
    label: 'Đang Bảo Trì / Sửa Chữa',
    badge: 'bg-amber-500/10 text-amber-400 border-amber-500/30',
    dot: 'bg-amber-400',
    desc: 'Tạm ẩn khỏi lịch tập, đang bảo dưỡng kỹ thuật',
  },
  DECOMMISSIONED: {
    label: 'Ngừng Hoạt Động / Thanh Lý',
    badge: 'bg-rose-500/10 text-rose-400 border-rose-500/30',
    dot: 'bg-rose-400',
    desc: 'Đã thanh lý hoặc loại biên chế, lưu trữ lịch sử',
  },
};
