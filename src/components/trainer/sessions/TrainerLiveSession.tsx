"use client";

import React, { useState, useEffect, useMemo, useCallback } from "react";
import { useRouter } from "next/navigation";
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
  Save,
  CheckCheck,
} from "lucide-react";
import { toast } from "@/lib/toast";
import { ButtonLink, OPage, Panel } from "@/components/ops/kit";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { api } from "@/lib/api-client";
import { cn } from "@/lib/utils";
import { useId } from "../useId";
import {
  LiveSessionData,
  LiveExerciseItem,
  SetRow,
  WorkoutSessionLogsResponse,
} from "./live-session-types";
import { LiveExerciseSetTable } from "./LiveExerciseSetTable";
import { RestTimerWidget } from "./RestTimerWidget";

export function TrainerLiveSession() {
  const id = useId();
  const router = useRouter();

  // Fetch real live session status via SWR
  const {
    data: res,
    error,
    isLoading,
    mutate,
  } = useSWR<{ data: LiveSessionData } | LiveSessionData>(
    id ? `/api/workout-plans/sessions/${id}/live-status` : null,
    (url: string) => api.get(url),
    { refreshInterval: 5000 }
  );

  const sessionData = useMemo(() => {
    if (!res) return null;
    return (res && "data" in res && res.data ? res.data : res) as LiveSessionData;
  }, [res]);

  // Fetch existing recorded workout logs if any
  const { data: logsRes, mutate: mutateLogs } = useSWR<
    { data: WorkoutSessionLogsResponse } | WorkoutSessionLogsResponse
  >(
    id ? `/api/workout-plans/sessions/${id}/logs` : null,
    (url: string) => api.get(url),
    { revalidateOnFocus: false }
  );

  const existingLogs = useMemo(() => {
    if (!logsRes) return null;
    return (
      logsRes && "data" in logsRes && logsRes.data ? logsRes.data : logsRes
    ) as WorkoutSessionLogsResponse;
  }, [logsRes]);

  const [activeExerciseIndex, setActiveExerciseIndex] = useState(0);
  const [setsMap, setSetsMap] = useState<Record<string, SetRow[]>>({});
  const [sessionNotes, setSessionNotes] = useState<string>("");
  const [rpeScore, setRpeScore] = useState<number>(7);
  const [isTogglingTimer, setIsTogglingTimer] = useState(false);
  const [isStartingLive, setIsStartingLive] = useState(false);
  const [isSavingLogs, setIsSavingLogs] = useState(false);
  const [isEndingSession, setIsEndingSession] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  // Rest Timer state
  const [restTimerTrigger, setRestTimerTrigger] = useState<{
    timestamp: number;
    restSeconds: number;
    setNumber: number;
  } | null>(null);

  const exercises = sessionData?.exercises || [];
  const activeExercise: LiveExerciseItem | null =
    exercises[activeExerciseIndex] || exercises[0] || null;

  // Sync existing notes and RPE from logs when loaded
  useEffect(() => {
    if (existingLogs) {
      if (existingLogs.sessionNotes) {
        setSessionNotes(existingLogs.sessionNotes);
      }
      if (existingLogs.rpeScore) {
        setRpeScore(existingLogs.rpeScore);
      }
    }
  }, [existingLogs]);

  // Initialize interactive sets for each exercise with existing logs fallback to targets
  useEffect(() => {
    if (!exercises.length) return;

    setSetsMap((prev) => {
      const next = { ...prev };
      let changed = false;

      exercises.forEach((ex) => {
        if (!next[ex.exerciseId] || next[ex.exerciseId].length === 0) {
          changed = true;
          // Look for previously recorded logs for this pldId
          const savedForPld = (existingLogs?.logs || []).filter(
            (l) => l.pldId === ex.pldId
          );

          if (savedForPld.length > 0) {
            next[ex.exerciseId] = savedForPld.map((l) => ({
              pldId: ex.pldId,
              setNumber: l.setNumber,
              reps: l.actualReps,
              weight: l.actualWeightKg,
              rpe: 7,
              done: l.isCompleted,
            }));
          } else {
            const targetSets = ex.targetSets > 0 ? ex.targetSets : 3;
            let parsedReps = parseInt(ex.targetReps, 10) || 10;
            if (parsedReps <= 0) parsedReps = 10;

            next[ex.exerciseId] = Array.from({ length: targetSets }, (_, idx) => ({
              pldId: ex.pldId,
              setNumber: idx + 1,
              reps: parsedReps,
              weight: ex.targetWeightKg > 0 ? ex.targetWeightKg : 20,
              rpe: 7,
              done: false,
            }));
          }
        }
      });

      return changed ? next : prev;
    });
  }, [exercises, existingLogs]);

  // Resilient Stopwatch: calculates based on base elapsed + delta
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

  // Format stopwatch display
  const mm = String(Math.floor(elapsedSeconds / 60)).padStart(2, "0");
  const ss = String(elapsedSeconds % 60).padStart(2, "0");

  // Calculate cumulative volume and progress (BR-037)
  const allSetRows = useMemo(() => {
    return Object.values(setsMap).flat();
  }, [setsMap]);

  const doneCount = allSetRows.filter((s) => s.done).length;
  const totalSetsCount = allSetRows.length;
  const totalVolumeKg = allSetRows
    .filter((s) => s.done)
    .reduce((acc, s) => acc + s.reps * s.weight, 0);

  // BR-037 estimated calories burned
  const estimatedCalories = useMemo(() => {
    if (totalVolumeKg <= 0 && doneCount <= 0) return 0;
    return Math.round(
      totalVolumeKg > 0
        ? totalVolumeKg * 0.045 + doneCount * 10
        : doneCount * 15
    );
  }, [totalVolumeKg, doneCount]);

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

  // Trigger Rest Timer when a set is completed
  const handleSetCompleted = (setNumber: number, restSeconds: number) => {
    setRestTimerTrigger({
      timestamp: Date.now(),
      restSeconds: restSeconds > 0 ? restSeconds : 60,
      setNumber,
    });
    toast.success(`Set ${setNumber} completed! Rest timer started.`);
  };

  // Toggle Pause / Resume Stopwatch Timer (AF-1)
  const handleToggleTimer = async () => {
    if (!id || isTogglingTimer) return;
    setIsTogglingTimer(true);
    try {
      const toggleRes = await api.post(`/api/workout-plans/sessions/${id}/pause-timer`);
      const updated =
        toggleRes && "data" in toggleRes && toggleRes.data
          ? toggleRes.data
          : toggleRes;
      mutate(updated, false);
      toast.success(
        updated.isPaused
          ? "Stopwatch timer paused."
          : "Stopwatch timer resumed."
      );
    } catch (err: any) {
      toast.error(err?.message || "Failed to update timer state.");
    } finally {
      setIsTogglingTimer(false);
    }
  };

  // Start live session
  const handleStartLive = async () => {
    if (!id || isStartingLive) return;
    setIsStartingLive(true);
    try {
      const startRes = await api.post(`/api/workout-plans/sessions/${id}/start-live`);
      const payload =
        startRes && "data" in startRes && startRes.data ? startRes.data : startRes;
      mutate(payload, false);
      toast.success("Live workout session started successfully!");
    } catch (err: any) {
      toast.error(err?.message || "Unable to start live session at this time.");
    } finally {
      setIsStartingLive(false);
    }
  };

  // Build payload for saving workout logs
  const buildSavePayload = useCallback(() => {
    const payloadSets: any[] = [];
    Object.entries(setsMap).forEach(([, sets]) => {
      sets.forEach((s) => {
        if (s.pldId) {
          payloadSets.push({
            pldId: s.pldId,
            setNumber: s.setNumber,
            actualWeightKg: s.weight,
            actualReps: s.reps,
            isCompleted: s.done,
          });
        }
      });
    });

    return {
      sets: payloadSets,
      rpeScore,
      sessionNotes: sessionNotes.trim() || undefined,
    };
  }, [setsMap, rpeScore, sessionNotes]);

  // Save workout logs mid-session (UC-47.2)
  const handleSaveLogs = async () => {
    if (!id || isSavingLogs) return;
    setIsSavingLogs(true);
    try {
      const payload = buildSavePayload();
      const saveRes = await api.post(`/api/workout-plans/sessions/${id}/logs`, payload);
      const data =
        saveRes && "data" in saveRes && saveRes.data ? saveRes.data : saveRes;
      mutateLogs(data, false);
      toast.success("Workout logs saved successfully.");
    } catch (err: any) {
      toast.error(err?.message || "Failed to save workout logs.");
    } finally {
      setIsSavingLogs(false);
    }
  };

  // End Session and transition to verify screen (UC-47.2 -> UC-32)
  const handleEndSession = async () => {
    if (!id || isEndingSession) return;
    setIsEndingSession(true);
    try {
      // 1. Commit workout logs to database
      const payload = buildSavePayload();
      await api.post(`/api/workout-plans/sessions/${id}/logs`, payload);
      toast.success("Workout logs saved! Navigating to verification...");
      // 2. Direct navigation to verify QR/OTP screen
      router.push(`/trainer/sessions/${id}/verify`);
    } catch (err: any) {
      toast.error(
        err?.message || "Failed to save session logs before ending session."
      );
      setIsEndingSession(false);
    }
  };

  if (isLoading && !sessionData) {
    return (
      <OPage
        area="trainer"
        title="Loading Live Session..."
        parent={{ label: "Schedule", to: "/trainer/calendar" }}
      >
        <div className="flex flex-col items-center justify-center py-24 text-zinc-400 gap-3">
          <Loader2 className="size-8 animate-spin text-emerald-400" />
          <p className="text-sm">Synchronizing live workout data with server...</p>
        </div>
      </OPage>
    );
  }

  if (error || !sessionData) {
    return (
      <OPage
        area="trainer"
        title="Workout Session Not Found"
        parent={{ label: "Schedule", to: "/trainer/calendar" }}
      >
        <Panel className="p-8 text-center text-zinc-300">
          <AlertCircle className="size-10 text-rose-400 mx-auto mb-3" />
          <h3 className="text-lg font-bold text-white mb-1">
            Unable to load workout session
          </h3>
          <p className="text-xs text-zinc-400 mb-6">
            The session might not exist or you do not have permission to access it.
          </p>
          <ButtonLink to="/trainer/calendar" variant="outline">
            Return to Schedule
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
      title={`Live Tracking: ${sessionData.customerName}`}
      parent={{ label: "Schedule", to: "/trainer/calendar" }}
      actions={
        <div className="flex items-center gap-2">
          {isLive ? (
            <>
              {/* Timer Pause/Resume */}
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
                    <span>Resume Timer</span>
                  </>
                ) : (
                  <>
                    <Pause className="size-3.5" />
                    <span>Pause Timer</span>
                  </>
                )}
              </Button>

              {/* Save Logs Button */}
              <Button
                variant="outline"
                onClick={handleSaveLogs}
                disabled={isSavingLogs}
                className="border-white/10 hover:bg-white/[0.06] text-zinc-200 text-xs font-semibold gap-1.5 cursor-pointer"
              >
                {isSavingLogs ? (
                  <Loader2 className="size-3.5 animate-spin text-emerald-400" />
                ) : (
                  <Save className="size-3.5 text-emerald-400" />
                )}
                <span>Save Logs</span>
              </Button>

              {/* End Session Button */}
              <Button
                onClick={handleEndSession}
                disabled={isEndingSession}
                className="bg-emerald-500 font-bold text-zinc-950 hover:bg-emerald-400 text-xs shadow-md shadow-emerald-950/40 cursor-pointer gap-1.5"
              >
                {isEndingSession ? (
                  <Loader2 className="size-3.5 animate-spin" />
                ) : (
                  <CheckCheck className="size-3.5 stroke-[2.5]" />
                )}
                <span>End Session</span>
              </Button>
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
                  <span>Start Live Session</span>
                </>
              )}
            </Button>
          )}
        </div>
      }
    >
      {/* KPI METRIC CARDS */}
      <div className="grid gap-3 sm:gap-4 grid-cols-2 lg:grid-cols-5">
        {/* Stopwatch Card */}
        <Panel className="text-center p-4 border border-white/[0.08] bg-[#0c1424]">
          <div className="flex items-center justify-center gap-1.5 text-[11px] uppercase font-bold text-zinc-400 mb-1">
            <Clock className="size-3.5 text-emerald-400" />
            <span>Elapsed Time</span>
          </div>
          <p className="font-mono text-3xl font-black text-white tracking-tight">
            {mm}:{ss}
          </p>
          <p className="text-[11px] text-zinc-400 mt-1">
            {isPaused ? (
              <span className="text-amber-400 font-semibold">Paused</span>
            ) : isLive ? (
              <span className="text-emerald-400 font-semibold">Active Timer</span>
            ) : (
              "Not Started"
            )}
          </p>
        </Panel>

        {/* Set Progress Card */}
        <Panel className="text-center p-4 border border-white/[0.08] bg-[#0c1424]">
          <div className="flex items-center justify-center gap-1.5 text-[11px] uppercase font-bold text-zinc-400 mb-1">
            <CheckCircle2 className="size-3.5 text-emerald-400" />
            <span>Set Progress</span>
          </div>
          <p className="font-mono text-3xl font-black text-emerald-400 tracking-tight">
            {doneCount}/{totalSetsCount}
          </p>
          <p className="text-[11px] text-zinc-400 mt-1">
            {totalSetsCount > 0
              ? `${Math.round((doneCount / totalSetsCount) * 100)}% completed`
              : "0% completed"}
          </p>
        </Panel>

        {/* Total Volume Card */}
        <Panel className="text-center p-4 border border-white/[0.08] bg-[#0c1424]">
          <div className="flex items-center justify-center gap-1.5 text-[11px] uppercase font-bold text-cyan-400 mb-1">
            <Flame className="size-3.5 text-cyan-400" />
            <span>Total Volume</span>
          </div>
          <p className="font-mono text-3xl font-black text-cyan-400 tracking-tight">
            {totalVolumeKg.toLocaleString("en-US")}{" "}
            <span className="text-sm font-normal text-zinc-400">kg</span>
          </p>
          <p className="text-[11px] text-zinc-400 mt-1">Sum of completed sets</p>
        </Panel>

        {/* Estimated Calories Burned (BR-037) */}
        <Panel className="text-center p-4 border border-white/[0.08] bg-[#0c1424]">
          <div className="flex items-center justify-center gap-1.5 text-[11px] uppercase font-bold text-amber-400 mb-1">
            <Flame className="size-3.5 text-amber-400" />
            <span>Est. Calories</span>
          </div>
          <p className="font-mono text-3xl font-black text-amber-400 tracking-tight">
            {estimatedCalories}{" "}
            <span className="text-sm font-normal text-zinc-400">kcal</span>
          </p>
          <p className="text-[11px] text-zinc-400 mt-1">Energy expenditure</p>
        </Panel>

        {/* Current Exercise Card */}
        <Panel className="text-center p-4 border border-white/[0.08] bg-[#0c1424] col-span-2 sm:col-span-1">
          <div className="flex items-center justify-center gap-1.5 text-[11px] uppercase font-bold text-zinc-400 mb-1">
            <Dumbbell className="size-3.5 text-emerald-400" />
            <span>Current Movement</span>
          </div>
          <p
            className="text-sm font-bold text-white truncate px-1"
            title={activeExercise?.exerciseName || "No Exercise Selected"}
          >
            {activeExercise?.exerciseName || "No Exercise Selected"}
          </p>
          <p className="text-[11px] text-emerald-400 truncate mt-1">
            {activeExercise?.muscleGroup || "Strength Training"}
          </p>
        </Panel>
      </div>

      {/* WORKOUT CONTENT: EXERCISE LIST & SETS TABLE */}
      <div className="grid gap-6 lg:grid-cols-[280px_1fr] mt-6">
        {/* Left Sidebar: Exercise List */}
        <Panel title="Exercise Routine" className="border border-white/[0.08] bg-[#0c1424]">
          {exercises.length === 0 ? (
            <div className="py-8 text-center text-xs text-zinc-400">
              No exercises assigned to this workout session.
            </div>
          ) : (
            <ul className="space-y-1.5">
              {exercises.map((item, idx) => {
                const itemSets = setsMap[item.exerciseId] || [];
                const itemDoneCount = itemSets.filter((s) => s.done).length;
                const isAllDone =
                  itemSets.length > 0 && itemDoneCount === itemSets.length;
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
                          {item.muscleGroup} • {item.targetSets} sets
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

        {/* Right Main Panel: Rest Timer, Set Rows Table, and Session Observations */}
        <div className="space-y-4">
          {/* Rest Timer Widget */}
          <RestTimerWidget
            targetSeconds={activeExercise?.restSeconds || 60}
            exerciseName={activeExercise?.exerciseName}
            setNumber={restTimerTrigger?.setNumber}
            triggerTimestamp={restTimerTrigger?.timestamp}
          />

          {/* Active Exercise Details & Set Rows */}
          <Panel
            title={activeExercise?.exerciseName || "Exercise Tracking"}
            action={
              activeExercise?.restSeconds ? (
                <span className="text-xs text-zinc-400 flex items-center gap-1">
                  <Clock className="size-3.5 text-emerald-400" />
                  Prescribed rest: {activeExercise.restSeconds}s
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
              onSetCompleted={(setNum, restSec) => {
                handleSetCompleted(setNum, restSec);
              }}
            />

            {/* Session Notes and RPE Assessment */}
            <div className="mt-6 pt-5 border-t border-white/[0.08] space-y-4">
              <div>
                <label className="text-xs font-bold text-white mb-1.5 block">
                  Session Exertion Rating (RPE 1-10)
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {Array.from({ length: 10 }, (_, i) => i + 1).map((score) => (
                    <button
                      key={score}
                      type="button"
                      onClick={() => setRpeScore(score)}
                      className={cn(
                        "size-8 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer border",
                        rpeScore === score
                          ? "bg-emerald-500 text-zinc-950 border-emerald-400 shadow-sm"
                          : "border-white/10 bg-white/[0.03] text-zinc-300 hover:bg-white/[0.08]"
                      )}
                    >
                      {score}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-white mb-1.5 block">
                  Trainer Notes & Observations
                </label>
                <Textarea
                  placeholder="Record customer posture adjustments, technical notes, or fatigue indicators..."
                  rows={2}
                  maxLength={500}
                  value={sessionNotes}
                  onChange={(e) => setSessionNotes(e.target.value)}
                  className="text-xs bg-[#090d14] border-white/10 text-white placeholder:text-zinc-600 focus-visible:border-emerald-500/50"
                />
              </div>
            </div>
          </Panel>
        </div>
      </div>
    </OPage>
  );
}
