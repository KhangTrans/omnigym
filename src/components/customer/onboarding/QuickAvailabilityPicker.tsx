"use client";

import React, { useState } from "react";
import { Calendar, Check, Clock, Copy, Loader2 } from "lucide-react";
import { api } from "@/lib/api-client";
import {
  DAYS_OF_WEEK,
  STANDARD_SLOTS,
} from "@/components/customer/profile/AvailabilityTab";

export interface SavedAvailabilitySlot {
  id?: string;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  note?: string;
}

interface QuickAvailabilityPickerProps {
  onSaved: (slots: SavedAvailabilitySlot[]) => void;
  submitLabel?: string;
  compact?: boolean;
}

/**
 * Inline weekly availability picker aligned with OmniGym's standard gym slots
 * so members can pick days & standard slots directly in onboarding or checkout.
 */
export function QuickAvailabilityPicker({
  onSaved,
  submitLabel = "Save Availability",
  compact = false,
}: QuickAvailabilityPickerProps) {
  const [selectedDays, setSelectedDays] = useState<number[]>([2, 4, 6]);
  const [selectedSlotIds, setSelectedSlotIds] = useState<number[]>([7]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const toggleDay = (day: number) => {
    setError(null);
    setSelectedDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day].sort((a, b) => a - b)
    );
  };

  const toggleSlot = (slotId: number) => {
    setError(null);
    setSelectedSlotIds((prev) =>
      prev.includes(slotId)
        ? prev.filter((id) => id !== slotId)
        : [...prev, slotId].sort((a, b) => a - b)
    );
  };

  const handleSave = async () => {
    if (selectedDays.length === 0) {
      setError("Please select at least 1 day.");
      return;
    }
    if (selectedSlotIds.length === 0) {
      setError("Please select at least 1 gym slot.");
      return;
    }

    setSaving(true);
    setError(null);
    try {
      const slots = selectedDays.flatMap((dayOfWeek) =>
        selectedSlotIds.map((slotId) => {
          const slot = STANDARD_SLOTS.find((s) => s.id === slotId)!;
          return {
            dayOfWeek,
            startTime: slot.startTime,
            endTime: slot.endTime,
          };
        })
      );

      const res = await api.put<{ data?: SavedAvailabilitySlot[] }>(
        "/api/customer-availabilities/my-availability",
        { slots }
      );
      const saved = Array.isArray(res?.data) ? res.data : slots;
      onSaved(saved);
    } catch (err: any) {
      const msg = Array.isArray(err?.data?.message)
        ? err.data.message.join(", ")
        : err?.data?.message || err?.message || "Unable to save availability.";
      setError(msg);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className={`rounded-xl border border-[#1f232b] bg-[#0b0d11] ${compact ? "p-3.5 space-y-3" : "p-4 space-y-4"} text-left`}>
      <div>
        <div className="flex items-center justify-between mb-2">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-emerald-400" />
            Available Days
          </span>
          <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
            <button
              type="button"
              onClick={() => {
                setError(null);
                setSelectedDays([2, 4, 6]);
              }}
              className={`px-2 py-0.5 rounded transition cursor-pointer ${
                selectedDays.join(",") === "2,4,6"
                  ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                  : "bg-zinc-800/80 hover:bg-zinc-700 text-zinc-300"
              }`}
            >
              Mon/Wed/Fri
            </button>
            <button
              type="button"
              onClick={() => {
                setError(null);
                setSelectedDays([3, 5, 7]);
              }}
              className={`px-2 py-0.5 rounded transition cursor-pointer ${
                selectedDays.join(",") === "3,5,7"
                  ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                  : "bg-zinc-800/80 hover:bg-zinc-700 text-zinc-300"
              }`}
            >
              Tue/Thu/Sat
            </button>
            <button
              type="button"
              onClick={() => {
                setError(null);
                setSelectedDays([2, 3, 4, 5, 6, 7, 8]);
              }}
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded transition cursor-pointer ${
                selectedDays.length === 7
                  ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                  : "bg-zinc-800/80 hover:bg-zinc-700 text-zinc-300"
              }`}
              title="Apply selected slots to every day of the week"
            >
              <Copy className="w-2.5 h-2.5" />
              <span>All Week</span>
            </button>
          </div>
        </div>
        <div className="grid grid-cols-7 gap-1.5">
          {DAYS_OF_WEEK.map((d) => {
            const active = selectedDays.includes(d.value);
            return (
              <button
                key={d.value}
                type="button"
                onClick={() => toggleDay(d.value)}
                className={`py-2 rounded-lg text-xs font-semibold border transition-all active:scale-[0.98] cursor-pointer ${
                  active
                    ? "bg-emerald-500/15 border-emerald-500/50 text-emerald-400"
                    : "bg-[#12151b] border-[#1f232b] text-zinc-400 hover:text-zinc-200 hover:border-zinc-700"
                }`}
              >
                {d.short}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between mb-2">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-emerald-400" />
            Gym Time Slots
          </span>
          <span className="text-[10px] text-zinc-500 font-mono">
            {selectedSlotIds.length} selected
          </span>
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          {STANDARD_SLOTS.map((slot) => {
            const active = selectedSlotIds.includes(slot.id);
            return (
              <button
                key={slot.id}
                type="button"
                onClick={() => toggleSlot(slot.id)}
                className={`flex items-center justify-between px-2.5 py-2 rounded-lg border text-left transition-all active:scale-[0.98] cursor-pointer ${
                  active
                    ? "bg-emerald-500/15 border-emerald-500/50 text-emerald-300"
                    : "bg-[#12151b] border-[#1f232b] text-zinc-400 hover:text-zinc-200 hover:border-zinc-700"
                }`}
              >
                <span className="text-[11px] font-semibold">{slot.name}</span>
                <span className="text-[11px] font-mono tabular-nums">
                  {slot.startTime}-{slot.endTime}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {error && (
        <p className="text-[11px] text-rose-400 font-medium">{error}</p>
      )}

      <div className="flex items-center gap-2">
        {selectedDays.length < 7 && (
          <button
            type="button"
            onClick={() => {
              setError(null);
              setSelectedDays([2, 3, 4, 5, 6, 7, 8]);
            }}
            className="shrink-0 py-2.5 px-3 rounded-xl border border-[#1f232b] bg-[#12151b] hover:bg-zinc-800 text-zinc-300 hover:text-white font-semibold text-xs transition-all active:scale-[0.98] flex items-center justify-center gap-1.5 cursor-pointer"
            title="Apply selected slots to all 7 days of the week"
          >
            <Copy className="w-3.5 h-3.5 text-emerald-400" />
            <span>Apply to All Days</span>
          </button>
        )}
        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="flex-1 py-2.5 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-60 text-zinc-950 font-bold text-xs transition-all active:scale-[0.98] flex items-center justify-center gap-1.5 cursor-pointer"
        >
          {saving ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>Saving...</span>
            </>
          ) : (
            <>
              <Check className="w-3.5 h-3.5" />
              <span>{submitLabel}</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
