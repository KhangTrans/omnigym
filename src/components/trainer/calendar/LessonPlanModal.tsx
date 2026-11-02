"use client";

import React, { useEffect, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { Dumbbell, Video, ChevronRight, X } from "lucide-react";
import { ButtonLink } from "@/components/ops/kit";
import { Button } from "@/components/ui/button";
import { PersonalSessionItem, PersonalSessionExerciseItem } from "./types";
import {
  formatTime,
  formatFullDate,
  getSessionDayOfWeek,
  getDayOfWeekLabel,
  formatRestTime,
  getWeightSummary,
  getRepsSummary,
  getExerciseSetsTable,
} from "./calendar-utils";

interface LessonPlanModalProps {
  session: PersonalSessionItem | null;
  onClose: () => void;
  onWatchVideo: (item: PersonalSessionExerciseItem) => void;
}

const emptySubscribe = () => () => {};

export function LessonPlanModal({
  session,
  onClose,
  onWatchVideo,
}: LessonPlanModalProps) {
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  useEffect(() => {
    if (session) {
      const originalStyle = window.getComputedStyle(document.body).overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = originalStyle;
      };
    }
  }, [session]);

  if (!session || !isClient) return null;

  const sessionDay = getSessionDayOfWeek(session.startTime);
  const allDetails = session.workoutPlanDetails || [];
  const todayExercises = allDetails.filter((d) => d.dayOfWeek === sessionDay);
  const displayExercises = todayExercises.length > 0 ? todayExercises : allDetails;

  const modalContent = (
    <div
      onClick={onClose}
      className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-6 bg-black/40 backdrop-blur-[2px] animate-fade-in"
      style={{ isolation: "isolate" }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-4xl max-h-[88vh] flex flex-col rounded-3xl border border-white/[0.08] bg-[#0c1424] p-5 sm:p-6 shadow-2xl text-white overflow-hidden my-auto text-left"
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 rounded-xl p-1.5 text-zinc-400 hover:bg-white/[0.06] hover:text-white z-10 cursor-pointer transition-colors"
        >
          <X className="size-5" />
        </button>

        <div className="flex items-start gap-3.5 pb-4 border-b border-white/[0.07] shrink-0 pr-10">
          <div className="flex size-11 items-center justify-center rounded-2xl bg-cyan-500/15 text-cyan-400 border border-cyan-500/30 shrink-0">
            <Dumbbell className="size-6" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-lg font-bold text-white truncate">
                Lesson Plan: {session.workoutPlanTitle || "Open workout / Customized plan"}
              </h3>
            </div>
            <p className="text-xs text-zinc-400 mt-1 flex items-center gap-2 flex-wrap">
              <span className="text-cyan-400 font-medium">
                {formatFullDate(session.startTime)} ({formatTime(session.startTime)} – {formatTime(session.endTime)})
              </span>
              <span>•</span>
              <span>Client: <strong className="text-zinc-200">{session.customer.fullName}</strong></span>
            </p>
          </div>
        </div>

        <div
          style={{ colorScheme: "dark" }}
          className="flex-1 min-h-0 overflow-y-auto mt-4 pr-1.5 space-y-4 overscroll-contain custom-scrollbar"
        >
          {displayExercises.length === 0 ? (
            <div className="text-center py-12 px-4 rounded-2xl border border-dashed border-white/[0.08] bg-[#090d14]">
              <Dumbbell className="size-10 mx-auto text-zinc-600 mb-3" />
              <h4 className="text-sm font-semibold text-zinc-300">
                No predetermined exercises assigned
              </h4>
              <p className="text-xs text-zinc-500 mt-1 max-w-sm mx-auto">
                This session does not have specific exercises assigned yet. The trainer can guide custom exercises tailored to client condition.
              </p>
            </div>
          ) : (
            <div className="space-y-3.5">
              <div className="flex items-center justify-between px-1">
                <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">
                  {todayExercises.length > 0
                    ? `Today's Exercises (${getDayOfWeekLabel(sessionDay)} - ${todayExercises.length} exercises):`
                    : `Assigned Plan Exercises (${displayExercises.length} exercises):`}
                </span>
                <span className="text-xs text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 rounded-full font-medium">
                  {getDayOfWeekLabel(sessionDay)}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {displayExercises.map((item, idx) => (
                  <div
                    key={item.id || idx}
                    className="rounded-2xl border border-white/[0.08] bg-[#090d14] p-4 shadow-sm hover:border-white/20 transition-all flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <div className="min-w-0 pr-1 flex-1">
                          <h4 className="font-bold text-white text-sm sm:text-base line-clamp-1">
                            {item.exercise.name}
                          </h4>
                          <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
                            <span className="text-[11px] font-medium text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-md">
                              {item.exercise.muscleGroup}
                            </span>
                            {item.exercise.equipment && (
                              <span className="text-[11px] text-zinc-300 bg-white/[0.06] border border-white/[0.08] px-2 py-0.5 rounded-md">
                                {item.exercise.equipment}
                              </span>
                            )}
                          </div>
                        </div>

                        {item.exercise.videoUrl && (
                          <button
                            type="button"
                            onClick={() => onWatchVideo(item)}
                            className="shrink-0 flex items-center gap-1.5 text-xs font-semibold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 hover:bg-emerald-500/20 px-2.5 py-1.5 rounded-xl transition-all cursor-pointer"
                          >
                            <Video className="size-3.5" />
                            <span>Watch Video</span>
                          </button>
                        )}
                      </div>

                      <div className="flex items-center gap-2 text-xs text-zinc-400 my-2.5 pt-1.5 border-t border-white/[0.07] flex-wrap">
                        <span className="font-medium text-white">{item.targetSets} sets</span>
                        <span>•</span>
                        <span>{getRepsSummary(item)} reps</span>
                        <span>•</span>
                        <span>{getWeightSummary(item)}</span>
                        <span>•</span>
                        <span>Rest: {formatRestTime(item.restSeconds)}</span>
                      </div>

                      <div className="mt-2.5 overflow-hidden rounded-xl border border-white/[0.08] bg-[#05080f]">
                        <table className="w-full text-xs">
                          <thead>
                            <tr className="border-b border-white/[0.08] bg-[#090d14] text-zinc-400 font-medium">
                              <th className="py-2 px-3 text-left">Set</th>
                              <th className="py-2 px-3 text-center">Reps</th>
                              <th className="py-2 px-3 text-right">Suggested Weight</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-white/[0.06]">
                            {getExerciseSetsTable(item).map((s) => (
                              <tr key={s.set} className="hover:bg-white/[0.03] transition-colors">
                                <td className="py-2 px-3 font-semibold text-white">Set {s.set}</td>
                                <td className="py-2 px-3 text-center text-zinc-300">{s.reps}</td>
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
            </div>
          )}
        </div>

        <div className="mt-5 pt-3.5 border-t border-white/[0.07] flex items-center justify-between shrink-0 gap-3">
          <Button
            variant="outline"
            onClick={onClose}
            className="cursor-pointer border-white/[0.08] bg-[#090d14] hover:bg-white/[0.06] text-zinc-200"
          >
            Close
          </Button>
          {session.workoutPlanId && (
            <ButtonLink
              to={`/trainer/lesson-plans/${session.workoutPlanId}`}
              className="bg-cyan-500 font-bold text-zinc-950 hover:bg-cyan-400 shadow-md flex items-center gap-1.5"
            >
              <span>View Full Plan</span>
              <ChevronRight className="size-4" />
            </ButtonLink>
          )}
        </div>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
}
