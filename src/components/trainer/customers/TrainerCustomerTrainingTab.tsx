"use client";

import { useState, useEffect, useCallback } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  MoreVertical,
  Clock,
  FolderPlus,
  Loader2,
  Edit,
  Trash2,
  AlertCircle,
  ShieldAlert,
} from "lucide-react";
import { EditScheduledSessionModal } from "./EditScheduledSessionModal";
import { Button } from "@/components/ui/button";
import { authFetch } from "@/app/AuthProvider";
import { toast } from "@/lib/toast";

const getApiUrl = (path: string) => {
  const base =
    process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000";
  const cleanBase = base.replace(/\/api\/?$/, "");
  return `${cleanBase}/api${path.startsWith("/") ? path : `/${path}`}`;
};

export type CalendarViewMode = "1week" | "2weeks" | "4weeks";

export interface ExerciseItem {
  id: string;
  name: string;
  muscleGroup: string;
  sets: number;
  reps: string;
  weightKg: number | null;
  restSeconds?: number | null;
}

export interface WorkoutSessionItem {
  id: string;
  planId: string | null;
  planName: string;
  date: string; // YYYY-MM-DD
  dayOfWeek: number;
  dayLabel: string;
  slotNumber?: number | null;
  startTime: string;
  endTime: string;
  status: string;
  sessionNotes: string | null;
  trainerName: string;
  exercisesCount: number;
  exercises: ExerciseItem[];
}

export interface CustomerAvailabilitySlot {
  id: string;
  dayOfWeek: number;
  dayLabel: string;
  startTime: string;
  endTime: string;
  note: string | null;
}

export interface CalendarData {
  customer: {
    id: string;
    fullName: string;
    customerCode: string;
    avatarUrl: string | null;
  };
  viewMode: CalendarViewMode;
  startDate: string;
  endDate: string;
  ptPackage: {
    cpkgId: string;
    allCpkgIds?: string[];
    packageName: string;
    trainerTier?: string;
    totalSessions: number;
    remainingSessions: number;
    startDate: string;
    endDate: string;
    isMerged?: boolean;
    mergedCount?: number;
  } | null;
  availablePackages?: Array<{
    cpkgId: string;
    allCpkgIds: string[];
    packageName: string;
    trainerTier: string;
    totalSessions: number;
    remainingSessions: number;
    startDate: string;
    endDate: string;
    isMerged: boolean;
    mergedCount: number;
    isSelected: boolean;
  }>;
  activePlan: {
    id: string;
    name: string;
    goal: string;
    durationWeeks: number;
    totalDaysPerWeek: number;
  } | null;
  sessions: WorkoutSessionItem[];
  availabilities: CustomerAvailabilitySlot[];
}

interface Props {
  customerId: string;
  refreshKey?: number;
  onCustomerLoaded?: (
    customer: {
      id: string;
      fullName: string;
      customerCode: string;
    },
    availabilities?: CustomerAvailabilitySlot[]
  ) => void;
  onOpenAddSession?: (dateStr: string, daySessions?: WorkoutSessionItem[], cpkgId?: string) => void;
  onOpenAssignPlan?: (cpkgId?: string, pkgInfo?: { packageName: string; remainingSessions: number }) => void;
  selectedCpkgId?: string;
  onSelectPackage?: (cpkgId: string) => void;
}

const DAY_HEADERS = [
  { key: 2, label: "MON", viLabel: "Thứ 2" },
  { key: 3, label: "TUE", viLabel: "Thứ 3" },
  { key: 4, label: "WED", viLabel: "Thứ 4" },
  { key: 5, label: "THU", viLabel: "Thứ 5" },
  { key: 6, label: "FRI", viLabel: "Thứ 6" },
  { key: 7, label: "SAT", viLabel: "Thứ 7" },
  { key: 8, label: "SUN", viLabel: "Chủ nhật" },
];

export function TrainerCustomerTrainingTab({
  customerId,
  refreshKey = 0,
  onCustomerLoaded,
  onOpenAddSession,
  onOpenAssignPlan,
  selectedCpkgId,
  onSelectPackage,
}: Props) {
  // Calendar states
  const [viewMode, setViewMode] = useState<CalendarViewMode>("2weeks");
  const [filterMode, setFilterMode] = useState<"assignment" | "history">(
    "assignment"
  );
  const [currentBaseDate, setCurrentBaseDate] = useState<Date>(() => {
    const d = new Date();
    const day = d.getDay();
    const diff = d.getDate() - day + (day === 0 ? -6 : 1);
    const monday = new Date(d.setDate(diff));
    monday.setHours(0, 0, 0, 0);
    return monday;
  });

  const [loading, setLoading] = useState<boolean>(true);
  const [calendarData, setCalendarData] = useState<CalendarData | null>(null);
  const [hoveredDate, setHoveredDate] = useState<string | null>(null);
  const [selectedSessionForDetails, setSelectedSessionForDetails] =
    useState<WorkoutSessionItem | null>(null);
  const [sessionToEdit, setSessionToEdit] =
    useState<WorkoutSessionItem | null>(null);
  const [sessionToDelete, setSessionToDelete] =
    useState<WorkoutSessionItem | null>(null);
  const [deletingSession, setDeletingSession] = useState<boolean>(false);


  const handleDeleteSession = async () => {
    if (!sessionToDelete) return;
    try {
      setDeletingSession(true);
      const res = await authFetch(
        getApiUrl(`/workout-plans/sessions/${sessionToDelete.id}`),
        {
          method: "DELETE",
        }
      );
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json?.message || "Không thể hủy ca tập này.");
      }
      toast.success(json?.message || "Đã xóa ca tập khỏi lịch thành công!");
      setSessionToDelete(null);
      fetchCalendarData();
    } catch (err: any) {
      toast.error(err.message || "Lỗi khi hủy ca tập.");
    } finally {
      setDeletingSession(false);
    }
  };

  const getSessionStartTime = (dateStr: string, timeStr: string) => {
    try {
      const [y, m, d] = dateStr.split("-").map(Number);
      const [sh, sm] = (timeStr || "00:00").split(":").map(Number);
      return new Date(y, m - 1, d, sh, sm, 0, 0);
    } catch {
      return new Date();
    }
  };

  const sessionStartForDelete = sessionToDelete
    ? getSessionStartTime(sessionToDelete.date, sessionToDelete.startTime)
    : null;
  const hoursRemainingForDelete = sessionStartForDelete
    ? (sessionStartForDelete.getTime() - Date.now()) / (1000 * 60 * 60)
    : 0;
  const isCancellable = hoursRemainingForDelete >= 12;

  // Helper format YYYY-MM-DD
  const formatYMD = (d: Date): string => {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  };

  // Helper tính ngày Thứ 2 đầu tuần của baseDate
  const getMonday = (date: Date): Date => {
    const d = new Date(date);
    const day = d.getDay();
    const diff = d.getDate() - day + (day === 0 ? -6 : 1);
    const m = new Date(d.setDate(diff));
    m.setHours(0, 0, 0, 0);
    return m;
  };

  // Tính số ngày hiển thị theo viewMode
  const totalDays =
    viewMode === "1week" ? 7 : viewMode === "4weeks" ? 28 : 14;

  const startDate = getMonday(currentBaseDate);
  const endDate = new Date(startDate);
  endDate.setDate(startDate.getDate() + totalDays - 1);

  // Tải dữ liệu lịch từ API UC-48.9
  const fetchCalendarData = useCallback(async () => {
    if (!customerId) return;
    try {
      setLoading(true);
      const startStr = formatYMD(startDate);
      const endStr = formatYMD(endDate);
      const cpkgParam = selectedCpkgId ? `&cpkgId=${selectedCpkgId}` : "";
      const url = getApiUrl(
        `/workout-plans/customers/${customerId}/training-calendar?startDate=${startStr}&endDate=${endStr}&viewMode=${viewMode}${cpkgParam}`
      );

      const res = await authFetch(url);
      if (!res.ok) {
        throw new Error("Không thể tải dữ liệu lịch tập học viên.");
      }
      const json = await res.json();
      if (json?.data) {
        setCalendarData(json.data);
        if (json.data.customer && onCustomerLoaded) {
          onCustomerLoaded(json.data.customer, json.data.availabilities || []);
        }
      }
    } catch (err: any) {
      console.error("Lỗi khi tải lịch học viên:", err);
      toast.error(err.message || "Lỗi khi tải dữ liệu lịch tập.");
    } finally {
      setLoading(false);
    }
  }, [customerId, startDate.getTime(), viewMode, refreshKey, selectedCpkgId]);

  useEffect(() => {
    fetchCalendarData();
  }, [fetchCalendarData]);

  // Điều hướng thời gian
  const handleToday = () => {
    const now = new Date();
    setCurrentBaseDate(getMonday(now));
  };

  const handlePrev = () => {
    const nextDate = new Date(startDate);
    nextDate.setDate(startDate.getDate() - totalDays);
    setCurrentBaseDate(nextDate);
  };

  const handleNext = () => {
    const nextDate = new Date(startDate);
    nextDate.setDate(startDate.getDate() + totalDays);
    setCurrentBaseDate(nextDate);
  };

  // Tạo mảng danh sách ngày hiển thị trên Bàn cờ lịch
  const calendarDays: Array<{
    date: Date;
    dateStr: string;
    dayNumber: number;
    dayOfWeek: number; // 2..8
    isToday: boolean;
    isPast: boolean;
  }> = [];

  const todayStr = formatYMD(new Date());

  for (let i = 0; i < totalDays; i++) {
    const d = new Date(startDate);
    d.setDate(startDate.getDate() + i);
    const dateStr = formatYMD(d);
    const jsDay = d.getDay();
    const omniDay = jsDay === 0 ? 8 : jsDay + 1;

    const isPast = dateStr < todayStr;

    calendarDays.push({
      date: d,
      dateStr,
      dayNumber: d.getDate(),
      dayOfWeek: omniDay,
      isToday: dateStr === todayStr,
      isPast,
    });
  }

  // Định dạng chuỗi hiển thị khoảng ngày (ví dụ: "12 Thg 10 - 25 Thg 10, 2026")
  const formatHeaderRange = (): string => {
    const startM = startDate.getMonth() + 1;
    const endM = endDate.getMonth() + 1;
    const y = endDate.getFullYear();
    return `${startDate.getDate()} Thg ${startM} - ${endDate.getDate()} Thg ${endM}, ${y}`;
  };

  // Chia danh sách ngày thành từng hàng tuần (mỗi hàng 7 ngày)
  const weeks: (typeof calendarDays)[] = [];
  for (let i = 0; i < calendarDays.length; i += 7) {
    weeks.push(calendarDays.slice(i, i + 7));
  }

  return (
    <div className="space-y-4">
      {/* 1. THANH CÔNG CỤ TRÊN CÙNG (TOOLBAR CHUẨN ẢNH 7) */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-zinc-950/80 border border-zinc-800/80 p-3 sm:p-4 rounded-2xl shadow-sm">
        {/* Bên trái: Nút Hôm nay, Điều hướng tuần & Filter Mode */}
        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleToday}
            className="h-8 px-3 text-xs font-semibold bg-zinc-900 border-zinc-700/80 hover:bg-zinc-800 text-zinc-100 rounded-lg"
          >
            Hôm nay
          </Button>

          <div className="flex items-center gap-1 bg-zinc-900/90 border border-zinc-800 rounded-lg p-0.5">
            <button
              type="button"
              onClick={handlePrev}
              className="p-1.5 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-md transition-colors"
              title="Tuần trước"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="px-2 text-xs font-semibold text-zinc-200 select-none">
              {formatHeaderRange()}
            </span>
            <button
              type="button"
              onClick={handleNext}
              className="p-1.5 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-md transition-colors"
              title="Tuần kế tiếp"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Toggle Assignment vs History */}
          <div className="flex items-center bg-zinc-900/90 border border-zinc-800 rounded-lg p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setFilterMode("assignment")}
              className={`px-3 py-1 font-semibold rounded-md transition-all ${
                filterMode === "assignment"
                  ? "bg-blue-600 text-white shadow-sm"
                  : "text-zinc-400 hover:text-zinc-200"
              }`}
            >
              Lịch tập
            </button>
            <button
              type="button"
              onClick={() => setFilterMode("history")}
              className={`px-3 py-1 font-semibold rounded-md transition-all ${
                filterMode === "history"
                  ? "bg-blue-600 text-white shadow-sm"
                  : "text-zinc-400 hover:text-zinc-200"
              }`}
            >
              Lịch sử
            </button>
          </div>
        </div>

        {/* Bên phải: Nút Gán giáo án & Bộ chuyển View 1/2/4 tuần */}
        <div className="flex flex-wrap items-center gap-2.5">
          {onOpenAssignPlan && (
            <Button
              type="button"
              onClick={() => onOpenAssignPlan(calendarData?.ptPackage?.cpkgId, calendarData?.ptPackage ? { packageName: calendarData.ptPackage.packageName, remainingSessions: calendarData.ptPackage.remainingSessions } : undefined)}
              className="h-8 px-4 text-xs font-bold bg-blue-600 hover:bg-blue-500 text-white rounded-lg flex items-center gap-1.5 shadow-sm shadow-blue-500/20 border transition-colors"
            >
              <FolderPlus className="w-3.5 h-3.5 text-white" />
              <span>Gán giáo án AI</span>
            </Button>
          )}

          {/* Selector: 1 Week | 2 Week | 4 Week */}
          <div className="flex items-center bg-zinc-900/90 border border-zinc-800 rounded-lg p-0.5 text-xs font-medium text-zinc-400">
            <button
              type="button"
              onClick={() => setViewMode("1week")}
              className={`px-2.5 py-1 rounded-md transition-colors ${
                viewMode === "1week"
                  ? "bg-zinc-800 text-white font-semibold"
                  : "hover:text-zinc-200"
              }`}
            >
              1 Tuần
            </button>
            <button
              type="button"
              onClick={() => setViewMode("2weeks")}
              className={`px-2.5 py-1 rounded-md transition-colors ${
                viewMode === "2weeks"
                  ? "bg-zinc-800 text-white font-semibold"
                  : "hover:text-zinc-200"
              }`}
            >
              2 Tuần
            </button>
            <button
              type="button"
              onClick={() => setViewMode("4weeks")}
              className={`px-2.5 py-1 rounded-md transition-colors ${
                viewMode === "4weeks"
                  ? "bg-zinc-800 text-white font-semibold"
                  : "hover:text-zinc-200"
              }`}
            >
              4 Tuần
            </button>
          </div>
        </div>
      </div>

      {/* 2. THÔNG TIN TIẾN ĐỘ GÓI PT & MẬT ĐỘ CA TẬP */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {/* Card 1: Gói PT - Hỗ trợ cộng dồn gói cùng loại hoặc chuyển Tab nếu có nhiều gói khác loại */}
        <div className="bg-zinc-900/60 border border-zinc-800/80 rounded-xl p-3 flex flex-col justify-between gap-2.5">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider flex items-center gap-1.5">
                Gói huấn luyện PT 1:1
                {calendarData?.ptPackage?.isMerged && (
                  <span className="text-[9px] font-bold px-1.5 py-0.5 bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 rounded">
                    Tích lũy {calendarData.ptPackage.mergedCount} hợp đồng
                  </span>
                )}
              </span>
              <p className="text-xs font-bold text-white mt-0.5">
                {calendarData?.ptPackage?.packageName || "Chưa có hợp đồng PT"}
                {calendarData?.ptPackage?.trainerTier && (
                  <span className="text-[10px] text-zinc-400 font-normal ml-1.5">
                    ({calendarData.ptPackage.trainerTier})
                  </span>
                )}
              </p>
            </div>
            {calendarData?.ptPackage ? (
              <div className="text-right">
                <span className="text-[10px] text-zinc-400 block">Số buổi còn lại</span>
                <span className="text-sm font-extrabold text-emerald-400">
                  {calendarData.ptPackage.remainingSessions}/
                  {calendarData.ptPackage.totalSessions} buổi
                </span>
              </div>
            ) : (
              <span className="text-xs text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded">
                Hết hạn / Chưa mua
              </span>
            )}
          </div>

          {/* Bộ chọn Tab gói PT nếu học viên có từ 2 loại gói khác nhau trở lên */}
          {calendarData?.availablePackages && calendarData.availablePackages.length > 1 && (
            <div className="pt-2 border-t border-zinc-800/80 flex items-center gap-1.5 overflow-x-auto">
              <span className="text-[10px] text-zinc-400 shrink-0">Chọn gói áp dụng:</span>
              {calendarData.availablePackages.map((pkg) => {
                const isSelected = pkg.isSelected || pkg.cpkgId === (selectedCpkgId || calendarData?.ptPackage?.cpkgId);
                return (
                  <button
                    key={pkg.cpkgId}
                    type="button"
                    onClick={() => {
                      if (onSelectPackage) onSelectPackage(pkg.cpkgId);
                    }}
                    className={`text-[11px] px-2.5 py-1 rounded-lg border font-medium transition-all whitespace-nowrap ${
                      isSelected
                        ? "bg-blue-600/20 border-blue-500 text-blue-300 font-bold"
                        : "bg-zinc-800/70 border-zinc-700/60 text-zinc-400 hover:text-zinc-200"
                    }`}
                  >
                    {pkg.packageName} ({pkg.remainingSessions}/{pkg.totalSessions} buổi)
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Card 2: Thống kê số ca tập trong khung nhìn */}
        <div className="bg-zinc-900/60 border border-zinc-800/80 rounded-xl p-3 flex items-center justify-between">
          <div>
            <span className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider block">
              Ca tập trong khoảng xem
            </span>
            <p className="text-xs font-bold text-white mt-0.5">
              {calendarData?.sessions?.length || 0} buổi tập
              {calendarData?.sessions && calendarData.sessions.length > 0 && (
                <span className="text-zinc-400 font-normal ml-2">
                  ({calendarData.sessions.filter((s) => s.status === "COMPLETED").length} đã tập ·{" "}
                  {calendarData.sessions.filter((s) => s.status === "SCHEDULED" || s.status === "RESCHEDULED").length} sắp tới)
                </span>
              )}
            </p>
          </div>
          <span className="text-[11px] text-zinc-400 bg-zinc-800 border border-zinc-700/60 px-2.5 py-1 rounded-lg">
            {viewMode === "1week" ? "7 ngày" : viewMode === "4weeks" ? "28 ngày" : "14 ngày"}
          </span>
        </div>
      </div>

      {/* 3. BÀN CỜ LỊCH CALENDAR GRID (ĐÚNG 100% THEO ẢNH 7) */}
      <div className="bg-zinc-950 border border-zinc-800/90 rounded-2xl overflow-hidden shadow-xl">
        {/* HEADER 7 CỘT THỨ TRONG TUẦN */}
        <div className="grid grid-cols-7 border-b border-zinc-800 bg-zinc-900/90 text-center text-xs font-bold uppercase tracking-wider text-zinc-400 py-2.5">
          {DAY_HEADERS.map((h) => (
            <div key={h.key} className="flex flex-col items-center justify-center">
              <span className="text-[11px]">{h.label}</span>
              <span className="text-[10px] text-zinc-400 font-normal">
                {h.viLabel}
              </span>
            </div>
          ))}
        </div>

        {/* CÁC HÀNG TUẦN (EACH ROW REPRESENTS 1 WEEK OF 7 DAYS) */}
        {loading ? (
          <div className="py-24 flex flex-col items-center justify-center gap-3 text-zinc-400">
            <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
            <span className="text-xs">Đang tải bàn cờ lịch tập...</span>
          </div>
        ) : (
          <div className="divide-y divide-zinc-800/80">
            {weeks.map((week, wIdx) => (
              <div key={wIdx} className="grid grid-cols-7 divide-x divide-zinc-800/80 min-h-[170px]">
                {week.map((cell) => {
                  // Lọc các ca tập rơi vào ngày này
                  const daySessions = (calendarData?.sessions || []).filter(
                    (s) => s.date === cell.dateStr
                  );

                  // Lọc các khung giờ rảnh của học viên trong thứ này
                  const freeSlots = (calendarData?.availabilities || []).filter(
                    (a) => a.dayOfWeek === cell.dayOfWeek
                  );

                  const isHovered = hoveredDate === cell.dateStr;

                  return (
                    <div
                      key={cell.dateStr}
                      onMouseEnter={() => setHoveredDate(cell.dateStr)}
                      onMouseLeave={() => setHoveredDate(null)}
                      className={`relative p-2.5 flex flex-col justify-between transition-colors group ${
                        cell.isToday
                          ? "bg-zinc-900/40"
                          : "hover:bg-zinc-900/20"
                      }`}
                    >
                      {/* Top Bar của ô ngày: Số ngày + Giờ rảnh gợi ý + Nút Thêm (+) */}
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <span
                            className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-xs font-bold ${
                              cell.isToday
                                ? "bg-blue-600 text-white shadow-md shadow-blue-500/20"
                                : "text-zinc-400 group-hover:text-zinc-200"
                            }`}
                          >
                            {cell.dayNumber}
                          </span>

                          {/* Nút Thêm (+) hiển thị khi hover hoặc bấm để gán buổi tập lẻ (chỉ cho ngày hôm nay trở đi) */}
                          {onOpenAddSession && !cell.isPast && (
                            <button
                              type="button"
                              onClick={() => onOpenAddSession(cell.dateStr, daySessions)}
                              className={`w-5 h-5 rounded-full flex items-center justify-center bg-zinc-800/90 hover:bg-blue-600 text-zinc-300 hover:text-white transition-all shadow-sm ${
                                isHovered ? "opacity-100 scale-100" : "opacity-0 scale-90"
                              }`}
                              title={`Thêm buổi tập cho ngày ${cell.dateStr}`}
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          )}
                        </div>

                        {/* Gợi ý khung giờ rảnh của học viên (nếu có) */}
                        {freeSlots.length > 0 && (
                          <div className="mb-2">
                            <span className="inline-flex items-center gap-1 text-[9px] font-semibold text-emerald-400/90 bg-emerald-500/10 border border-emerald-500/20 px-1.5 py-0.5 rounded leading-none truncate max-w-full">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0"></span>
                              <span>Rảnh: {freeSlots[0]?.startTime.substring(0, 5)}</span>
                              {freeSlots.length > 1 && ` (+${freeSlots.length - 1})`}
                            </span>
                          </div>
                        )}

                        {/* DANH SÁCH CÁC THẺ BUỔI TẬP (SESSION CARDS NHƯ ẢNH 7) */}
                        <div className="space-y-1.5">
                          {daySessions.map((sess) => (
                            <div
                              key={sess.id}
                              onClick={() => setSelectedSessionForDetails(sess)}
                              className="rounded-xl border border-zinc-700/80 bg-zinc-900/90 p-2.5 text-left shadow-sm hover:border-blue-500/60 hover:bg-zinc-850 transition-all cursor-pointer group/card relative"
                            >
                              {/* Header Card: Tên buổi tập in hoa + Icon menu */}
                              <div className="flex items-start justify-between gap-1 mb-1">
                                <h4
                                  className="text-[11px] font-black uppercase text-blue-400 group-hover/card:text-blue-300 leading-snug line-clamp-1"
                                  title={sess.planName}
                                >
                                  {sess.planName}
                                </h4>
                                <MoreVertical className="w-3 h-3 text-zinc-400 group-hover/card:text-zinc-200 shrink-0 opacity-70" />
                              </div>

                              {/* Tên bài tập đại diện hoặc ghi chú */}
                              {sess.exercisesCount > 0 ? (
                                <p className="text-[11px] font-bold text-zinc-200 line-clamp-1">
                                  {sess.exercises[0]?.name}
                                </p>
                              ) : (
                                <p className="text-[10px] text-zinc-400 italic line-clamp-1">
                                  {sess.sessionNotes || "Buổi tập chuyên đề"}
                                </p>
                              )}

                              {/* Khung giờ tập */}
                              <div className="flex items-center gap-1 text-[10px] text-zinc-400 mt-1.5">
                                <Clock className="w-3 h-3 text-zinc-400 shrink-0" />
                                <span>
                                  {sess.startTime} - {sess.endTime}
                                </span>
                              </div>

                              {/* Footer Card: Badge trạng thái + Số bài tập */}
                              <div className="flex items-center justify-between gap-1 mt-2 pt-1.5 border-t border-zinc-800/80 text-[10px]">
                                <span className="font-semibold text-zinc-400">
                                  + {sess.exercisesCount} bài tập
                                </span>
                                <span
                                  className={`px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider ${
                                    sess.status === "COMPLETED"
                                      ? "bg-emerald-500/10 text-emerald-400"
                                      : "bg-blue-500/10 text-blue-400"
                                  }`}
                                >
                                  {sess.status === "COMPLETED" ? "Đã tập" : "Lịch hẹn"}
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Nút cộng chìm ở dưới đáy ô khi chưa có lịch (chỉ cho ngày hôm nay trở đi) */}
                      {daySessions.length === 0 && onOpenAddSession && !cell.isPast && (
                        <div className="pt-2 text-center opacity-0 group-hover:opacity-100 transition-opacity">
                          <button
                            type="button"
                            onClick={() => onOpenAddSession(cell.dateStr, daySessions)}
                            className="inline-flex items-center gap-1 text-[10px] font-semibold text-zinc-400 hover:text-blue-400 transition-colors"
                          >
                            <Plus className="w-3 h-3" />
                            <span>Thêm ca</span>
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 4. MODAL XEM CHI TIẾT CA TẬP KHI CLICK VÀO CARD BUỔI TẬP */}
      {selectedSessionForDetails && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl max-w-md w-full p-5 shadow-2xl space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-[10px] font-bold text-blue-400 uppercase tracking-wider block">
                  Chi tiết ca tập cá nhân
                </span>
                <h3 className="text-base font-extrabold text-white mt-0.5">
                  {selectedSessionForDetails.planName}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedSessionForDetails(null)}
                className="w-7 h-7 rounded-lg bg-zinc-800 text-zinc-400 hover:text-white flex items-center justify-center text-sm"
              >
                ✕
              </button>
            </div>

            <div className="bg-zinc-950/60 rounded-xl p-3 border border-zinc-800/80 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-zinc-400">Thời gian:</span>
                <span className="font-semibold text-white">
                  {selectedSessionForDetails.dayLabel},{" "}
                  {selectedSessionForDetails.date} ({selectedSessionForDetails.startTime} -{" "}
                  {selectedSessionForDetails.endTime})
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-400">Huấn luyện viên:</span>
                <span className="font-semibold text-white">
                  {selectedSessionForDetails.trainerName}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-400">Trạng thái:</span>
                <span className="font-bold text-blue-400">
                  {selectedSessionForDetails.status}
                </span>
              </div>
              {selectedSessionForDetails.sessionNotes && (
                <div className="pt-2 border-t border-zinc-800/80">
                  <span className="text-zinc-400 block mb-1">Ghi chú ca tập:</span>
                  <p className="text-zinc-200 italic">
                    {selectedSessionForDetails.sessionNotes}
                  </p>
                </div>
              )}
            </div>

            {/* Danh sách bài tập trong ca */}
            <div>
              <span className="text-xs font-bold text-zinc-300 block mb-2">
                Danh sách bài tập ({selectedSessionForDetails.exercises.length}):
              </span>
              <div className="max-h-48 overflow-y-auto space-y-1.5 pr-1">
                {selectedSessionForDetails.exercises.map((ex, idx) => (
                  <div
                    key={ex.id || idx}
                    className="flex items-center justify-between bg-zinc-800/60 p-2 rounded-lg text-xs"
                  >
                    <div>
                      <span className="font-semibold text-white">
                        {idx + 1}. {ex.name}
                      </span>
                      <span className="text-[10px] text-zinc-400 block">
                        {ex.muscleGroup}
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="text-[11px] text-emerald-400 font-medium block">
                        {ex.sets} hiệp × {ex.reps}
                      </span>
                      <span className="text-[10px] text-zinc-400">
                        {ex.weightKg != null ? `${ex.weightKg}kg · ` : ""}{!ex.restSeconds || ex.restSeconds === 60 ? "1 phút nghỉ" : ex.restSeconds % 60 === 0 ? `${ex.restSeconds / 60} phút nghỉ` : ex.restSeconds < 60 ? `${ex.restSeconds}s nghỉ` : `${(ex.restSeconds / 60).toFixed(1)} phút nghỉ`}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-2 flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setSelectedSessionForDetails(null)}
                className="text-xs"
              >
                Đóng
              </Button>

              {/* Nút hủy ca tập (UC-48.11) */}
              {selectedSessionForDetails.status !== "COMPLETED" && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    const sess = selectedSessionForDetails;
                    setSelectedSessionForDetails(null);
                    setSessionToDelete(sess);
                  }}
                  className="text-xs border-rose-500/30 text-rose-400 hover:bg-rose-500/10 hover:text-rose-300 flex items-center gap-1"
                >
                  <Trash2 className="w-3 h-3" />
                  <span>Hủy ca tập</span>
                </Button>
              )}

              {/* Nút chỉnh sửa bài tập / giáo án cho ca tập (UC-48.10) */}
              {selectedSessionForDetails.status !== "COMPLETED" && (
                <Button
                  type="button"
                  size="sm"
                  onClick={() => {
                    const sess = selectedSessionForDetails;
                    setSelectedSessionForDetails(null);
                    setSessionToEdit(sess);
                  }}
                  className="text-xs bg-blue-600 hover:bg-blue-500 text-white flex items-center gap-1"
                >
                  <Edit className="w-3 h-3" />
                  <span>Chỉnh sửa ca tập</span>
                </Button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* MODAL UC-48.10: Chỉnh sửa bài tập / giáo án cho ca tập */}
      <EditScheduledSessionModal
        open={Boolean(sessionToEdit)}
        onOpenChange={(open) => {
          if (!open) setSessionToEdit(null);
        }}
        session={sessionToEdit}
        customerName={calendarData?.customer?.fullName}
        onSuccess={() => {
          setSessionToEdit(null);
          fetchCalendarData();
        }}
        onDelete={() => {
          const s = sessionToEdit;
          setSessionToEdit(null);
          setSessionToDelete(s);
        }}
      />

      {/* MODAL UC-48.11: Xác nhận hủy / xóa ca tập */}
      {sessionToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl max-w-md w-full p-5 shadow-2xl space-y-4">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2">
                <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${
                  isCancellable ? "bg-rose-500/10 text-rose-400 border border-rose-500/20" : "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                }`}>
                  {isCancellable ? <Trash2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-white">
                    {isCancellable ? "Xác nhận hủy ca tập" : "Không thể hủy ca tập"}
                  </h3>
                  <span className="text-[11px] text-zinc-400">UC-48.11 · Quy định BR-107</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSessionToDelete(null)}
                className="w-7 h-7 rounded-lg bg-zinc-800 text-zinc-400 hover:text-white flex items-center justify-center text-sm"
              >
                ✕
              </button>
            </div>

            {/* Thông tin ca tập chuẩn bị hủy */}
            <div className="bg-zinc-950/60 rounded-xl p-3 border border-zinc-800/80 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-zinc-400">Buổi tập:</span>
                <span className="font-semibold text-white">{sessionToDelete.planName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-400">Thời gian:</span>
                <span className="font-semibold text-white">
                  {sessionToDelete.dayLabel}, {sessionToDelete.date} ({sessionToDelete.startTime} - {sessionToDelete.endTime})
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-400">Học viên:</span>
                <span className="font-semibold text-white">{calendarData?.customer?.fullName || "Học viên"}</span>
              </div>
            </div>

            {/* Thông báo điều kiện 12 tiếng */}
            {isCancellable ? (
              <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-300 space-y-1">
                <div className="flex items-center gap-1.5 font-semibold text-emerald-400">
                  <span>✓ Đủ điều kiện hủy ca</span>
                </div>
                <p className="text-[11px] text-emerald-200/80 leading-relaxed">
                  Ca tập sẽ bị xóa khỏi lịch. Số buổi của gói tập PT sẽ được bảo toàn để bạn có thể sắp xếp bù vào thời gian khác.
                </p>
              </div>
            ) : (
              <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-xs text-rose-300 space-y-1.5">
                <div className="flex items-center gap-1.5 font-bold text-rose-400">
                  <ShieldAlert className="w-4 h-4 shrink-0" />
                  <span>Vi phạm quy tắc 12 tiếng (BR-107)</span>
                </div>
                <p className="text-[11px] text-rose-200/90 leading-relaxed">
                  Ca tập này chỉ còn <strong className="text-white">{Math.max(0, hoursRemainingForDelete).toFixed(1)} tiếng</strong> nữa sẽ diễn ra. Theo quy định của phòng gym, Huấn luyện viên chỉ được hủy ca trước giờ bắt đầu tối thiểu 12 tiếng để tránh lỡ dở lịch của học viên.
                </p>
                <p className="text-[10px] text-rose-300/70 italic">
                  * Nếu có trường hợp bất khả kháng hoặc học viên xin nghỉ đột xuất, vui lòng liên hệ Ban Quản Lý phòng gym để được hỗ trợ hủy ca đặc biệt.
                </p>
              </div>
            )}

            {/* Nút thao tác */}
            <div className="pt-2 flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setSessionToDelete(null)}
                className="text-xs"
              >
                {isCancellable ? "Hủy bỏ" : "Đã hiểu & Đóng"}
              </Button>

              {isCancellable && (
                <Button
                  type="button"
                  size="sm"
                  disabled={deletingSession}
                  onClick={handleDeleteSession}
                  className="text-xs bg-rose-600 hover:bg-rose-500 text-white flex items-center gap-1 font-semibold"
                >
                  {deletingSession ? (
                    <>
                      <Loader2 className="w-3 h-3 animate-spin" />
                      <span>Đang xóa ca...</span>
                    </>
                  ) : (
                    <>
                      <Trash2 className="w-3 h-3" />
                      <span>Xác nhận xóa ca</span>
                    </>
                  )}
                </Button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
