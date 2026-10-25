"use client";

import React, { useState, useMemo } from "react";
import useSWR from "swr";
import {
  Dumbbell,
  CalendarDays,
  Clock,
  CheckCircle,
  ChevronRight,
  ChevronLeft,
  User,
  Video,
  Loader2,
  Info,
  BookOpen,
  Search,
  Inbox,
} from "lucide-react";
import { api } from "@/lib/api-client";
import { Avatar } from "@/components/ops/kit";
import {
  ExerciseItem,
  ExerciseListResponse,
  ExerciseFilters,
  ExerciseCard,
  ExerciseCardSkeleton,
  ExerciseFilterBar,
  ExerciseDetailModal,
} from "@/components/client/exercises";
import {
  CustomerScheduleCalendar,
  CustomerScheduleSession,
  CustomerAvailabilitySlot,
} from "@/components/client/schedule";
import { cn } from "@/lib/utils";

interface PTPackageSummary {
  cpkgId: string;
  packageName: string;
  trainerTier?: string;
  trainerName?: string;
  totalSessions: number;
  remainingSessions: number;
  startDate: string;
  endDate: string;
}

interface ActivePlanSummary {
  id: string;
  name: string;
  goal?: string;
  durationWeeks?: number;
  totalDaysPerWeek?: number;
}

export default function ClientWorkoutsPage() {
  // 3 Chế độ xem: Bàn cờ lịch trình (calendar), Chi tiết ca tập (details), và Thư viện bài tập (library)
  const [activeTab, setActiveTab] = useState<"calendar" | "details" | "library">("calendar");

  // Quản lý khoảng thời gian lịch
  const [viewMode, setViewMode] = useState<"1week" | "2weeks" | "4weeks">("2weeks");
  const [startDate, setStartDate] = useState<string>(() => {
    const now = new Date();
    const day = now.getDay();
    const diff = now.getDate() - day + (day === 0 ? -6 : 1);
    const monday = new Date(now.setDate(diff));
    return monday.toISOString().slice(0, 10);
  });
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Modal xem kỹ thuật bài tập
  const [guideExercise, setGuideExercise] = useState<ExerciseItem | null>(null);
  const [isGuideOpen, setIsGuideOpen] = useState(false);
  const [activeGuideName, setActiveGuideName] = useState<string | null>(null);

  // Modal xem chi tiết ca tập từ bàn cờ lịch
  const [sessionDetailModalOpen, setSessionDetailModalOpen] = useState(false);
  const [modalSession, setModalSession] = useState<CustomerScheduleSession | null>(null);

  // =========================================================
  // GỌI API LỊCH TRÌNH CÁ NHÂN (UC-24) BẰNG SWR
  // =========================================================
  const { data: calendarRes, isLoading: loading } = useSWR(
    ["/workout-plans/my-calendar", startDate, viewMode],
    ([url, sDate, vMode]) =>
      api.get<{
        statusCode: number;
        message: string;
        data: {
          customer: { id: string; fullName: string; customerCode: string; avatarUrl: string | null };
          viewMode: "1week" | "2weeks" | "4weeks";
          startDate: string;
          endDate: string;
          ptPackage: PTPackageSummary | null;
          activePlan: ActivePlanSummary | null;
          sessions: CustomerScheduleSession[];
          availabilities: CustomerAvailabilitySlot[];
        };
      }>(url, {
        params: {
          startDate: sDate,
          viewMode: vMode,
        },
      }),
    { keepPreviousData: true, revalidateOnFocus: false }
  );

  const sessions = useMemo(() => calendarRes?.data?.sessions || [], [calendarRes]);
  const availabilities = useMemo(() => calendarRes?.data?.availabilities || [], [calendarRes]);
  const ptPackage = calendarRes?.data?.ptPackage || null;
  const activePlan = calendarRes?.data?.activePlan || null;
  const endDate = calendarRes?.data?.endDate || "";

  // =========================================================
  // STATE CHO TAB 3: THƯ VIỆN BÀI TẬP (EXERCISE LIBRARY)
  // =========================================================
  const [libFilters, setLibFilters] = useState<ExerciseFilters>({
    search: "",
    muscle_group: "Tất cả",
    equipment: "Tất cả",
    level: "Tất cả",
    hasVideoOnly: false,
  });
  const [libPage, setLibPage] = useState<number>(1);
  const libPageSize = 12;

  const libQueryParams = useMemo(() => {
    const p: Record<string, string | number> = {
      page: libPage,
      limit: libPageSize,
      isCustom: "false",
    };
    if (libFilters.search.trim()) p.search = libFilters.search.trim();
    if (libFilters.muscle_group !== "Tất cả") p.muscle_group = libFilters.muscle_group;
    if (libFilters.equipment !== "Tất cả") p.equipment = libFilters.equipment;
    if (libFilters.level !== "Tất cả") p.level = libFilters.level;
    return p;
  }, [libFilters, libPage]);

  const {
    data: libData,
    error: libError,
    isLoading: libLoading,
  } = useSWR<ExerciseListResponse>(
    activeTab === "library" ? ["/api/exercises", libQueryParams] : null,
    ([url, params]: [string, Record<string, string | number>]) =>
      api.get<ExerciseListResponse>(url, { params }),
    { keepPreviousData: true, revalidateOnFocus: false }
  );

  const libraryExercises = useMemo(() => {
    if (!libData?.data) return [];
    if (libFilters.hasVideoOnly) {
      return libData.data.filter((ex) => Boolean(ex.videoUrl && ex.videoUrl.trim()));
    }
    return libData.data;
  }, [libData, libFilters.hasVideoOnly]);

  const totalLibPages = libData?.totalPages || 1;
  const totalLibCount = libData?.total || 0;

  // Điều hướng khoảng thời gian
  const handlePrevPeriod = () => {
    const base = new Date(startDate);
    const days = viewMode === "1week" ? 7 : viewMode === "4weeks" ? 28 : 14;
    base.setDate(base.getDate() - days);
    setStartDate(base.toISOString().slice(0, 10));
  };

  const handleNextPeriod = () => {
    const base = new Date(startDate);
    const days = viewMode === "1week" ? 7 : viewMode === "4weeks" ? 28 : 14;
    base.setDate(base.getDate() + days);
    setStartDate(base.toISOString().slice(0, 10));
  };

  const handleToday = () => {
    const now = new Date();
    const day = now.getDay();
    const diff = now.getDate() - day + (day === 0 ? -6 : 1);
    const monday = new Date(now.setDate(diff));
    setStartDate(monday.toISOString().slice(0, 10));
  };

  const showToast = (message: string) => {
    setToastMessage(message);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Mở modal hướng dẫn bài tập
  const handleOpenExerciseGuide = async (
    name: string,
    category: string,
    note?: string
  ) => {
    setActiveGuideName(name);
    try {
      const res = await api.get<{ data: ExerciseItem[] }>("/exercises", {
        params: { search: name, isCustom: "false", limit: 1 },
      });
      if (res.data && res.data.length > 0) {
        setGuideExercise(res.data[0]);
      } else {
        setGuideExercise({
          id: "temp",
          name,
          muscle_group: category,
          equipment: null,
          level: "Mới bắt đầu",
          videoUrl: null,
          instruction: note || "Thực hiện đúng biên độ động tác và siết chặt cơ bắp.",
          isCustom: false,
          acc_id: null,
        });
      }
      setIsGuideOpen(true);
    } catch {
      setGuideExercise({
        id: "temp",
        name,
        muscle_group: category,
        equipment: null,
        level: "Mới bắt đầu",
        videoUrl: null,
        instruction: note || "Thực hiện đúng biên độ động tác và siết chặt cơ bắp.",
        isCustom: false,
        acc_id: null,
      });
      setIsGuideOpen(true);
    } finally {
      setActiveGuideName(null);
    }
  };

  // Ca tập đang được chọn
  const selectedSession =
    sessions.find((s) => s.id === selectedSessionId) || sessions[0] || null;

  const completedCount = sessions.filter((s) => s.status === "COMPLETED").length;
  const scheduledCount = sessions.filter((s) => s.status === "SCHEDULED").length;

  return (
    <div className="min-h-screen bg-[#070b13] pb-24 text-zinc-100 antialiased relative">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-24 left-1/2 -translate-x-1/2 bg-emerald-500 text-slate-950 font-bold px-6 py-3 rounded-full shadow-lg shadow-emerald-500/20 z-50 flex items-center gap-2 animate-bounce">
          <CheckCircle className="w-5 h-5" />
          <span>{toastMessage}</span>
        </div>
      )}

      <div className="max-w-7xl mx-auto py-6 px-4 space-y-6">
        {/* ========================================================= */}
        {/* TOP BAR: TIÊU ĐỀ & 3 TAB CHUYỂN ĐỔI CHẾ ĐỘ XEM */}
        {/* ========================================================= */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-zinc-800/80 pb-5">
          <div>
            <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-2.5">
              <span>Lịch trình & Luyện tập</span>
              {activePlan && (
                <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/25">
                  {activePlan.name}
                </span>
              )}
            </h1>
            <p className="text-xs text-zinc-400 mt-1">
              Thời khóa biểu luyện tập cùng Huấn luyện viên, giáo án rèn luyện và thư viện bài tập toàn diện
            </p>
          </div>

          {/* 3 Tab Switcher */}
          <div className="flex items-center gap-1.5 bg-zinc-900/90 border border-zinc-800 p-1 rounded-2xl shrink-0 self-start md:self-auto overflow-x-auto max-w-full">
            <button
              type="button"
              onClick={() => setActiveTab("calendar")}
              className={cn(
                "flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap",
                activeTab === "calendar"
                  ? "bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20 font-black"
                  : "text-zinc-400 hover:text-white"
              )}
            >
              <CalendarDays className="size-4" />
              <span>Bàn cờ lịch trình</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("details")}
              className={cn(
                "flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap",
                activeTab === "details"
                  ? "bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20 font-black"
                  : "text-zinc-400 hover:text-white"
              )}
            >
              <Dumbbell className="size-4" />
              <span>Chi tiết ca tập</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("library")}
              className={cn(
                "flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap",
                activeTab === "library"
                  ? "bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20 font-black"
                  : "text-zinc-400 hover:text-white"
              )}
            >
              <BookOpen className="size-4" />
              <span>Thư viện bài tập</span>
            </button>
          </div>
        </div>

        {/* ========================================================= */}
        {/* CARDS CHỈ SỐ TIẾN ĐỘ & THÔNG TIN GÓI PT (DÀNH CHO LỊCH/CA TẬP) */}
        {/* ========================================================= */}
        {activeTab !== "library" && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-[#0a101d] border border-zinc-800/80 rounded-2xl p-4 space-y-1">
              <span className="text-[10px] uppercase font-bold text-zinc-500 tracking-wider">
                Buổi đã hoàn thành
              </span>
              <p className="text-2xl font-black text-white font-mono">
                {completedCount} <span className="text-xs font-normal text-zinc-400">buổi</span>
              </p>
              <span className="text-[10px] text-emerald-400 flex items-center gap-1">
                <CheckCircle className="size-3" /> Đã xác nhận hoàn thành
              </span>
            </div>

            <div className="bg-[#0a101d] border border-zinc-800/80 rounded-2xl p-4 space-y-1">
              <span className="text-[10px] uppercase font-bold text-zinc-500 tracking-wider">
                Buổi sắp diễn ra
              </span>
              <p className="text-2xl font-black text-cyan-400 font-mono">
                {scheduledCount} <span className="text-xs font-normal text-zinc-400">buổi</span>
              </p>
              <span className="text-[10px] text-zinc-400 flex items-center gap-1">
                <Clock className="size-3 text-cyan-400" /> Sắp tới trong lịch
              </span>
            </div>

            <div className="bg-[#0a101d] border border-zinc-800/80 rounded-2xl p-4 space-y-1">
              <span className="text-[10px] uppercase font-bold text-zinc-500 tracking-wider">
                Gói PT của bạn
              </span>
              <p className="text-base font-bold text-white truncate">
                {ptPackage?.packageName || "Gói Huấn luyện viên"}
              </p>
              <span className="text-[10px] text-amber-400 flex items-center gap-1 font-mono">
                Còn {ptPackage?.remainingSessions ?? 0}/{ptPackage?.totalSessions ?? 0} buổi
              </span>
            </div>

            <div className="bg-[#0a101d] border border-zinc-800/80 rounded-2xl p-4 space-y-1">
              <span className="text-[10px] uppercase font-bold text-zinc-500 tracking-wider">
                Huấn luyện viên phụ trách
              </span>
              <p className="text-base font-bold text-white truncate">
                {ptPackage?.trainerName || selectedSession?.trainerName || "HLV OmniGym"}
              </p>
              <span className="text-[10px] text-zinc-400 flex items-center gap-1">
                <User className="size-3 text-emerald-400" /> Đồng hành cá nhân hóa
              </span>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 1: BÀN CỜ LỊCH TRÌNH (CALENDAR TAB) */}
        {/* ========================================================= */}
        {activeTab === "calendar" && (
          <div className="space-y-6">
            {loading ? (
              <div className="h-96 flex flex-col items-center justify-center gap-3 border border-zinc-800/80 rounded-2xl bg-[#0a101d]">
                <Loader2 className="size-8 text-emerald-500 animate-spin" />
                <p className="text-xs text-zinc-400 font-semibold tracking-wider uppercase">
                  Đang tải lịch trình tập luyện...
                </p>
              </div>
            ) : (
              <CustomerScheduleCalendar
                sessions={sessions}
                availabilities={availabilities}
                startDate={startDate}
                endDate={endDate}
                viewMode={viewMode}
                onChangeViewMode={(mode) => setViewMode(mode)}
                onPrevPeriod={handlePrevPeriod}
                onNextPeriod={handleNextPeriod}
                onToday={handleToday}
                selectedSessionId={selectedSessionId}
                onSelectSession={(session) => {
                  setSelectedSessionId(session.id);
                  setModalSession(session);
                  setSessionDetailModalOpen(true);
                }}
              />
            )}
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 2: CHI TIẾT CA TẬP (DETAILS TAB) */}
        {/* ========================================================= */}
        {activeTab === "details" && (
          <div className="grid lg:grid-cols-12 gap-8">
            {/* Cột trái: Danh sách các buổi tập (4 cột) */}
            <div className="lg:col-span-4 space-y-4">
              <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-widest pl-1">
                Danh sách ca tập
              </h3>

              {sessions.length === 0 ? (
                <div className="p-6 text-center border border-dashed border-zinc-800 rounded-2xl bg-zinc-900/20 text-zinc-400 text-xs">
                  Chưa có ca tập nào được xếp trong khoảng thời gian này.
                </div>
              ) : (
                <div className="space-y-3">
                  {sessions.map((s) => (
                    <div
                      key={s.id}
                      onClick={() => setSelectedSessionId(s.id)}
                      className={cn(
                        "border rounded-2xl p-4 cursor-pointer transition-all duration-200 flex justify-between items-center",
                        selectedSessionId === s.id
                          ? "bg-[#121c32] border-emerald-500/50 shadow-lg ring-1 ring-emerald-500/30"
                          : "bg-[#0c1424]/50 border-zinc-800/60 hover:bg-[#121c32]/35"
                      )}
                    >
                      <div className="space-y-1 min-w-0 pr-2">
                        <span className="text-[9px] font-extrabold text-zinc-500 uppercase tracking-wider block font-mono">
                          {s.dayLabel} ({s.date})
                        </span>
                        <h4 className="font-bold text-white text-sm truncate leading-snug">
                          {s.planName}
                        </h4>
                        <span className="text-[10px] text-zinc-400 flex items-center gap-1.5 font-mono">
                          <Clock className="w-3.5 h-3.5 text-zinc-500" />
                          {s.startTime} – {s.endTime}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        {s.status === "COMPLETED" ? (
                          <span className="bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 px-2 py-0.5 rounded-full text-[9px] font-bold">
                            Đã xong
                          </span>
                        ) : s.status === "SCHEDULED" ? (
                          <span className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded-full text-[9px] font-bold">
                            Sắp tới
                          </span>
                        ) : (
                          <span className="bg-zinc-800/80 border border-zinc-700/50 text-zinc-400 px-2 py-0.5 rounded-full text-[9px] font-bold">
                            {s.status}
                          </span>
                        )}
                        <ChevronRight className="w-4 h-4 text-zinc-500" />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Cột phải: Chi tiết các bài tập trong ca tập được chọn (8 cột) */}
            <div className="lg:col-span-8">
              {selectedSession ? (
                <div className="rounded-3xl p-6 border border-[#1a2438] bg-[#0c1424]/60 space-y-6 shadow-md">
                  {/* Header ca tập */}
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-zinc-800/80 pb-5">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-0.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/25 text-[10px] font-bold rounded-md font-mono">
                          {selectedSession.dayLabel} · {selectedSession.date}
                        </span>
                        {selectedSession.status === "COMPLETED" ? (
                          <span className="px-2 py-0.5 bg-cyan-500/10 text-cyan-300 text-[10px] font-semibold rounded-md border border-cyan-500/20">
                            Đã hoàn thành
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-400 text-[10px] font-semibold rounded-md border border-emerald-500/20">
                            Sắp diễn ra
                          </span>
                        )}
                      </div>
                      <h2 className="text-xl font-black text-white mt-2">
                        {selectedSession.planName}
                      </h2>
                    </div>

                    <div className="text-left md:text-right font-mono text-xs text-zinc-400">
                      <p className="font-bold text-white">{selectedSession.startTime} – {selectedSession.endTime}</p>
                      <p className="text-[11px] text-zinc-400 mt-0.5">HLV: {selectedSession.trainerName}</p>
                    </div>
                  </div>

                  {/* Dặn dò của Huấn luyện viên nếu có */}
                  {selectedSession.sessionNotes && (
                    <div className="p-3.5 rounded-xl border border-amber-500/25 bg-amber-500/5 text-xs text-amber-300 flex items-start gap-2.5">
                      <Info className="size-4 text-amber-400 shrink-0 mt-0.5" />
                      <div>
                        <span className="font-bold block">Lời dặn của Huấn luyện viên:</span>
                        <p className="text-zinc-300 mt-0.5 leading-relaxed">{selectedSession.sessionNotes}</p>
                      </div>
                    </div>
                  )}

                  {/* Danh sách bài tập */}
                  <div className="space-y-4">
                    <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-widest">
                      Bài tập trong buổi ({selectedSession.exercises.length} bài)
                    </h3>

                    {selectedSession.exercises.length === 0 ? (
                      <div className="p-8 text-center border border-zinc-800 rounded-2xl bg-zinc-900/30 text-zinc-400 text-xs">
                        Huấn luyện viên chưa cấu hình chi tiết bài tập cho ca tập này.
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {selectedSession.exercises.map((ex, idx) => (
                          <div
                            key={ex.id || idx}
                            className="bg-[#0f172a]/70 border border-zinc-800/80 rounded-2xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:border-zinc-700 transition"
                          >
                            <div className="flex items-start gap-3 min-w-0 flex-1">
                              <span className="size-7 rounded-lg bg-zinc-800 text-zinc-300 font-mono font-bold text-xs flex items-center justify-center shrink-0">
                                {idx + 1}
                              </span>
                              <div className="space-y-1 min-w-0">
                                <div className="flex items-center gap-2">
                                  <h4 className="font-bold text-white text-sm truncate">
                                    {ex.name}
                                  </h4>
                                  <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-400 text-[9px] font-bold rounded">
                                    {ex.muscleGroup}
                                  </span>
                                </div>
                                <div className="flex items-center gap-3 text-xs text-zinc-400 font-mono">
                                  <span>{ex.sets} hiệp × {ex.reps} lần</span>
                                  {ex.weightKg && <span>· Mức tạ: {ex.weightKg} kg</span>}
                                  <span>· Nghỉ: {ex.restSeconds || 60}s</span>
                                </div>
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={() => handleOpenExerciseGuide(ex.name, ex.muscleGroup)}
                              disabled={activeGuideName === ex.name}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-zinc-700 bg-zinc-800/60 hover:bg-zinc-700 text-xs font-semibold text-emerald-400 hover:text-emerald-300 transition shrink-0 cursor-pointer"
                            >
                              {activeGuideName === ex.name ? (
                                <Loader2 className="size-3.5 animate-spin text-emerald-400" />
                              ) : (
                                <Video className="size-3.5" />
                              )}
                              <span>Xem kỹ thuật</span>
                            </button>
                          </div>
                        ))}
                      </div>
                    )}

                    {selectedSession.status === "SCHEDULED" && (
                      <div className="pt-4 border-t border-zinc-800 flex justify-end">
                        <button
                          type="button"
                          onClick={() => showToast(`Đã sẵn sàng cho buổi tập "${selectedSession.planName}"!`)}
                          className="px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs rounded-xl transition cursor-pointer shadow-sm shadow-emerald-500/20"
                        >
                          Sẵn sàng tập luyện
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="h-96 flex flex-col items-center justify-center border border-zinc-800 rounded-3xl bg-[#0c1424]/40 text-zinc-400 text-xs">
                  Vui lòng chọn một ca tập bên danh sách để xem chi tiết bài tập.
                </div>
              )}
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 3: THƯ VIỆN BÀI TẬP RIÊNG BIỆT (EXERCISE LIBRARY TAB) */}
        {/* ========================================================= */}
        {activeTab === "library" && (
          <div className="space-y-6">
            {/* Banner giới thiệu Thư viện bài tập */}
            <div className="rounded-3xl overflow-hidden bg-gradient-to-r from-[#0c1424] via-[#121c32]/90 to-[#070b13] border border-[#1a2438] p-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-2">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-bold tracking-wide">
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>Kho tri thức bài tập chuẩn OmniGym</span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                    Tra cứu kỹ thuật bài tập & Video thị phạm
                  </h2>
                  <p className="text-xs text-zinc-400 max-w-2xl leading-relaxed">
                    Xem hướng dẫn tư thế chuẩn, nhịp thở đúng và các lưu ý an toàn từ các chuyên gia thể hình hàng đầu.
                  </p>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <div className="p-3 rounded-xl bg-[#0a0f1d]/80 border border-[#1a2438] text-center min-w-[110px]">
                    <span className="text-[10px] text-zinc-500 block uppercase font-bold">Tổng bài tập</span>
                    <span className="text-lg font-bold text-white font-mono mt-0.5 block">{totalLibCount}</span>
                  </div>
                  <div className="p-3 rounded-xl bg-[#0a0f1d]/80 border border-[#1a2438] text-center min-w-[110px]">
                    <span className="text-[10px] text-zinc-500 block uppercase font-bold">Có video</span>
                    <span className="text-lg font-bold text-emerald-400 font-mono mt-0.5 block">{libData?.withVideoCount ?? 0}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Thanh lọc bài tập */}
            <ExerciseFilterBar
              filters={libFilters}
              onFilterChange={(newF) => {
                setLibFilters(newF);
                setLibPage(1);
              }}
              onReset={() => {
                setLibFilters({
                  search: "",
                  muscle_group: "Tất cả",
                  equipment: "Tất cả",
                  level: "Tất cả",
                  hasVideoOnly: false,
                });
                setLibPage(1);
              }}
            />

            {/* Lưới bài tập */}
            <div>
              {libLoading && !libData ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                  {Array.from({ length: 8 }).map((_, idx) => (
                    <ExerciseCardSkeleton key={idx} />
                  ))}
                </div>
              ) : libError ? (
                <div className="rounded-3xl bg-[#0c1424]/60 border border-rose-500/20 p-12 text-center space-y-4">
                  <div className="w-12 h-12 rounded-full bg-rose-500/10 text-rose-400 flex items-center justify-center mx-auto">
                    <Inbox className="w-6 h-6" />
                  </div>
                  <p className="text-sm font-semibold text-rose-300">
                    Không thể tải dữ liệu bài tập lúc này. Vui lòng thử lại sau.
                  </p>
                </div>
              ) : libraryExercises.length === 0 ? (
                <div className="rounded-3xl bg-[#0c1424]/60 border border-zinc-800/80 p-12 text-center space-y-3">
                  <div className="w-12 h-12 rounded-full bg-zinc-800 text-zinc-500 flex items-center justify-center mx-auto">
                    <Search className="w-6 h-6" />
                  </div>
                  <h3 className="text-base font-bold text-white">Không tìm thấy bài tập nào</h3>
                  <p className="text-xs text-zinc-400 max-w-sm mx-auto">
                    Thử thay đổi từ khóa tìm kiếm hoặc đặt lại các bộ lọc nhóm cơ, dụng cụ và độ khó.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                  {libraryExercises.map((ex) => (
                    <ExerciseCard
                      key={ex.id}
                      exercise={ex}
                      onQuickView={(target) => {
                        setGuideExercise(target);
                        setIsGuideOpen(true);
                      }}
                    />
                  ))}
                </div>
              )}

              {/* Phân trang */}
              {totalLibPages > 1 && (
                <div className="flex items-center justify-between border-t border-zinc-800/80 pt-6 mt-8">
                  <span className="text-xs text-zinc-400">
                    Trang <strong>{libPage}</strong> trên <strong>{totalLibPages}</strong> ({totalLibCount} bài tập)
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setLibPage((p) => Math.max(1, p - 1))}
                      disabled={libPage <= 1}
                      className="px-3 py-1.5 rounded-xl border border-zinc-800 bg-zinc-900 text-xs font-semibold text-zinc-300 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-zinc-800 transition cursor-pointer flex items-center gap-1"
                    >
                      <ChevronLeft className="size-4" /> Trước
                    </button>
                    <button
                      type="button"
                      onClick={() => setLibPage((p) => Math.min(totalLibPages, p + 1))}
                      disabled={libPage >= totalLibPages}
                      className="px-3 py-1.5 rounded-xl border border-zinc-800 bg-zinc-900 text-xs font-semibold text-zinc-300 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-zinc-800 transition cursor-pointer flex items-center gap-1"
                    >
                      Sau <ChevronRight className="size-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* ========================================================= */}
      {/* MODAL CHI TIẾT CA TẬP KHI BẤM TỪ BÀN CỜ LỊCH */}
      {/* ========================================================= */}
      {sessionDetailModalOpen && modalSession && (
        <div
          className="fixed inset-0 bg-black/70 backdrop-blur-xs z-50 flex items-center justify-center p-4"
          onClick={() => setSessionDetailModalOpen(false)}
        >
          <div
            className="bg-[#0b1322] border border-zinc-700 rounded-3xl max-w-lg w-full max-h-[85vh] flex flex-col overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header Modal */}
            <div className="p-5 border-b border-zinc-800 flex items-start justify-between bg-zinc-900/40">
              <div>
                <span className="text-[10px] font-mono font-bold text-emerald-400 uppercase tracking-wider block">
                  {modalSession.dayLabel} · {modalSession.date}
                </span>
                <h3 className="text-lg font-black text-white mt-1">
                  {modalSession.planName}
                </h3>
                <p className="text-xs text-zinc-400 font-mono mt-0.5">
                  Khung giờ: {modalSession.startTime} – {modalSession.endTime}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSessionDetailModalOpen(false)}
                className="text-zinc-400 hover:text-white p-1 rounded-lg hover:bg-zinc-800 text-sm cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Body Modal */}
            <div className="p-5 overflow-y-auto space-y-4">
              {/* Thông tin HLV & Gói */}
              <div className="flex items-center justify-between p-3 rounded-xl bg-zinc-900/60 border border-zinc-800 text-xs">
                <div className="flex items-center gap-2">
                  <Avatar name={modalSession.trainerName} className="size-7" />
                  <div>
                    <span className="text-zinc-400 text-[10px] block">Huấn luyện viên</span>
                    <span className="font-bold text-white">{modalSession.trainerName}</span>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-zinc-400 text-[10px] block">Gói tập</span>
                  <span className="font-bold text-emerald-400">{modalSession.packageName}</span>
                </div>
              </div>

              {/* Lời dặn */}
              {modalSession.sessionNotes && (
                <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-xl text-xs text-amber-300">
                  <strong>Dặn dò:</strong> {modalSession.sessionNotes}
                </div>
              )}

              {/* Danh sách bài tập */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-wider">
                  Danh sách bài tập ({modalSession.exercises.length})
                </h4>
                {modalSession.exercises.map((ex, i) => (
                  <div
                    key={ex.id || i}
                    className="p-3 rounded-xl bg-zinc-900/40 border border-zinc-800/80 flex items-center justify-between text-xs"
                  >
                    <div>
                      <p className="font-bold text-white">{ex.name}</p>
                      <p className="text-[10px] text-zinc-400 font-mono mt-0.5">
                        {ex.sets} hiệp × {ex.reps} {ex.weightKg ? `· ${ex.weightKg}kg` : ""}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleOpenExerciseGuide(ex.name, ex.muscleGroup)}
                      className="text-emerald-400 text-xs font-semibold hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <Video className="size-3" />
                      <span>Xem video</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Footer Modal */}
            <div className="p-4 border-t border-zinc-800 flex justify-end gap-2 bg-zinc-900/30">
              <button
                type="button"
                onClick={() => setSessionDetailModalOpen(false)}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-zinc-800 hover:bg-zinc-700 text-white transition cursor-pointer"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal xem chi tiết kỹ thuật bài tập */}
      <ExerciseDetailModal
        exercise={guideExercise}
        isOpen={isGuideOpen}
        onClose={() => setIsGuideOpen(false)}
      />
    </div>
  );
}
