"use client";

import React, { useState, useEffect, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import useSWR from "swr";
import {
  Clock,
  X,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Calendar,
  UserCheck,
} from "lucide-react";
import { api } from "@/lib/api-client";
import { PersonalSessionItem } from "./types";
import { formatTime, formatFullDate, formatLocalDate } from "./calendar-utils";

export interface TrainerRescheduleModalProps {
  isOpen: boolean;
  session: PersonalSessionItem | null;
  onClose: () => void;
  onSuccess: (message: string) => void;
}

interface RescheduleSlotItem {
  slotNumber: number;
  name: string;
  startTime: string;
  endTime: string;
  fullStartTimeISO: string;
  isAvailable: boolean;
  unavailableReason: string | null;
  isInMemberAvailability: boolean;
}

interface TrainerRescheduleSlotsResponse {
  statusCode: number;
  data: {
    date: string;
    dayLabel: string;
    customerName: string;
    hasRegisteredAvailability: boolean;
    isTrainerDayOff: boolean;
    isPackageExpired: boolean;
    slots: RescheduleSlotItem[];
  };
}

const emptySubscribe = () => () => {};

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
  const [selectedSlotNumber, setSelectedSlotNumber] = useState<number | null>(null);
  const [selectedIsoTime, setSelectedIsoTime] = useState<string | null>(null);
  const [rescheduleReason, setRescheduleReason] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Initialize date to tomorrow when modal opens
  useEffect(() => {
    if (session && isOpen) {
      const sessionDate = new Date(session.startTime);
      const nextDay = new Date(sessionDate);
      nextDay.setDate(nextDay.getDate() + 1);
      setRescheduleDate(formatLocalDate(nextDay));
      setSelectedSlotNumber(null);
      setSelectedIsoTime(null);
      setRescheduleReason(session.rescheduleReason || "");
      setError(null);
    }
  }, [session, isOpen]);

  // Query customer available slots for selected date
  const { data: slotsData, isLoading: isLoadingSlots } = useSWR<TrainerRescheduleSlotsResponse>(
    isOpen && session?.sessionId && rescheduleDate
      ? `/api/workout-plans/sessions/${session.sessionId}/trainer-reschedule-slots?date=${rescheduleDate}`
      : null,
    (url: string) => api.get(url)
  );

  const slots = slotsData?.data?.slots || [];
  const hasRegisteredAvailability = Boolean(slotsData?.data?.hasRegisteredAvailability);
  const dayLabel = slotsData?.data?.dayLabel || "";
  const isTrainerDayOff = Boolean(slotsData?.data?.isTrainerDayOff);
  const isPackageExpired = Boolean(slotsData?.data?.isPackageExpired);

  if (!isOpen || !session || !isClient) return null;

  const handleSelectSlot = (slot: RescheduleSlotItem) => {
    if (!slot.isAvailable) return;
    setSelectedSlotNumber(slot.slotNumber);
    setSelectedIsoTime(slot.fullStartTimeISO);
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedIsoTime) {
      setError("Please select an available workout time slot.");
      return;
    }
    if (rescheduleReason.trim().length < 5) {
      setError("Reason must be at least 5 characters long.");
      return;
    }

    setIsSubmitting(true);
    setError(null);
    try {
      await api.post(
        `/api/workout-plans/sessions/${session.sessionId}/trainer-reschedule-request`,
        {
          proposedStartTime: selectedIsoTime,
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
        className="relative w-full max-w-xl max-h-[92vh] flex flex-col rounded-3xl border border-white/[0.08] bg-[#0c1424] shadow-2xl text-white overflow-hidden animate-in zoom-in-95 duration-150 p-6 space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-white/[0.07] pb-3 shrink-0">
          <div>
            <h3 className="text-lg font-black text-white flex items-center gap-2">
              <Clock className="size-5 text-amber-400" />
              Propose Session Reschedule
            </h3>
            <p className="text-xs text-zinc-400 mt-0.5">
              Select a slot matching client {session.customer.fullName}&apos;s schedule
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

        {/* Scrollable Body */}
        <form onSubmit={handleSubmit} className="space-y-4 overflow-y-auto flex-1 pr-1 overscroll-contain">
          {/* Current Session Summary */}
          <div className="bg-[#090d14] border border-white/[0.07] rounded-2xl p-3 text-xs space-y-0.5">
            <span className="text-[10px] uppercase font-bold text-zinc-400 tracking-wider">
              Current Scheduled Slot
            </span>
            <p className="font-semibold text-white truncate">
              {session.workoutPlanTitle || "1:1 Personal Training Session"}
            </p>
            <p className="text-zinc-300 font-mono text-[11px]">
              {formatTime(session.startTime)} – {formatTime(session.endTime)},{" "}
              {formatFullDate(session.startTime)}
            </p>
          </div>

          {/* Date Picker */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-zinc-300 flex items-center gap-1.5">
              <Calendar className="size-3.5 text-emerald-400" />
              <span>Select Proposed Date</span> <span className="text-rose-400">*</span>
            </label>
            <input
              type="date"
              required
              min={formatLocalDate(new Date())}
              value={rescheduleDate}
              onClick={(e) => {
                try {
                  e.currentTarget.showPicker?.();
                } catch {}
              }}
              onChange={(e) => {
                setRescheduleDate(e.target.value);
                setSelectedSlotNumber(null);
                setSelectedIsoTime(null);
              }}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#090d14] border border-white/[0.08] text-white text-xs focus:outline-none focus:border-emerald-500/50 [color-scheme:dark] cursor-pointer"
            />
          </div>

          {/* Customer Availability & Slots */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-zinc-300 flex items-center gap-1.5">
                <Clock className="size-3.5 text-emerald-400" />
                <span>Available Time Slots</span> <span className="text-rose-400">*</span>
              </label>
              {selectedSlotNumber && (
                <span className="text-[11px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-md border border-emerald-500/20">
                  Slot {selectedSlotNumber} Selected
                </span>
              )}
            </div>

            {/* Member availability banner */}
            {!isLoadingSlots && slotsData && (
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/[0.03] border border-white/[0.06] text-[11px]">
                <UserCheck className="size-3.5 text-emerald-400 shrink-0" />
                {hasRegisteredAvailability ? (
                  <span className="text-zinc-300">
                    <strong className="text-emerald-400">{session.customer.fullName}</strong> has registered available hours on {dayLabel}.
                  </span>
                ) : (
                  <span className="text-zinc-400">
                    Client has open availability on {dayLabel} (flexible schedule).
                  </span>
                )}
              </div>
            )}

            {isLoadingSlots ? (
              <div className="flex items-center justify-center p-6 text-zinc-400 text-xs gap-2 bg-[#090d14] rounded-2xl border border-white/[0.07]">
                <Loader2 className="size-4 animate-spin text-emerald-400" />
                <span>Checking member availability & schedule for {rescheduleDate}...</span>
              </div>
            ) : isTrainerDayOff ? (
              <div className="p-3.5 bg-amber-500/10 border border-amber-500/20 rounded-2xl text-xs text-amber-300 flex items-start gap-2">
                <AlertCircle className="size-4 shrink-0 text-amber-400 mt-0.5" />
                <span>
                  You have an approved day off on {rescheduleDate}. Please choose another date.
                </span>
              </div>
            ) : isPackageExpired ? (
              <div className="p-3.5 bg-rose-500/10 border border-rose-500/20 rounded-2xl text-xs text-rose-400 flex items-start gap-2">
                <AlertCircle className="size-4 shrink-0 text-rose-400 mt-0.5" />
                <span>
                  The selected date exceeds member&apos;s active package expiration date. Please select an earlier date.
                </span>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {slots.map((slot) => {
                  const isSelected = selectedSlotNumber === slot.slotNumber;
                  if (slot.isAvailable) {
                    return (
                      <button
                        key={slot.slotNumber}
                        type="button"
                        onClick={() => handleSelectSlot(slot)}
                        className={`p-2.5 rounded-xl border text-left transition-all flex flex-col justify-between min-h-[58px] cursor-pointer ${
                          isSelected
                            ? "bg-emerald-500/20 border-emerald-500 text-white ring-2 ring-emerald-500 shadow-sm"
                            : "bg-emerald-950/20 border-emerald-500/35 text-zinc-200 hover:border-emerald-400 hover:bg-emerald-950/30"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-xs text-emerald-400">{slot.name}</span>
                          <span className="text-[9px] font-semibold px-1 py-0.2 rounded bg-emerald-500/20 text-emerald-300 flex items-center gap-0.5">
                            <CheckCircle2 className="size-2.5" /> Free
                          </span>
                        </div>
                        <span className="font-mono text-[11px] text-zinc-300 mt-1">
                          {slot.startTime} – {slot.endTime}
                        </span>
                      </button>
                    );
                  }

                  return (
                    <div
                      key={slot.slotNumber}
                      className="p-2.5 rounded-xl border border-white/[0.05] bg-[#070b12] text-left opacity-40 cursor-not-allowed flex flex-col justify-between min-h-[58px]"
                      title={slot.unavailableReason || "Unavailable"}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-xs text-zinc-500">{slot.name}</span>
                        <span className="text-[9px] font-semibold text-zinc-500 truncate max-w-[65px]">
                          {slot.unavailableReason || "Busy"}
                        </span>
                      </div>
                      <span className="font-mono text-[11px] text-zinc-600 mt-1">
                        {slot.startTime} – {slot.endTime}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Reason */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-zinc-300">
              Reason for Reschedule <span className="text-rose-400">*</span>
            </label>
            <textarea
              required
              rows={2}
              minLength={5}
              maxLength={255}
              value={rescheduleReason}
              onChange={(e) => setRescheduleReason(e.target.value)}
              placeholder="Enter explanation for the reschedule proposal (minimum 5 characters)..."
              className="w-full px-3.5 py-2 rounded-xl bg-[#090d14] border border-white/[0.08] text-white text-xs focus:outline-none focus:border-emerald-500/50 resize-none"
            />
          </div>

          {/* Policy note */}
          <div className="p-2.5 bg-amber-500/10 border border-amber-500/20 rounded-xl text-[11px] text-amber-300 leading-relaxed">
            <strong>Reschedule Policy:</strong> Proposals must be submitted at least 4 hours in advance and align with the member&apos;s available schedule. The client will review and confirm the proposed time.
          </div>

          {error && (
            <div className="p-2.5 bg-rose-500/10 border border-rose-500/20 rounded-xl text-xs text-rose-400">
              {error}
            </div>
          )}

          {/* Action buttons */}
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
              disabled={isSubmitting || !selectedIsoTime || rescheduleReason.trim().length < 5}
              className="px-5 py-2.5 rounded-xl text-xs font-bold bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 text-zinc-950 transition cursor-pointer flex items-center gap-1.5 shadow-md shadow-emerald-500/20"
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
