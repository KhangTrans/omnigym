"use client";

import React, { useState, useMemo, useEffect } from "react";
import useSWR from "swr";
import {
  Clock,
  CheckCircle,
  User,
  Video,
  Loader2,
  Dumbbell,
  X,
  Flame,
} from "lucide-react";
import { api } from "@/lib/api-client";
import { Avatar } from "@/components/ops/kit";
import {
  ExerciseItem,
  ExerciseDetailModal,
} from "@/components/client/exercises";
import {
  CustomerScheduleCalendar,
  CustomerScheduleSession,
  CustomerAvailabilitySlot,
  ScheduledExercise,
} from "@/components/client/schedule";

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

function formatLocalDate(d: Date): string {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

// Helper tạo danh sách hiệp tập chuẩn như bên giao diện Trainer
function getExerciseSets(ex: ScheduledExercise) {
  const count = ex.sets > 0 ? ex.sets : 3;
  let repsText = ex.reps?.trim() || "10 - 12";
  if (!repsText.toLowerCase().includes("rep")) {
    repsText = `${repsText} reps`;
  }
  const weightText =
    ex.weightKg && ex.weightKg > 0 ? `${ex.weightKg} kg` : "Tự do";

  return Array.from({ length: count }, (_, i) => ({
    set: i + 1,
    reps: repsText,
    weight: weightText,
  }));
}

function formatRestTime(seconds?: number): string {
  if (!seconds || seconds <= 0) return "60s";
  if (seconds < 60) return `${seconds}s`;
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return s > 0 ? `${m}p ${s}s` : `${m} phút`;
}

export default function ClientWorkoutsPage() {
  // Quản lý khoảng thời gian lịch
  const [viewMode, setViewMode] = useState<"1week" | "2weeks" | "4weeks">("1week");
  const [startDate, setStartDate] = useState<string>(() => {
    const now = new Date();
    const day = now.getDay();
    const diff = (day === 0 ? -6 : 1) - day;
    const monday = new Date(now);
    monday.setDate(now.getDate() + diff);
    return formatLocalDate(monday);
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

  // Khôi phục chế độ xem từ localStorage khi tải trang
  useEffect(() => {
    try {
      const saved = localStorage.getItem("omnigym_calendar_view_mode");
      if (saved === "1week" || saved === "2weeks" || saved === "4weeks") {
        setViewMode(saved);
      }
    } catch {}
  }, []);

  const handleChangeViewMode = (mode: "1week" | "2weeks" | "4weeks") => {
    setViewMode(mode);
    try {
      localStorage.setItem("omnigym_calendar_view_mode", mode);
    } catch {}
  };

  // =========================================================
  // GỌI API LỊCH TRÌNH CÁ NHÂN (UC-24) BẰNG SWR
  // =========================================================
  const { data: calendarRes, isLoading: loading } = useSWR(
    ["/api/workout-plans/my-calendar", startDate, viewMode],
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

  const handlePrevPeriod = () => {
    const base = new Date(startDate);
    const days = viewMode === "1week" ? 7 : viewMode === "4weeks" ? 28 : 14;
    base.setDate(base.getDate() - days);
    setStartDate(formatLocalDate(base));
  };

  const handleNextPeriod = () => {
    const base = new Date(startDate);
    const days = viewMode === "1week" ? 7 : viewMode === "4weeks" ? 28 : 14;
    base.setDate(base.getDate() + days);
    setStartDate(formatLocalDate(base));
  };

  const handleToday = () => {
    const now = new Date();
    const day = now.getDay();
    const diff = (day === 0 ? -6 : 1) - day;
    const monday = new Date(now);
    monday.setDate(now.getDate() + diff);
    setStartDate(formatLocalDate(monday));
  };

  // Mở modal hướng dẫn bài tập
  const handleOpenExerciseGuide = async (
    name: string,
    category: string,
    note?: string
  ) => {
    setActiveGuideName(name);
    try {
      const res = await api.get<{ data: ExerciseItem[] }>("/api/exercises", {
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

  const completedCount = sessions.filter((s) => s.status === "COMPLETED").length;
  const scheduledCount = sessions.filter((s) => s.status === "SCHEDULED").length;

  return (
    <div className="min-h-screen bg-[#070b13] pb-24 text-zinc-100 antialiased relative">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-24 left-1/2 -translate-x-1/2 bg-emerald-500 text-zinc-950 font-medium px-5 py-2.5 rounded-full shadow-lg z-50 flex items-center gap-2 text-xs animate-fade-in">
          <CheckCircle className="w-4 h-4" />
          <span>{toastMessage}</span>
        </div>
      )}

      <div className="max-w-7xl mx-auto py-6 px-4 space-y-6">
        {/* ========================================================= */}
        {/* TOP BAR: TIÊU ĐỀ TRANG */}
        {/* ========================================================= */}
        <div className="border-b border-zinc-800/80 pb-5">
          <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-2.5">
            <span>Lịch trình & Luyện tập</span>
            {activePlan && (
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/25">
                {activePlan.name}
              </span>
            )}
          </h1>
          <p className="text-xs text-zinc-400 mt-1">
            Thời khóa biểu luyện tập cùng Huấn luyện viên và kế hoạch rèn luyện cá nhân hóa
          </p>
        </div>

        {/* ========================================================= */}
        {/* CARDS CHỈ SỐ TIẾN ĐỘ & THÔNG TIN GÓI PT */}
        {/* ========================================================= */}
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
              {ptPackage?.trainerName || "HLV OmniGym"}
            </p>
            <span className="text-[10px] text-zinc-400 flex items-center gap-1">
              <User className="size-3 text-emerald-400" /> Đồng hành cá nhân hóa
            </span>
          </div>
        </div>

        {/* ========================================================= */}
        {/* BÀN CỜ LỊCH TRÌNH CHÍNH (CALENDAR) */}
        {/* ========================================================= */}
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
              onChangeViewMode={handleChangeViewMode}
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
      </div>

      {/* ========================================================= */}
      {/* MODAL CHI TIẾT CA TẬP KHI BẤM TỪ BÀN CỜ LỊCH */}
      {/* Thiết kế sang trọng chuẩn Trainer với bảng hiệp tập & video */}
      {/* ========================================================= */}
      {sessionDetailModalOpen && modalSession && (
        <div
          className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-150"
          onClick={() => setSessionDetailModalOpen(false)}
        >
          <div
            className="relative w-full max-w-4xl max-h-[90vh] flex flex-col rounded-3xl border border-zinc-800 bg-[#0c1424] shadow-2xl text-white overflow-hidden animate-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Nút đóng góc phải */}
            <button
              type="button"
              onClick={() => setSessionDetailModalOpen(false)}
              className="absolute right-4 top-4 rounded-xl p-2 text-zinc-400 hover:bg-zinc-800 hover:text-white z-10 transition cursor-pointer"
            >
              <X className="size-5" />
            </button>

            {/* Header Modal */}
            <div className="flex items-start gap-4 p-5 sm:p-6 border-b border-zinc-800/80 bg-zinc-900/40 shrink-0 pr-12">
              <div className="flex size-12 items-center justify-center rounded-2xl bg-cyan-500/15 text-cyan-400 border border-cyan-500/30 shrink-0">
                <Dumbbell className="size-6" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[10px] font-mono font-bold text-emerald-400 uppercase tracking-wider bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-md">
                    {modalSession.dayLabel} · {modalSession.date}
                  </span>
                  <span className="text-[10px] font-mono font-semibold text-cyan-300 bg-cyan-500/10 border border-cyan-500/20 px-2 py-0.5 rounded-md">
                    {modalSession.startTime} – {modalSession.endTime}
                  </span>

                </div>
                <h3 className="text-xl font-black text-white mt-1.5 tracking-tight">
                  {modalSession.planName}
                </h3>
              </div>
            </div>

            {/* Body Modal Cuộn Mượt Mà */}
            <div
              style={{ colorScheme: "dark" }}
              className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5 scrollbar-thin scrollbar-thumb-zinc-700 scrollbar-track-zinc-900/60"
            >
              {/* Card Thông tin Huấn luyện viên & Gói tập */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-zinc-900/60 border border-zinc-800">
                  <Avatar
                    name={modalSession.trainerName}
                    src={modalSession.trainer?.avatarUrl || undefined}
                    className="size-11 border-2 border-emerald-500/30 shrink-0 shadow-sm"
                  />
                  <div className="min-w-0">
                    <span className="text-zinc-400 text-[10px] uppercase font-bold tracking-wider block">
                      Huấn luyện viên phụ trách
                    </span>
                    <span className="font-bold text-white text-sm block truncate">
                      {modalSession.trainerName}
                    </span>
                    {modalSession.trainer?.phone && (
                      <span className="text-[11px] text-zinc-400 font-mono block">
                        {modalSession.trainer.phone}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between p-3.5 rounded-2xl bg-zinc-900/60 border border-zinc-800">
                  <div>
                    <span className="text-zinc-400 text-[10px] uppercase font-bold tracking-wider block">
                      Gói tập áp dụng
                    </span>
                    <span className="font-bold text-emerald-400 text-sm block truncate">
                      {modalSession.packageName}
                    </span>
                  </div>
                  <span className="text-[10px] text-emerald-400 font-medium bg-emerald-500/10 border border-emerald-500/20 px-2 py-1 rounded-lg">
                    Đồng hành 1:1
                  </span>
                </div>
              </div>

              {/* Lời dặn dò của Huấn luyện viên */}
              {modalSession.sessionNotes && (
                <div className="p-3.5 bg-amber-500/10 border border-amber-500/20 rounded-2xl text-xs text-amber-300 flex items-start gap-2.5">
                  <span className="font-bold uppercase tracking-wider text-[10px] bg-amber-500/20 text-amber-300 px-1.5 py-0.5 rounded border border-amber-500/30 shrink-0 mt-0.5">
                    Dặn dò
                  </span>
                  <span className="leading-relaxed flex-1">
                    {modalSession.sessionNotes}
                  </span>
                </div>
              )}

              {/* Danh sách bài tập (Lưới 2 cột phong cách Trainer) */}
              <div className="space-y-3.5">
                <div className="flex items-center justify-between px-0.5">
                  <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-wider flex items-center gap-2">
                    <span>Danh sách bài tập</span>
                    <span className="text-emerald-400 font-mono">
                      ({modalSession.exercises.length} bài)
                    </span>
                  </h4>
                  <span className="text-xs text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 rounded-full font-medium">
                    {modalSession.dayLabel}
                  </span>
                </div>

                {modalSession.exercises.length === 0 ? (
                  <div className="text-center py-10 px-4 rounded-2xl border border-dashed border-zinc-800 bg-zinc-900/30">
                    <Dumbbell className="size-8 mx-auto text-zinc-600 mb-2" />
                    <p className="text-xs text-zinc-400">
                      Chưa có danh mục bài tập chỉ định cho buổi tập này.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {modalSession.exercises.map((ex, idx) => (
                      <div
                        key={ex.id || idx}
                        className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-4 shadow-sm hover:border-zinc-700/80 transition-all flex flex-col justify-between"
                      >
                        <div>
                          {/* Header card bài tập */}
                          <div className="flex items-start justify-between gap-2 mb-2">
                            <div className="min-w-0 pr-1 flex-1">
                              <h5 className="font-bold text-white text-sm sm:text-base line-clamp-1">
                                {ex.name}
                              </h5>
                              <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
                                <span className="text-[11px] font-medium text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-md flex items-center gap-1">
                                  <Flame className="size-3 text-emerald-400" />
                                  <span>{ex.muscleGroup}</span>
                                </span>
                                {ex.equipment && (
                                  <span className="text-[11px] text-zinc-300 bg-zinc-800/80 px-2 py-0.5 rounded-md">
                                    {ex.equipment}
                                  </span>
                                )}
                              </div>
                            </div>

                            {/* Nút xem video hướng dẫn */}
                            <button
                              type="button"
                              onClick={() =>
                                handleOpenExerciseGuide(ex.name, ex.muscleGroup)
                              }
                              disabled={activeGuideName === ex.name}
                              className="shrink-0 flex items-center gap-1.5 text-xs font-semibold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 hover:bg-emerald-500/20 px-2.5 py-1.5 rounded-xl transition-all cursor-pointer"
                            >
                              <Video className="size-3.5" />
                              <span>Xem video</span>
                            </button>
                          </div>

                          {/* Dòng tóm tắt thông số tập */}
                          <div className="flex items-center gap-2 text-xs text-zinc-400 my-2.5 pt-1.5 border-t border-zinc-800/60 flex-wrap">
                            <span className="font-medium text-white">
                              {ex.sets} hiệp
                            </span>
                            <span>•</span>
                            <span>{ex.reps} reps</span>
                            <span>•</span>
                            <span>Nghỉ: {formatRestTime(ex.restSeconds)}</span>
                          </div>

                          {/* Bảng chi tiết từng hiệp chuẩn như bên Trainer */}
                          <div className="mt-2.5 overflow-hidden rounded-xl border border-zinc-800/80 bg-zinc-950/70">
                            <table className="w-full text-xs">
                              <thead>
                                <tr className="border-b border-zinc-800/80 bg-zinc-900/60 text-zinc-400 font-medium">
                                  <th className="py-2 px-3 text-left">Hiệp</th>
                                  <th className="py-2 px-3 text-center">
                                    Lần lặp (reps)
                                  </th>
                                  <th className="py-2 px-3 text-right">
                                    Mức tạ đề xuất
                                  </th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-zinc-800/50">
                                {getExerciseSets(ex).map((s) => (
                                  <tr
                                    key={s.set}
                                    className="hover:bg-zinc-900/30 transition-colors"
                                  >
                                    <td className="py-2 px-3 font-semibold text-white">
                                      Hiệp {s.set}
                                    </td>
                                    <td className="py-2 px-3 text-center text-zinc-300">
                                      {s.reps}
                                    </td>
                                    <td className="py-2 px-3 text-right font-semibold text-emerald-400">
                                      {s.weight}
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Footer Modal */}
            <div className="p-4 sm:px-6 border-t border-zinc-800 flex justify-end gap-2 bg-zinc-900/40 shrink-0">
              <button
                type="button"
                onClick={() => setSessionDetailModalOpen(false)}
                className="px-5 py-2.5 rounded-xl text-xs font-bold bg-zinc-800 hover:bg-zinc-700 text-white transition cursor-pointer shadow-sm"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal xem video kỹ thuật bài tập */}
      <ExerciseDetailModal
        exercise={guideExercise}
        isOpen={isGuideOpen}
        onClose={() => setIsGuideOpen(false)}
      />
    </div>
  );
}
