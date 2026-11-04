"use client";

import React, { useState, useEffect, useMemo } from "react";
import useSWR from "swr";
import {
  Play,
  Pause,
  CheckCircle2,
  Clock,
  Dumbbell,
  Flame,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { toast } from "@/lib/toast";
import { ButtonLink, OPage, Panel } from "@/components/ops/kit";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api-client";
import { cn } from "@/lib/utils";
import { useId } from "../useId";
import { LiveSessionData, LiveExerciseItem, SetRow } from "./live-session-types";
import { LiveExerciseSetTable } from "./LiveExerciseSetTable";

export function TrainerLiveSession() {
  const id = useId();

  // Fetch real live session status via SWR
  const { data: res, error, isLoading, mutate } = useSWR<{ data: LiveSessionData } | LiveSessionData>(
    id ? `/api/workout-plans/sessions/${id}/live-status` : null,
    (url: string) => api.get(url),
    { refreshInterval: 5000 }
  );

  const sessionData = useMemo(() => {
    if (!res) return null;
    return (res && "data" in res && res.data ? res.data : res) as LiveSessionData;
  }, [res]);

  const [activeExerciseIndex, setActiveExerciseIndex] = useState(0);
  const [setsMap, setSetsMap] = useState<Record<string, SetRow[]>>({});
  const [isTogglingTimer, setIsTogglingTimer] = useState(false);
  const [isStartingLive, setIsStartingLive] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  const exercises = sessionData?.exercises || [];
  const activeExercise: LiveExerciseItem | null =
    exercises[activeExerciseIndex] || exercises[0] || null;

  // Initialize interactive sets for each exercise
  useEffect(() => {
    if (!exercises.length) return;

    setSetsMap((prev) => {
      const next = { ...prev };
      let changed = false;

      exercises.forEach((ex) => {
        if (!next[ex.exerciseId] || next[ex.exerciseId].length === 0) {
          changed = true;
          const targetSets = ex.targetSets > 0 ? ex.targetSets : 3;
          let parsedReps = parseInt(ex.targetReps) || 10;
          if (parsedReps <= 0) parsedReps = 10;

          next[ex.exerciseId] = Array.from({ length: targetSets }, () => ({
            reps: parsedReps,
            weight: ex.targetWeightKg > 0 ? ex.targetWeightKg : 20,
            rpe: 7,
            done: false,
          }));
        }
      });

      return changed ? next : prev;
    });
  }, [exercises]);

  // Resilient Stopwatch: calculates based on base elapsed + real-time elapsed delta
  useEffect(() => {
    if (!sessionData?.isLive || !sessionData?.startedAt) {
      setElapsedSeconds(0);
      return;
    }

    if (sessionData.isPaused) {
      setElapsedSeconds(sessionData.elapsedSeconds || 0);
      return;
    }

    const baseElapsed = sessionData.elapsedSeconds || 0;
    const fetchTimestamp = Date.now();
    setElapsedSeconds(baseElapsed);

    const interval = setInterval(() => {
      const deltaSeconds = Math.floor((Date.now() - fetchTimestamp) / 1000);
      setElapsedSeconds(baseElapsed + deltaSeconds);
    }, 1000);

    return () => clearInterval(interval);
  }, [
    sessionData?.isLive,
    sessionData?.startedAt,
    sessionData?.isPaused,
    sessionData?.elapsedSeconds,
  ]);

  // Formatting stopwatch display
  const mm = String(Math.floor(elapsedSeconds / 60)).padStart(2, "0");
  const ss = String(elapsedSeconds % 60).padStart(2, "0");

  // Calculate volume and set progress
  const allSetRows = useMemo(() => {
    return Object.values(setsMap).flat();
  }, [setsMap]);

  const doneCount = allSetRows.filter((s) => s.done).length;
  const totalSetsCount = allSetRows.length;
  const totalVolumeKg = allSetRows
    .filter((s) => s.done)
    .reduce((acc, s) => acc + s.reps * s.weight, 0);

  // Update specific set row
  const updateSetRow = (
    exerciseId: string,
    setIndex: number,
    patch: Partial<SetRow>
  ) => {
    setSetsMap((prev) => {
      const currentList = prev[exerciseId] || [];
      const updatedList = currentList.map((row, idx) =>
        idx === setIndex ? { ...row, ...patch } : row
      );
      return { ...prev, [exerciseId]: updatedList };
    });
  };

  // Toggle Pause / Resume Stopwatch Timer (AF-1)
  const handleToggleTimer = async () => {
    if (!id || isTogglingTimer) return;
    setIsTogglingTimer(true);
    try {
      const res = await api.post(`/api/workout-plans/sessions/${id}/pause-timer`);
      const updated = res && "data" in res && res.data ? res.data : res;
      mutate(updated, false);
      toast.success(
        updated.isPaused
          ? "Đã tạm dừng đồng hồ bấm giờ."
          : "Đã tiếp tục đồng hồ bấm giờ."
      );
    } catch (err: any) {
      const msg =
        err?.message ||
        err?.data?.message ||
        "Không thể cập nhật trạng thái đồng hồ bấm giờ.";
      toast.error(msg);
    } finally {
      setIsTogglingTimer(false);
    }
  };

  // Start live session if accessed directly before starting
  const handleStartLive = async () => {
    if (!id || isStartingLive) return;
    setIsStartingLive(true);
    try {
      const res = await api.post(`/api/workout-plans/sessions/${id}/start-live`);
      const payload = res && "data" in res && res.data ? res.data : res;
      mutate(payload, false);
      toast.success("Đã bắt đầu buổi tập trực tiếp thành công!");
    } catch (err: any) {
      const msg =
        err?.message ||
        err?.data?.message ||
        "Không thể bắt đầu ca tập trực tiếp lúc này.";
      toast.error(msg);
    } finally {
      setIsStartingLive(false);
    }
  };

  if (isLoading && !sessionData) {
    return (
      <OPage
        area="trainer"
        title="Đang tải phiên tập trực tiếp..."
        parent={{ label: "Lịch làm việc", to: "/trainer/calendar" }}
      >
        <div className="flex flex-col items-center justify-center py-24 text-zinc-400 gap-3">
          <Loader2 className="size-8 animate-spin text-emerald-400" />
          <p className="text-sm">Đang đồng bộ dữ liệu buổi tập với máy chủ...</p>
        </div>
      </OPage>
    );
  }

  if (error || !sessionData) {
    return (
      <OPage
        area="trainer"
        title="Không tìm thấy ca tập"
        parent={{ label: "Lịch làm việc", to: "/trainer/calendar" }}
      >
        <Panel className="p-8 text-center text-zinc-300">
          <AlertCircle className="size-10 text-rose-400 mx-auto mb-3" />
          <h3 className="text-lg font-bold text-white mb-1">
            Không thể tải thông tin ca tập
          </h3>
          <p className="text-xs text-zinc-400 mb-6">
            Ca tập có thể không tồn tại hoặc bạn không có quyền truy cập ca tập này.
          </p>
          <ButtonLink to="/trainer/calendar" variant="outline">
            Quay lại Lịch làm việc
          </ButtonLink>
        </Panel>
      </OPage>
    );
  }

  const isLive = sessionData.isLive;
  const isPaused = sessionData.isPaused;
  const currentSets = activeExercise ? setsMap[activeExercise.exerciseId] || [] : [];

  return (
    <OPage
      area="trainer"
      title={`Theo dõi trực tiếp: ${sessionData.customerName}`}
      parent={{ label: "Lịch làm việc", to: "/trainer/calendar" }}
      actions={
        <div className="flex items-center gap-2">
          {isLive ? (
            <>
              <Button
                variant={isPaused ? "default" : "outline"}
                onClick={handleToggleTimer}
                disabled={isTogglingTimer}
                className={cn(
                  "cursor-pointer text-xs font-semibold gap-1.5",
                  isPaused
                    ? "bg-emerald-500 text-zinc-950 hover:bg-emerald-400 font-bold"
                    : "border-white/10 hover:bg-white/[0.06] text-zinc-200"
                )}
              >
                {isTogglingTimer ? (
                  <Loader2 className="size-3.5 animate-spin" />
                ) : isPaused ? (
                  <>
                    <Play className="size-3.5 fill-current" />
                    <span>Tiếp tục</span>
                  </>
                ) : (
                  <>
                    <Pause className="size-3.5" />
                    <span>Tạm dừng</span>
                  </>
                )}
              </Button>

              <ButtonLink
                to={`/trainer/sessions/${sessionData.sessionId}/verify`}
                className="bg-amber-500 font-bold text-zinc-950 hover:bg-amber-400 text-xs shadow-md"
              >
                Kết thúc buổi tập
              </ButtonLink>
            </>
          ) : (
            <Button
              onClick={handleStartLive}
              disabled={isStartingLive}
              className="bg-emerald-500 font-bold text-zinc-950 hover:bg-emerald-400 text-xs shadow-md cursor-pointer gap-1.5"
            >
              {isStartingLive ? (
                <Loader2 className="size-3.5 animate-spin" />
              ) : (
                <>
                  <Play className="size-3.5 fill-current" />
                  <span>Bắt đầu buổi tập</span>
                </>
              )}
            </Button>
          )}
        </div>
      }
    >
      {/* KPI METRIC CARDS */}
      <div className="grid gap-3 sm:gap-4 grid-cols-2 lg:grid-cols-4">
        {/* Stopwatch Card */}
        <Panel className="text-center p-4 border border-white/[0.08] bg-[#0c1424]">
          <div className="flex items-center justify-center gap-1.5 text-[11px] uppercase font-bold text-zinc-400 mb-1">
            <Clock className="size-3.5 text-emerald-400" />
            <span>Thời gian tập</span>
          </div>
          <p className="font-mono text-3xl font-black text-white tracking-tight">
            {mm}:{ss}
          </p>
          <p className="text-[11px] text-zinc-400 mt-1">
            {isPaused ? (
              <span className="text-amber-400 font-semibold">Tạm dừng</span>
            ) : isLive ? (
              <span className="text-emerald-400 font-semibold">Đang tính giờ</span>
            ) : (
              "Chưa bắt đầu"
            )}
          </p>
        </Panel>

        {/* Set Progress Card */}
        <Panel className="text-center p-4 border border-white/[0.08] bg-[#0c1424]">
          <div className="flex items-center justify-center gap-1.5 text-[11px] uppercase font-bold text-zinc-400 mb-1">
            <CheckCircle2 className="size-3.5 text-emerald-400" />
            <span>Tiến độ hiệp</span>
          </div>
          <p className="font-mono text-3xl font-black text-emerald-400 tracking-tight">
            {doneCount}/{totalSetsCount}
          </p>
          <p className="text-[11px] text-zinc-400 mt-1">
            {totalSetsCount > 0
              ? `${Math.round((doneCount / totalSetsCount) * 100)}% hoàn thành`
              : "0% hoàn thành"}
          </p>
        </Panel>

        {/* Total Volume Card */}
        <Panel className="text-center p-4 border border-white/[0.08] bg-[#0c1424]">
          <div className="flex items-center justify-center gap-1.5 text-[11px] uppercase font-bold text-cyan-400 mb-1">
            <Flame className="size-3.5 text-cyan-400" />
            <span>Khối lượng tạ</span>
          </div>
          <p className="font-mono text-3xl font-black text-cyan-400 tracking-tight">
            {totalVolumeKg.toLocaleString("en-US")} <span className="text-sm font-normal text-zinc-400">kg</span>
          </p>
          <p className="text-[11px] text-zinc-400 mt-1">Tổng mức tạ đã hoàn tất</p>
        </Panel>

        {/* Current Exercise Card */}
        <Panel className="text-center p-4 border border-white/[0.08] bg-[#0c1424]">
          <div className="flex items-center justify-center gap-1.5 text-[11px] uppercase font-bold text-zinc-400 mb-1">
            <Dumbbell className="size-3.5 text-emerald-400" />
            <span>Bài tập hiện tại</span>
          </div>
          <p className="text-base font-bold text-white truncate px-2" title={activeExercise?.exerciseName || "Chưa có bài tập"}>
            {activeExercise?.exerciseName || "Chưa có bài tập"}
          </p>
          <p className="text-[11px] text-emerald-400 truncate mt-1">
            {activeExercise?.muscleGroup || "Bài tập thể hình"}
          </p>
        </Panel>
      </div>

      {/* WORKOUT CONTENT: EXERCISE LIST & SETS TABLE */}
      <div className="grid gap-6 lg:grid-cols-[280px_1fr] mt-6">
        {/* Left Sidebar: Exercise List */}
        <Panel title="Danh sách bài tập" className="border border-white/[0.08] bg-[#0c1424]">
          {exercises.length === 0 ? (
            <div className="py-8 text-center text-xs text-zinc-400">
              Không có bài tập nào được gán cho ca tập này.
            </div>
          ) : (
            <ul className="space-y-1.5">
              {exercises.map((item, idx) => {
                const itemSets = setsMap[item.exerciseId] || [];
                const itemDoneCount = itemSets.filter((s) => s.done).length;
                const isAllDone = itemSets.length > 0 && itemDoneCount === itemSets.length;
                const isActive = activeExerciseIndex === idx;

                return (
                  <li key={item.exerciseId || idx}>
                    <button
                      type="button"
                      onClick={() => setActiveExerciseIndex(idx)}
                      className={cn(
                        "w-full text-left rounded-xl p-3 text-xs transition-all flex items-center justify-between cursor-pointer border",
                        isActive
                          ? "bg-emerald-500/15 text-emerald-300 font-bold border-emerald-500/30 shadow-sm"
                          : "text-zinc-300 hover:bg-white/[0.04] border-transparent"
                      )}
                    >
                      <div className="min-w-0 pr-2">
                        <p className="truncate text-white font-medium">
                          {idx + 1}. {item.exerciseName}
                        </p>
                        <p className="text-[10px] text-zinc-400 truncate mt-0.5">
                          {item.muscleGroup} • {item.targetSets} hiệp
                        </p>
                      </div>

                      {isAllDone ? (
                        <span className="flex size-5 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-400 text-xs font-bold shrink-0">
                          ✓
                        </span>
                      ) : (
                        <span className="text-[11px] text-zinc-400 font-mono shrink-0">
                          {itemDoneCount}/{item.targetSets}
                        </span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </Panel>

        {/* Right Main Panel: Active Exercise Details & Set Rows */}
        <Panel
          title={activeExercise?.exerciseName || "Chi tiết bài tập"}
          action={
            activeExercise?.restSeconds ? (
              <span className="text-xs text-zinc-400 flex items-center gap-1">
                <Clock className="size-3.5 text-emerald-400" />
                Nghỉ {activeExercise.restSeconds}s giữa các hiệp
              </span>
            ) : null
          }
          className="border border-white/[0.08] bg-[#0c1424]"
        >
          <LiveExerciseSetTable
            exercise={activeExercise}
            sets={currentSets}
            onUpdateSet={(j, patch) => {
              if (activeExercise) {
                updateSetRow(activeExercise.exerciseId, j, patch);
              }
            }}
          />
        </Panel>
      </div>
    </OPage>
  );
}
