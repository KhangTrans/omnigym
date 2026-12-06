"use client";

import React, { useState, useEffect, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import useSWR from "swr";
import { Clock, X, Loader2, CheckCircle2, AlertCircle, Calendar } from "lucide-react";
import { api } from "@/lib/api-client";
import { CustomerScheduleSession } from "./CustomerScheduleCalendar";
import { GymLoader } from "@/components/ui/gym-loader";

export interface CustomerRescheduleModalProps {
  isOpen: boolean;
  session: CustomerScheduleSession | null;
  onClose: () => void;
  onSuccess: (message: string) => void;
}

interface RescheduleSlotItem {
  slotNumber: number;
  name: string;
  startTime: string;
  endTime: string;
  isoStartTime: string;
  isAvailable: boolean;
  unavailableReason: string | null;
}

interface RescheduleSlotsResponse {
  statusCode: number;
  data: {
    date: string;
    trainerName: string;
    isTrainerDayOff: boolean;
    isPackageExpired: boolean;
    slots: RescheduleSlotItem[];
  };
}

const emptySubscribe = () => () => {};

function formatLocalDate(d: Date): string {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function CustomerRescheduleModal({
  isOpen,
  session,
  onClose,
  onSuccess,
}: CustomerRescheduleModalProps) {
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const [rescheduleDate, setRescheduleDate] = useState("");
  const [selectedSlotNumber, setSelectedSlotNumber] = useState<number | null>(null);
  const [selectedIsoTime, setSelectedIsoTime] = useState<string | null>(null);
  const [reason, setReason] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Initialize date to tomorrow when modal opens
  useEffect(() => {
    if (session && isOpen) {
      const sessionDate = new Date(session.date);
      const nextDay = new Date(sessionDate);
      nextDay.setDate(nextDay.getDate() + 1);
      setRescheduleDate(formatLocalDate(nextDay));
      setSelectedSlotNumber(null);
      setSelectedIsoTime(null);
      setReason(session.rescheduleReason || "");
      setFormError(null);
    }
  }, [session, isOpen]);

  // Query trainer open slots for selected date
  const { data: slotsData, isLoading: isLoadingSlots } = useSWR<RescheduleSlotsResponse>(
    isOpen && session?.id && rescheduleDate
      ? `/api/workout-plans/sessions/${session.id}/reschedule-slots?date=${rescheduleDate}`
      : null,
    (url: string) => api.get(url)
  );

  const slots = slotsData?.data?.slots || [];
  const isTrainerDayOff = Boolean(slotsData?.data?.isTrainerDayOff);
  const isPackageExpired = Boolean(slotsData?.data?.isPackageExpired);

  if (!isOpen || !session || !isClient) return null;

  const handleSelectSlot = (slot: RescheduleSlotItem) => {
    if (!slot.isAvailable) return;
    setSelectedSlotNumber(slot.slotNumber);
    setSelectedIsoTime(slot.isoStartTime);
    setFormError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedIsoTime) {
      setFormError("Please select an available workout time slot.");
      return;
    }
    if (reason.trim().length < 5) {
      setFormError("Reason must be at least 5 characters long.");
      return;
    }

    setIsSubmitting(true);
    setFormError(null);

    try {
      await api.post(`/api/workout-plans/sessions/${session.id}/reschedule-request`, {
        proposedStartTime: selectedIsoTime,
        reason: reason.trim(),
      });

      onSuccess("Reschedule request submitted to trainer successfully!");
      onClose();
    } catch (err: unknown) {
      const errorObj = err as Error;
      setFormError(
        errorObj?.message || "Failed to submit reschedule request. Please try again!"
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
              Request Session Reschedule
            </h3>
            <p className="text-xs text-zinc-400 mt-0.5">
              Select an available time slot of Trainer {session.trainerName}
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
              Current Session
            </span>
            <p className="font-semibold text-white truncate">{session.planName}</p>
            <p className="text-zinc-300 font-mono text-[11px]">
              {session.startTime} – {session.endTime}, {session.date} ({session.dayLabel})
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

          {/* Trainer Available Slots */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-zinc-300 flex items-center gap-1.5">
                <Clock className="size-3.5 text-emerald-400" />
                <span>Trainer Available Time Slots</span> <span className="text-rose-400">*</span>
              </label>
              {selectedSlotNumber && (
                <span className="text-[11px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-md border border-emerald-500/20">
                  Slot {selectedSlotNumber} Selected
                </span>
              )}
            </div>

            {isLoadingSlots ? (
              <div className="flex items-center justify-center p-6 text-zinc-400 text-xs gap-2 bg-[#090d14] rounded-2xl border border-white/[0.07]">
                <Loader2 className="size-4 animate-spin text-emerald-400" />
                <span>Checking trainer schedule for {rescheduleDate}...</span>
              </div>
            ) : isTrainerDayOff ? (
              <div className="p-3.5 bg-amber-500/10 border border-amber-500/20 rounded-2xl text-xs text-amber-300 flex items-start gap-2">
                <AlertCircle className="size-4 shrink-0 text-amber-400 mt-0.5" />
                <span>
                  Trainer {session.trainerName} has an approved day off on {rescheduleDate}. Please select another date.
                </span>
              </div>
            ) : isPackageExpired ? (
              <div className="p-3.5 bg-rose-500/10 border border-rose-500/20 rounded-2xl text-xs text-rose-400 flex items-start gap-2">
                <AlertCircle className="size-4 shrink-0 text-rose-400 mt-0.5" />
                <span>
                  The selected date exceeds your active package expiration date. Please select an earlier date.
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
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Enter reason for reschedule request (minimum 5 characters)..."
              className="w-full px-3.5 py-2 rounded-xl bg-[#090d14] border border-white/[0.08] text-white text-xs focus:outline-none focus:border-emerald-500/50 resize-none"
            />
          </div>

          {/* Policy Note */}
          <div className="p-2.5 bg-amber-500/10 border border-amber-500/20 rounded-xl text-[11px] text-amber-300 leading-relaxed">
            <strong>Reschedule Policy:</strong> Requests must be submitted at least 4 hours in advance. Your Trainer will review available slots and confirm your request.
          </div>

          {formError && (
            <div className="p-2.5 bg-rose-500/10 border border-rose-500/20 rounded-xl text-xs text-rose-400">
              {formError}
            </div>
          )}

          {/* Action buttons */}
          <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 pt-3 border-t border-white/[0.07]">
            <button
              type="button"
              onClick={onClose}
              className="w-full sm:w-auto min-h-[44px] sm:min-h-0 px-4 py-2.5 rounded-xl text-xs font-bold bg-[#090d14] hover:bg-white/[0.06] border border-white/[0.08] text-zinc-300 transition cursor-pointer whitespace-nowrap"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || !selectedIsoTime || reason.trim().length < 5}
              className="w-full sm:w-auto min-h-[44px] sm:min-h-0 px-5 py-2.5 rounded-xl text-xs font-bold bg-emerald-500 hover:bg-emerald-400 active:scale-[0.98] disabled:opacity-40 text-zinc-950 transition cursor-pointer flex items-center justify-center gap-1.5 shadow-md shadow-emerald-500/20 whitespace-nowrap"
            >
              {isSubmitting ? (
                <>
                  <GymLoader size="sm" variant="plate" />
                  <span>Submitting...</span>
                </>
              ) : (
                <span>Submit Request</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
}
