"use client";

import React from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  Calendar as CalendarIcon,
  AlertCircle,
  CheckCircle2,
  Loader2,
  FolderOpen,
  Plus,
  Dumbbell,
} from "lucide-react";
import { formatDate } from "@/lib/format";
import type { WorkoutSessionItem } from "./TrainerCustomerTrainingTab";
import {
  ScheduleSingleSessionModalProps as BaseProps,
  STANDARD_SLOTS,
} from "./schedule-session/types";
import { SlotPickerSection } from "./schedule-session/SlotPickerSection";
import { TemplatePlanPicker } from "./schedule-session/TemplatePlanPicker";
import { CustomWorkoutBuilder } from "./schedule-session/CustomWorkoutBuilder";
import {
  useScheduleSession,
  DAY_NAME_MAP,
} from "./schedule-session/useScheduleSession";

export * from "./schedule-session/types";
export { STANDARD_SLOTS };

export interface ScheduleSingleSessionModalProps extends BaseProps {
  existingSessions?: WorkoutSessionItem[];
}

export function ScheduleSingleSessionModal(
  props: ScheduleSingleSessionModalProps
) {
  const {
    open,
    onOpenChange,
    customerName,
    selectedDate,
  } = props;

  const {
    workoutMode,
    setWorkoutMode,
    plans,
    loadingPlans,
    selectedPlanId,
    setSelectedPlanId,
    exerciseLibrary,
    loadingExercises,
    customWorkoutTitle,
    setCustomWorkoutTitle,
    selectedExercises,
    handleAddExercise,
    handleRemoveExercise,
    addSetToExercise,
    removeSetFromExercise,
    updateSetInExercise,
    updateExerciseRest,
    moveExercise,
    slotNumber,
    setSlotNumber,
    setStartTime,
    setEndTime,
    slotStatuses,
    sessionNotes,
    setSessionNotes,
    submitting,
    dayOfWeekNumber,
    matchingAvailabilities,
    isPastDate,
    handleSubmit,
  } = useScheduleSession(props);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl bg-[#111622] border border-white/[0.08] text-zinc-100 p-5 sm:p-6 rounded-2xl shadow-2xl max-h-[88vh] overflow-y-auto min-h-0 overscroll-contain custom-scrollbar">
        <DialogHeader>
          <div className="flex items-center gap-2 text-blue-400 text-xs font-bold uppercase tracking-wider mb-1">
            <CalendarIcon className="w-4 h-4" />
            <span>Schedule Workout Session</span>
          </div>
          <DialogTitle className="text-lg font-bold text-white">
            Add Session for {customerName || "Client"}
          </DialogTitle>
          <DialogDescription className="text-xs text-zinc-400">
            Choose an available time slot and assign an existing template or
            assemble custom exercises.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 pt-1">
          <div className="p-3 bg-zinc-900/80 border border-zinc-800 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-blue-500/15 border border-blue-500/30 flex items-center justify-center text-blue-400">
                <CalendarIcon className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs font-semibold text-white">
                  {DAY_NAME_MAP[dayOfWeekNumber] || "Day"},{" "}
                  {formatDate(selectedDate)}
                </p>
                <p className="text-[11px] text-zinc-400 font-mono">
                  {selectedDate}
                </p>
              </div>
            </div>
            <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-zinc-800 text-zinc-300 border border-zinc-700 w-fit">
              {matchingAvailabilities.length > 0
                ? `${matchingAvailabilities.length} availability slots`
                : "No fixed availability"}
            </span>
          </div>

          {isPastDate && (
            <div className="p-3 bg-red-950/40 border border-red-500/40 rounded-xl flex items-center gap-2.5 text-xs text-red-300">
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
              <span>
                The selected date is in the past ({formatDate(selectedDate)}).
                The system does not allow scheduling sessions for past dates.
              </span>
            </div>
          )}

          {/* 8 STANDARD GYM SLOTS */}
          <SlotPickerSection
            slotNumber={slotNumber}
            onSelectSlot={(sNum, sStart, sEnd) => {
              setSlotNumber(sNum);
              setStartTime(sStart);
              setEndTime(sEnd);
            }}
            slotStatuses={slotStatuses}
          />

          {/* WORKOUT CONTENT SECTION */}
          <div className="space-y-3 pt-2 border-t border-zinc-800">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-zinc-200 flex items-center gap-1.5">
                <Dumbbell className="w-3.5 h-3.5 text-emerald-400" />
                <span>Workout Content for this Session:</span>
              </label>

              <div className="flex items-center bg-zinc-900 border border-zinc-800 rounded-lg p-0.5 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setWorkoutMode("template")}
                  className={`px-3 py-1 rounded-md transition-all flex items-center gap-1.5 ${
                    workoutMode === "template"
                      ? "bg-emerald-500 text-zinc-950 font-bold shadow-sm"
                      : "text-zinc-400 hover:text-zinc-200"
                  }`}
                >
                  <FolderOpen className="w-3 h-3" />
                  <span>Existing Template</span>
                </button>
                <button
                  type="button"
                  onClick={() => setWorkoutMode("custom")}
                  className={`px-3 py-1 rounded-md transition-all flex items-center gap-1.5 ${
                    workoutMode === "custom"
                      ? "bg-emerald-500 text-zinc-950 font-bold shadow-sm"
                      : "text-zinc-400 hover:text-zinc-200"
                  }`}
                >
                  <Plus className="w-3 h-3" />
                  <span>Custom Exercises</span>
                </button>
              </div>
            </div>

            {/* TAB 1: WORKOUT TEMPLATES */}
            {workoutMode === "template" && (
              <TemplatePlanPicker
                plans={plans}
                loadingPlans={loadingPlans}
                selectedPlanId={selectedPlanId}
                onSelectPlanId={setSelectedPlanId}
                onSwitchToCustom={() => setWorkoutMode("custom")}
              />
            )}

            {/* TAB 2: CUSTOM EXERCISES */}
            {workoutMode === "custom" && (
              <CustomWorkoutBuilder
                customWorkoutTitle={customWorkoutTitle}
                setCustomWorkoutTitle={setCustomWorkoutTitle}
                selectedExercises={selectedExercises}
                onAddExercise={handleAddExercise}
                onRemoveExercise={handleRemoveExercise}
                onMoveExercise={moveExercise}
                onUpdateExerciseRest={updateExerciseRest}
                onAddSet={addSetToExercise}
                onRemoveSet={removeSetFromExercise}
                onUpdateSet={updateSetInExercise}
                exerciseLibrary={exerciseLibrary}
                loadingExercises={loadingExercises}
              />
            )}
          </div>

          <div className="space-y-1.5 pt-2 border-t border-zinc-800">
            <label className="text-xs font-semibold text-zinc-300 flex items-center gap-1.5">
              <span>Session Notes (Instructions, physical focus):</span>
            </label>
            <textarea
              value={sessionNotes}
              onChange={(e) => setSessionNotes(e.target.value)}
              rows={2}
              placeholder="e.g., Focus on squat depth and knee alignment..."
              className="w-full px-3 py-2 bg-zinc-900 border border-zinc-700 rounded-xl text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            />
          </div>

          <div className="p-2.5 bg-blue-950/20 border border-blue-900/40 rounded-xl flex items-start gap-2 text-[11px] text-zinc-300">
            <AlertCircle className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              Sessions must be scheduled at least 12 hours in advance. The
              system automatically ensures quota is available and prevents
              scheduling conflicts with other bookings or approved leave.
            </p>
          </div>

          <DialogFooter className="pt-2 flex items-center justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={submitting}
              className="border-zinc-700 bg-zinc-800 text-zinc-300 hover:bg-zinc-700 hover:text-white text-xs h-9"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={submitting || isPastDate}
              className={`text-white font-bold text-xs h-9 px-4 flex items-center gap-1.5 shadow-lg ${
                isPastDate
                  ? "bg-zinc-800 text-zinc-500 cursor-not-allowed shadow-none"
                  : "bg-emerald-600 hover:bg-emerald-500 shadow-emerald-600/20"
              }`}
            >
              {submitting ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Scheduling...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Confirm Schedule</span>
                </>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
