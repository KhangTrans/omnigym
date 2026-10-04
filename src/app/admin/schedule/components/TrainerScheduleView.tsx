"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import { useSearchParams } from "next/navigation";
import {
  CalendarDays,
  Search,
  Filter,
  RefreshCw,
  Clock,
  User,
  Award,
  AlertTriangle,
  Calendar,
  ChevronDown,
  LayoutGrid,
  List,
  Flame,
  CheckCircle2,
  CalendarClock,
  XCircle,
  Eye,
  Inbox,
  Loader2,
} from "lucide-react";
import { useToast } from "@/components/ToastProvider";
import { api } from "@/lib/api-client";
import {
  AdminTrainerScheduleResponse,
  TrainerScheduleItem,
  TimeSlotFilter,
} from "../types";
import ScheduleKpiCards from "./ScheduleKpiCards";
import ScheduleHeatmap from "./ScheduleHeatmap";
import TrainerWorkloadList from "./TrainerWorkloadList";
import SessionDetailModal from "./SessionDetailModal";

export default function TrainerScheduleView() {
  const { toast } = useToast();
  const searchParams = useSearchParams();

  // Helper date tính toán mặc định: Thứ Hai đầu tuần hiện tại đến Chủ Nhật cuối tuần
  const getDefaultDateRange = () => {
    const now = new Date();
    const day = now.getDay();
    const diffToMonday = (day === 0 ? -6 : 1) - day;
    const monday = new Date(now);
    monday.setDate(now.getDate() + diffToMonday);

    const sunday = new Date(monday);
    sunday.setDate(monday.getDate() + 6);

    const format = (d: Date) => {
      const year = d.getFullYear();
      const month = String(d.getMonth() + 1).padStart(2, "0");
      const date = String(d.getDate()).padStart(2, "0");
      return `${year}-${month}-${date}`;
    };

    return {
      start: format(monday),
      end: format(sunday),
    };
  };

  const defaultDates = useMemo(() => getDefaultDateRange(), []);

  // Filter States
  const [startDate, setStartDate] = useState(defaultDates.start);
  const [endDate, setEndDate] = useState(defaultDates.end);
  const [selectedTrainerId, setSelectedTrainerId] = useState<string | null>(
    searchParams.get("trainerId") || null
  );
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [timeSlotFilter, setTimeSlotFilter] = useState<TimeSlotFilter>("ALL");
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  // Preset timeframes
  const [activePreset, setActivePreset] = useState<
    "THIS_WEEK" | "NEXT_WEEK" | "TODAY" | "THIS_MONTH" | "CUSTOM"
  >("THIS_WEEK");

  // View mode
  const [viewMode, setViewMode] = useState<"grid" | "table">("grid");

  // Selected session for modal
  const [selectedSession, setSelectedSession] =
    useState<TrainerScheduleItem | null>(null);

  // Heatmap selection
  const [highlightDate, setHighlightDate] = useState<string | null>(null);
  const [highlightSlot, setHighlightSlot] = useState<string | null>(null);

  // Data state
  const [data, setData] = useState<AdminTrainerScheduleResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Debounce search
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(search);
    }, 350);
    return () => clearTimeout(handler);
  }, [search]);

  // Sync URL trainerId if changed
  useEffect(() => {
    const urlTrainerId = searchParams.get("trainerId");
    if (urlTrainerId) {
      setSelectedTrainerId(urlTrainerId);
    }
  }, [searchParams]);

  // Presets Handlers
  const handleApplyPreset = (
    preset: "THIS_WEEK" | "NEXT_WEEK" | "TODAY" | "THIS_MONTH"
  ) => {
    setActivePreset(preset);
    const now = new Date();
    const format = (d: Date) => {
      const year = d.getFullYear();
      const month = String(d.getMonth() + 1).padStart(2, "0");
      const date = String(d.getDate()).padStart(2, "0");
      return `${year}-${month}-${date}`;
    };

    if (preset === "TODAY") {
      const todayStr = format(now);
      setStartDate(todayStr);
      setEndDate(todayStr);
    } else if (preset === "THIS_WEEK") {
      const day = now.getDay();
      const diffToMonday = (day === 0 ? -6 : 1) - day;
      const monday = new Date(now);
      monday.setDate(now.getDate() + diffToMonday);
      const sunday = new Date(monday);
      sunday.setDate(monday.getDate() + 6);
      setStartDate(format(monday));
      setEndDate(format(sunday));
    } else if (preset === "NEXT_WEEK") {
      const day = now.getDay();
      const diffToMonday = (day === 0 ? -6 : 1) - day + 7;
      const nextMonday = new Date(now);
      nextMonday.setDate(now.getDate() + diffToMonday);
      const nextSunday = new Date(nextMonday);
      nextSunday.setDate(nextMonday.getDate() + 6);
      setStartDate(format(nextMonday));
      setEndDate(format(nextSunday));
    } else if (preset === "THIS_MONTH") {
      const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
      const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0);
      setStartDate(format(firstDay));
      setEndDate(format(lastDay));
    }
  };

  // Fetch Schedules API
  const fetchSchedules = useCallback(async () => {
    setIsLoading(true);
    try {
      const params: Record<string, string | undefined> = {
        startDate,
        endDate,
        trainerId: selectedTrainerId || undefined,
        status: statusFilter !== "ALL" ? statusFilter : undefined,
        timeSlot: timeSlotFilter !== "ALL" ? timeSlotFilter : undefined,
        search: debouncedSearch.trim() || undefined,
      };

      const res = await api.get<AdminTrainerScheduleResponse>(
        "/api/trainers/admin/schedules",
        { params }
      );
      setData(res);
    } catch (error: any) {
      toast.error(
        "Lỗi tải thời khóa biểu",
        error.message || "Không thể tải dữ liệu lịch dạy của HLV."
      );
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [
    startDate,
    endDate,
    selectedTrainerId,
    statusFilter,
    timeSlotFilter,
    debouncedSearch,
    toast,
  ]);

  useEffect(() => {
    fetchSchedules();
  }, [fetchSchedules]);

  const handleRefresh = () => {
    setIsRefreshing(true);
    fetchSchedules();
  };

  // Heatmap slot click handler: filter/inspect sessions
  const handleSelectHeatmapSlot = (date: string, timeSlot: string) => {
    if (highlightDate === date && highlightSlot === timeSlot) {
      setHighlightDate(null);
      setHighlightSlot(null);
    } else {
      setHighlightDate(date);
      setHighlightSlot(timeSlot);
    }
  };

  // Filter sessions based on heatmap selection if any
  const displayedSessions = useMemo(() => {
    if (!data?.sessions) return [];
    if (!highlightDate && !highlightSlot) return data.sessions;

    return data.sessions.filter((sess) => {
      const sessDate = sess.startTime.split("T")[0];
      if (highlightDate && sessDate !== highlightDate) return false;
      if (highlightSlot) {
        const hour = new Date(sess.startTime).getHours();
        const [startH, endH] = highlightSlot
          .split(" - ")
          .map((s) => parseInt(s.split(":")[0], 10));
        if (hour < startH || hour >= endH) return false;
      }
      return true;
    });
  }, [data?.sessions, highlightDate, highlightSlot]);

  const formatSessionTime = (startTime: string, endTime: string) => {
    try {
      const s = new Date(startTime);
      const e = new Date(endTime);
      const timeStr = `${s.toLocaleTimeString("vi-VN", {
        hour: "2-digit",
        minute: "2-digit",
      })} - ${e.toLocaleTimeString("vi-VN", {
        hour: "2-digit",
        minute: "2-digit",
      })}`;
      const dateStr = s.toLocaleDateString("vi-VN", {
        weekday: "short",
        day: "2-digit",
        month: "2-digit",
      });
      return { timeStr, dateStr };
    } catch {
      return { timeStr: "", dateStr: "" };
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "COMPLETED":
        return {
          bg: "bg-emerald-500/10 text-emerald-400 border-emerald-500/25",
          text: "Đã hoàn thành",
        };
      case "SCHEDULED":
        return {
          bg: "bg-blue-500/10 text-blue-400 border-blue-500/25",
          text: "Sắp diễn ra",
        };
      case "RESCHEDULED":
        return {
          bg: "bg-amber-500/10 text-amber-400 border-amber-500/25",
          text: "Đã dời lịch",
        };
      case "CANCELLED":
        return {
          bg: "bg-rose-500/10 text-rose-400 border-rose-500/25",
          text: "Đã hủy",
        };
      default:
        return {
          bg: "bg-zinc-800 text-zinc-300 border-zinc-700",
          text: status,
        };
    }
  };

  return (
    <div className="space-y-6 text-zinc-100">
      {/* 1. FILTER CONTROLS TOOLBAR */}
      <div className="bg-[#131b2e] border border-zinc-800/80 rounded-2xl p-4 shadow-sm space-y-3.5">
        {/* Row 1: Presets & Date Range */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Preset Buttons */}
          <div className="flex flex-wrap items-center gap-1.5 bg-zinc-950/40 p-1 rounded-xl border border-zinc-850">
            <button
              onClick={() => handleApplyPreset("TODAY")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                activePreset === "TODAY"
                  ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              Hôm nay
            </button>
            <button
              onClick={() => handleApplyPreset("THIS_WEEK")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                activePreset === "THIS_WEEK"
                  ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              Tuần này
            </button>
            <button
              onClick={() => handleApplyPreset("NEXT_WEEK")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                activePreset === "NEXT_WEEK"
                  ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              Tuần sau
            </button>
            <button
              onClick={() => handleApplyPreset("THIS_MONTH")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                activePreset === "THIS_MONTH"
                  ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              Tháng này
            </button>
          </div>

          {/* Custom Date Pickers */}
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 px-3 py-1.5 bg-zinc-900 border border-zinc-800 rounded-xl text-xs">
              <Calendar className="w-3.5 h-3.5 text-emerald-400" />
              <span className="text-[11px] text-zinc-400">Từ:</span>
              <input
                type="date"
                value={startDate}
                onChange={(e) => {
                  setStartDate(e.target.value);
                  setActivePreset("CUSTOM");
                }}
                className="bg-transparent border-none text-white focus:outline-none font-bold text-xs"
              />
            </div>
            <span className="text-zinc-500 font-bold">—</span>
            <div className="flex items-center gap-1.5 px-3 py-1.5 bg-zinc-900 border border-zinc-800 rounded-xl text-xs">
              <Calendar className="w-3.5 h-3.5 text-emerald-400" />
              <span className="text-[11px] text-zinc-400">Đến:</span>
              <input
                type="date"
                value={endDate}
                onChange={(e) => {
                  setEndDate(e.target.value);
                  setActivePreset("CUSTOM");
                }}
                className="bg-transparent border-none text-white focus:outline-none font-bold text-xs"
              />
            </div>
            <button
              onClick={handleRefresh}
              disabled={isRefreshing}
              className="p-2 rounded-xl bg-zinc-900 border border-zinc-800 hover:bg-zinc-850 text-zinc-300 hover:text-white transition-all cursor-pointer"
              title="Làm mới dữ liệu"
            >
              <RefreshCw
                className={`w-4 h-4 ${isRefreshing ? "animate-spin text-emerald-400" : ""}`}
              />
            </button>
          </div>
        </div>

        {/* Row 2: Trainer, Status, TimeSlot, and Search */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 pt-1 border-t border-zinc-800/60">
          {/* Trainer Filter */}
          <div className="flex items-center gap-2 px-3 py-2 bg-zinc-900 border border-zinc-800 rounded-xl">
            <Award className="w-4 h-4 text-purple-400 shrink-0" />
            <select
              value={selectedTrainerId || "ALL"}
              onChange={(e) =>
                setSelectedTrainerId(
                  e.target.value === "ALL" ? null : e.target.value
                )
              }
              className="bg-transparent border-none text-xs text-white focus:outline-none font-semibold w-full cursor-pointer"
            >
              <option value="ALL" className="bg-[#131b2e]">
                Tất cả Huấn Luyện Viên
              </option>
              {data?.trainerWorkloads.map((tw) => (
                <option
                  key={tw.trainerId}
                  value={tw.trainerId}
                  className="bg-[#131b2e]"
                >
                  HLV {tw.fullName} ({tw.sessionCount} ca)
                </option>
              ))}
            </select>
          </div>

          {/* Status Filter */}
          <div className="flex items-center gap-2 px-3 py-2 bg-zinc-900 border border-zinc-800 rounded-xl">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-transparent border-none text-xs text-white focus:outline-none font-semibold w-full cursor-pointer"
            >
              <option value="ALL" className="bg-[#131b2e]">
                Tất cả trạng thái
              </option>
              <option value="SCHEDULED" className="bg-[#131b2e]">
                Sắp diễn ra (SCHEDULED)
              </option>
              <option value="COMPLETED" className="bg-[#131b2e]">
                Đã hoàn thành (COMPLETED)
              </option>
              <option value="RESCHEDULED" className="bg-[#131b2e]">
                Đã dời lịch (RESCHEDULED)
              </option>
              <option value="CANCELLED" className="bg-[#131b2e]">
                Đã hủy (CANCELLED)
              </option>
            </select>
          </div>

          {/* Time Slot Filter */}
          <div className="flex items-center gap-2 px-3 py-2 bg-zinc-900 border border-zinc-800 rounded-xl">
            <Clock className="w-4 h-4 text-blue-400 shrink-0" />
            <select
              value={timeSlotFilter}
              onChange={(e) => setTimeSlotFilter(e.target.value as TimeSlotFilter)}
              className="bg-transparent border-none text-xs text-white focus:outline-none font-semibold w-full cursor-pointer"
            >
              <option value="ALL" className="bg-[#131b2e]">
                Tất cả các buổi
              </option>
              <option value="MORNING" className="bg-[#131b2e]">
                Ca Sáng (06:00 - 12:00)
              </option>
              <option value="AFTERNOON" className="bg-[#131b2e]">
                Ca Chiều (12:00 - 17:00)
              </option>
              <option value="EVENING" className="bg-[#131b2e]">
                Ca Tối (17:00 - 22:00)
              </option>
            </select>
          </div>

          {/* Search Input */}
          <div className="flex items-center gap-2 px-3 py-2 bg-zinc-900 border border-zinc-800 rounded-xl">
            <Search className="w-4 h-4 text-zinc-400 shrink-0" />
            <input
              type="text"
              placeholder="Tìm HLV, học viên, gói tập..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="bg-transparent border-none text-xs text-white placeholder-zinc-500 focus:outline-none font-medium w-full"
            />
          </div>
        </div>
      </div>

      {/* 2. TRAINER DAY-OFF ALERT (IF ANY) */}
      {data?.dayOffs && data.dayOffs.length > 0 && (
        <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-left">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-amber-500/20 text-amber-300 flex items-center justify-center shrink-0">
              <AlertTriangle className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-xs font-black text-amber-300 uppercase tracking-wide">
                Lịch Nghỉ Phép Của Huấn Luyện Viên Trong Kỳ ({data.dayOffs.length} lượt nghỉ)
              </h4>
              <p className="text-[11px] text-amber-200/80 mt-0.5">
                {data.dayOffs
                  .map(
                    (d) =>
                      `HLV ${d.trainerName}${
                        d.offDate ? ` (${d.offDate.split("T")[0]})` : ""
                      }${d.reason ? `: ${d.reason}` : ""}`
                  )
                  .join(" • ")}
              </p>
            </div>
          </div>
          <span className="text-[10px] font-bold text-amber-400 px-2.5 py-1 rounded-lg bg-amber-500/20 self-start sm:self-auto shrink-0">
            Đã Phê Duyệt
          </span>
        </div>
      )}

      {/* 3. SUMMARY KPI CARDS */}
      <ScheduleKpiCards kpi={data?.kpi || null} isLoading={isLoading} />

      {/* 4. HOURLY HEATMAP GRID */}
      {data?.densityHeatmap && data.densityHeatmap.length > 0 && (
        <ScheduleHeatmap
          heatmap={data.densityHeatmap}
          onSelectSlot={handleSelectHeatmapSlot}
          selectedDate={highlightDate}
          selectedTimeSlot={highlightSlot}
        />
      )}

      {/* 5. TRAINER WORKLOAD SUMMARY */}
      {data?.trainerWorkloads && data.trainerWorkloads.length > 0 && (
        <TrainerWorkloadList
          workloads={data.trainerWorkloads}
          selectedTrainerId={selectedTrainerId}
          onSelectTrainer={(id) => setSelectedTrainerId(id)}
        />
      )}

      {/* 6. MASTER SESSIONS LIST SECTION */}
      <div className="bg-[#131b2e] border border-zinc-800/80 rounded-2xl overflow-hidden shadow-sm text-left">
        {/* Section Header */}
        <div className="p-4 border-b border-zinc-800/80 bg-zinc-950/20 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400">
              <CalendarDays className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-black text-white uppercase tracking-wider flex items-center gap-2">
                Danh Sách Ca Huấn Luyện ({displayedSessions.length} ca)
                {(highlightDate || highlightSlot) && (
                  <span className="text-[10px] font-bold text-amber-400 px-2 py-0.5 rounded bg-amber-500/20">
                    Đang lọc: {highlightDate || ""} {highlightSlot || ""}
                  </span>
                )}
              </h3>
              <p className="text-[11px] text-zinc-400">
                Chi tiết từng ca tập của HLV và Hội viên trong khoảng thời gian được chọn
              </p>
            </div>
          </div>

          {/* Reset Heatmap filter & View mode toggles */}
          <div className="flex items-center gap-2">
            {(highlightDate || highlightSlot) && (
              <button
                onClick={() => {
                  setHighlightDate(null);
                  setHighlightSlot(null);
                }}
                className="text-xs font-bold text-amber-400 hover:text-amber-300 underline cursor-pointer mr-2"
              >
                Xóa lọc khung giờ
              </button>
            )}

            <div className="flex items-center bg-zinc-900 border border-zinc-800 rounded-xl p-0.5">
              <button
                onClick={() => setViewMode("grid")}
                className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                  viewMode === "grid"
                    ? "bg-zinc-800 text-white"
                    : "text-zinc-500 hover:text-zinc-300"
                }`}
                title="Dạng lưới thẻ"
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode("table")}
                className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                  viewMode === "table"
                    ? "bg-zinc-800 text-white"
                    : "text-zinc-500 hover:text-zinc-300"
                }`}
                title="Dạng bảng danh sách"
              >
                <List className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Content */}
        {isLoading ? (
          <div className="p-12 text-center text-zinc-400 flex flex-col items-center justify-center gap-3">
            <Loader2 className="w-8 h-8 animate-spin text-emerald-400" />
            <p className="text-xs font-bold">Đang tải danh sách ca dạy...</p>
          </div>
        ) : displayedSessions.length === 0 ? (
          <div className="p-12 text-center text-zinc-400 flex flex-col items-center justify-center gap-2">
            <Inbox className="w-10 h-10 text-zinc-600" />
            <p className="text-sm font-bold text-zinc-300">
              Không tìm thấy ca dạy nào phù hợp với bộ lọc.
            </p>
            <p className="text-xs text-zinc-500">
              Hãy thử chọn khoảng thời gian rộng hơn hoặc thay đổi tiêu chí tìm kiếm.
            </p>
          </div>
        ) : viewMode === "grid" ? (
          /* Grid View */
          <div className="p-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {displayedSessions.map((sess) => {
              const { timeStr, dateStr } = formatSessionTime(
                sess.startTime,
                sess.endTime
              );
              const badge = getStatusBadge(sess.status);

              return (
                <div
                  key={sess.sessionId}
                  onClick={() => setSelectedSession(sess)}
                  className="bg-zinc-900/60 border border-zinc-800/80 hover:border-emerald-500/40 rounded-2xl p-4 transition-all hover:scale-[1.01] hover:shadow-lg cursor-pointer space-y-3"
                >
                  {/* Top: Time & Status */}
                  <div className="flex items-center justify-between">
                    <span className="px-2.5 py-1 bg-zinc-950/80 rounded-lg text-[10px] font-black tracking-wider text-emerald-400 border border-zinc-800">
                      {dateStr} • {timeStr}
                    </span>
                    <span
                      className={`text-[9px] font-black px-2 py-0.5 rounded-lg border uppercase ${badge.bg}`}
                    >
                      {badge.text}
                    </span>
                  </div>

                  {/* Middle: Trainer & Customer */}
                  <div className="space-y-2 pt-1 border-t border-zinc-800/60">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full bg-zinc-800 overflow-hidden shrink-0 border border-zinc-700">
                          {sess.trainer.avatarUrl ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={sess.trainer.avatarUrl}
                              alt={sess.trainer.fullName}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-zinc-400 text-[10px] font-bold">
                              {sess.trainer.fullName.charAt(0)}
                            </div>
                          )}
                        </div>
                        <div>
                          <div className="text-xs font-black text-white">
                            {sess.trainer.fullName}
                          </div>
                          <div className="text-[9px] text-zinc-400">Huấn luyện viên</div>
                        </div>
                      </div>

                      <div className="text-right">
                        <div className="text-xs font-black text-emerald-300">
                          {sess.customer.fullName}
                        </div>
                        <div className="text-[9px] text-zinc-400">Học viên</div>
                      </div>
                    </div>
                  </div>

                  {/* Package & Workout Plan */}
                  <div className="pt-2 border-t border-zinc-800/60 flex items-center justify-between text-[10px]">
                    <div className="text-zinc-400 line-clamp-1 max-w-[200px]">
                      {sess.package.name}
                    </div>
                    <span className="text-[9px] font-bold text-blue-400 shrink-0">
                      Còn {sess.package.remainingSessions}/{sess.package.totalSessions} buổi
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          /* Table View */
          <div className="overflow-x-auto w-full">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-zinc-800/80 bg-zinc-950/40 text-zinc-400">
                  <th className="p-3.5 font-bold uppercase tracking-wider">Thời Gian</th>
                  <th className="p-3.5 font-bold uppercase tracking-wider">Huấn Luyện Viên</th>
                  <th className="p-3.5 font-bold uppercase tracking-wider">Học Viên Kèm</th>
                  <th className="p-3.5 font-bold uppercase tracking-wider">Gói Hợp Đồng PT</th>
                  <th className="p-3.5 font-bold uppercase tracking-wider">Trạng Thái</th>
                  <th className="p-3.5 font-bold uppercase tracking-wider text-right">Chi Tiết</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-850">
                {displayedSessions.map((sess) => {
                  const { timeStr, dateStr } = formatSessionTime(
                    sess.startTime,
                    sess.endTime
                  );
                  const badge = getStatusBadge(sess.status);

                  return (
                    <tr
                      key={sess.sessionId}
                      onClick={() => setSelectedSession(sess)}
                      className="hover:bg-zinc-900/40 transition-colors cursor-pointer"
                    >
                      <td className="p-3.5 font-bold text-white whitespace-nowrap">
                        <div className="text-emerald-400">{timeStr}</div>
                        <div className="text-[10px] text-zinc-400">{dateStr}</div>
                      </td>
                      <td className="p-3.5">
                        <div className="font-black text-white">{sess.trainer.fullName}</div>
                        <div className="text-[10px] text-zinc-400">
                          {sess.trainer.specialization || "PT"}
                        </div>
                      </td>
                      <td className="p-3.5">
                        <div className="font-bold text-zinc-200">{sess.customer.fullName}</div>
                        {sess.customer.phone && (
                          <div className="text-[10px] text-zinc-500">{sess.customer.phone}</div>
                        )}
                      </td>
                      <td className="p-3.5">
                        <div className="font-medium text-zinc-300 line-clamp-1">
                          {sess.package.name}
                        </div>
                        <div className="text-[10px] text-blue-400 font-bold">
                          Còn {sess.package.remainingSessions}/{sess.package.totalSessions} buổi
                        </div>
                      </td>
                      <td className="p-3.5">
                        <span
                          className={`text-[9px] font-black px-2 py-0.5 rounded-lg border uppercase ${badge.bg}`}
                        >
                          {badge.text}
                        </span>
                      </td>
                      <td className="p-3.5 text-right">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedSession(sess);
                          }}
                          className="p-1.5 rounded-lg bg-zinc-850 hover:bg-zinc-800 text-zinc-400 hover:text-white transition-colors cursor-pointer inline-flex items-center gap-1 text-[11px] font-bold"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Xem</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* 7. SESSION DETAIL MODAL */}
      <SessionDetailModal
        session={selectedSession}
        onClose={() => setSelectedSession(null)}
      />
    </div>
  );
}
