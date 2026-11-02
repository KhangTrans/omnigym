"use client";

import React, { useState, useEffect, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { Clock, X, Loader2 } from "lucide-react";
import { api } from "@/lib/api-client";
import { PersonalSessionItem } from "./types";
import { formatTime, formatFullDate } from "./calendar-utils";

export interface TrainerRescheduleModalProps {
  isOpen: boolean;
  session: PersonalSessionItem | null;
  onClose: () => void;
  onSuccess: (message: string) => void;
}

const emptySubscribe = () => () => {};

function formatLocalDate(d: Date): string {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function TrainerRescheduleModal({
  isOpen,
  session,
  onClose,
  onSuccess,
}: TrainerRescheduleModalProps) {
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const [rescheduleDate, setRescheduleDate] = useState("");
  const [rescheduleTime, setRescheduleTime] = useState("");
  const [rescheduleReason, setRescheduleReason] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (session && isOpen) {
      const sessionDate = new Date(session.startTime);
      const nextDay = new Date(sessionDate);
      nextDay.setDate(nextDay.getDate() + 1);
      setRescheduleDate(formatLocalDate(nextDay));

      const timeStr = formatTime(session.startTime);
      setRescheduleTime(timeStr.length === 5 ? timeStr : "09:00");
      setRescheduleReason(session.rescheduleReason || "");
      setError(null);
    }
  }, [session, isOpen]);

  if (!isOpen || !session || !isClient) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rescheduleDate || !rescheduleTime) {
      setError("Please select a proposed date and start time.");
      return;
    }
    if (rescheduleReason.trim().length < 5) {
      setError("Reason must be at least 5 characters long.");
      return;
    }

    const proposedDateTime = new Date(`${rescheduleDate}T${rescheduleTime}:00`);
    if (isNaN(proposedDateTime.getTime())) {
      setError("Please select a valid date and time.");
      return;
    }

    // 1. Cannot be in the past
    if (proposedDateTime.getTime() <= Date.now()) {
      setError("Proposed time cannot be in the past.");
      return;
    }

    // 2. Cannot be the same as the current session time
    const currentStart = new Date(session.startTime).getTime();
    if (proposedDateTime.getTime() === currentStart) {
      setError("Proposed time cannot be the same as the current session time.");
      return;
    }

    // 3. Must be at least 4 hours from now (BR-042, BR-043)
    const fourHoursMs = 4 * 60 * 60 * 1000;
    if (proposedDateTime.getTime() - Date.now() < fourHoursMs) {
      setError("Proposed time must be at least 4 hours from the current time.");
      return;
    }

    setIsSubmitting(true);
    setError(null);
    try {
      await api.post(
        `/api/workout-plans/sessions/${session.sessionId}/trainer-reschedule-request`,
        {
          proposedStartTime: proposedDateTime.toISOString(),
          reason: rescheduleReason.trim(),
        }
      );
      onSuccess("Reschedule proposal submitted to customer successfully!");
      onClose();
    } catch (err: unknown) {
      const errorObj = err as Error;
      setError(
        errorObj?.message ||
          "Failed to submit reschedule proposal. Please try again!"
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const modalContent = (
    <div
      className="fixed inset-0 bg-black/60 backdrop-blur-[2px] z-[10000] flex items-center justify-center p-4 animate-in fade-in duration-150"
      style={{ isolation: "isolate" }}
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-lg rounded-3xl border border-white/[0.08] bg-[#0c1424] shadow-2xl text-white overflow-hidden animate-in zoom-in-95 duration-150 p-6 space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-white/[0.07] pb-4">
          <div>
            <h3 className="text-lg font-black text-white flex items-center gap-2">
              <Clock className="size-5 text-amber-400" />
              Propose Session Reschedule
            </h3>
            <p className="text-xs text-zinc-400 mt-1">
              Submit a reschedule proposal to client {session.customer.fullName}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-1.5 text-zinc-400 hover:bg-white/[0.06] hover:text-white transition cursor-pointer"
          >
            <X className="size-5" />
          </button>
        </div>

        {/* Current Session Summary */}
        <div className="bg-[#090d14] border border-white/[0.07] rounded-2xl p-3.5 text-xs space-y-1">
          <span className="text-[10px] uppercase font-bold text-zinc-400 tracking-wider">
            Current Scheduled Slot
          </span>
          <p className="font-semibold text-white">
            {session.workoutPlanTitle || "1:1 Personal Training Session"}
          </p>
          <p className="text-zinc-300 font-mono">
            {formatTime(session.startTime)} – {formatTime(session.endTime)},{" "}
            {formatFullDate(session.startTime)}
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-zinc-300">
                Proposed New Date <span className="text-rose-400">*</span>
              </label>
              <input
                type="date"
                required
                min={formatLocalDate(new Date())}
                value={rescheduleDate}
                onChange={(e) => setRescheduleDate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#090d14] border border-white/[0.08] text-white text-xs focus:outline-none focus:border-emerald-500/50"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-zinc-300">
                Proposed Start Time <span className="text-rose-400">*</span>
              </label>
              <input
                type="time"
                required
                min="06:00"
                max="21:00"
                value={rescheduleTime}
                onChange={(e) => setRescheduleTime(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#090d14] border border-white/[0.08] text-white text-xs focus:outline-none focus:border-emerald-500/50"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-zinc-300">
              Reason for Reschedule <span className="text-rose-400">*</span>
            </label>
            <textarea
              required
              rows={3}
              minLength={5}
              maxLength={255}
              value={rescheduleReason}
              onChange={(e) => setRescheduleReason(e.target.value)}
              placeholder="Enter explanation for the reschedule proposal (minimum 5 characters)..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#090d14] border border-white/[0.08] text-white text-xs focus:outline-none focus:border-emerald-500/50 resize-none"
            />
          </div>

          {/* Policy note */}
          <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-xl text-[11px] text-amber-300 leading-relaxed">
            <strong>Reschedule Policy:</strong> Reschedule proposals must be
            submitted at least 4 hours before session start time and avoid
            approved days off or conflicting bookings. The client will be
            notified to review and confirm the new time slot.
          </div>

          {error && (
            <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl text-xs text-rose-400">
              {error}
            </div>
          )}

          <div className="flex justify-end gap-2.5 pt-2 border-t border-white/[0.07]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-xs font-bold bg-[#090d14] hover:bg-white/[0.06] border border-white/[0.08] text-zinc-300 transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2.5 rounded-xl text-xs font-bold bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-zinc-950 transition cursor-pointer flex items-center gap-1.5 shadow-md shadow-emerald-500/20"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="size-3.5 animate-spin" />
                  <span>Submitting...</span>
                </>
              ) : (
                <span>Submit Proposal</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
}
