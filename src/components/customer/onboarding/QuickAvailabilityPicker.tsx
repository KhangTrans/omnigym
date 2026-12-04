"use client";

import React, { useState } from "react";
import { Calendar, Clock, Copy, Loader2, RotateCcw } from "lucide-react";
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
  initialSlots?: SavedAvailabilitySlot[];
}

function buildInitialSlotsMap(
  initialSlots?: SavedAvailabilitySlot[]
): Record<number, number[]> {
  if (!initialSlots || initialSlots.length === 0) return {};
  const map: Record<number, number[]> = {};
  for (const s of initialSlots) {
    const startHHMM = (s.startTime || "").slice(0, 5);
    const matched = STANDARD_SLOTS.find((st) => st.startTime === startHHMM);
    if (matched) {
      const existing = map[s.dayOfWeek] || [];
      if (!existing.includes(matched.id)) {
        map[s.dayOfWeek] = [...existing, matched.id].sort((a, b) => a - b);
      }
    }
  }
  return map;
}

/**
 * Inline weekly availability picker aligned with OmniGym's standard gym slots
 * so members can pick days & standard slots directly in onboarding or checkout.
 */
export function QuickAvailabilityPicker({
  onSaved,
  submitLabel = "Save Availability",
  compact = false,
  initialSlots,
}: QuickAvailabilityPickerProps) {
  const [activeDay, setActiveDay] = useState<number>(() => {
    if (initialSlots && initialSlots.length > 0) {
      const sortedDays = [...initialSlots]
        .map((s) => s.dayOfWeek)
        .sort((a, b) => a - b);
      return sortedDays[0] || 2;
    }
    return 2;
  });
  const [slotsByDay, setSlotsByDay] = useState<Record<number, number[]>>(() =>
    buildInitialSlotsMap(initialSlots)
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const currentDaySlots = slotsByDay[activeDay] || [];
  const totalSelectedCount = Object.values(slotsByDay).reduce(
    (sum, arr) => sum + arr.length,
    0
  );

  const toggleSlot = (slotId: number) => {
    setError(null);
    setSlotsByDay((prev) => {
      const existing = prev[activeDay] || [];
      const updated = existing.includes(slotId)
        ? existing.filter((id) => id !== slotId)
        : [...existing, slotId].sort((a, b) => a - b);
      return {
        ...prev,
        [activeDay]: updated,
      };
    });
  };

  const applyActiveSlotsToDays = (targetDays: number[]) => {
    setError(null);
    const sourceSlots =
      (slotsByDay[activeDay] || []).length > 0 ? slotsByDay[activeDay] : [7];
    setSlotsByDay((prev) => {
      const next = { ...prev };
      for (const day of targetDays) {
        next[day] = [...sourceSlots];
      }
      return next;
    });
  };

  const handleSave = async () => {
    const slots = Object.entries(slotsByDay).flatMap(([dayStr, slotIds]) => {
      const dayOfWeek = Number(dayStr);
      return slotIds.map((slotId) => {
        const slot = STANDARD_SLOTS.find((s) => s.id === slotId)!;
        return {
          dayOfWeek,
          startTime: slot.startTime,
          endTime: slot.endTime,
        };
      });
    });

    if (slots.length === 0) {
      setError("Please select at least 1 day and 1 gym slot.");
      return;
    }

    setSaving(true);
    setError(null);
    try {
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

  const activeDayLabel =
    DAYS_OF_WEEK.find((d) => d.value === activeDay)?.short || "Mon";

  return (
    <div className={`rounded-xl border border-[#1f232b] bg-[#0b0d11] ${compact ? "p-3.5 space-y-3" : "p-4 space-y-4"} text-left`}>
      <div className="flex items-center justify-end gap-2 pb-1 border-b border-white/[0.06]">
        <span className="text-[10px] text-zinc-500 font-mono">
          Total: {totalSelectedCount} slot(s)
        </span>
      </div>

      <div>
        <div className="flex items-center justify-between mb-2">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-emerald-400" />
            Select Day to Configure
          </span>
          <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
            <button
              type="button"
              onClick={() => applyActiveSlotsToDays([2, 3, 4, 5, 6, 7, 8])}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-zinc-800/80 hover:bg-zinc-700 text-zinc-300 transition cursor-pointer"
              title="Copy current day's slots to every day of the week"
            >
              <Copy className="w-2.5 h-2.5" />
              <span>All Week</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setError(null);
                setSlotsByDay({});
              }}
              disabled={totalSelectedCount === 0}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-zinc-800/80 hover:bg-red-500/20 hover:text-red-300 text-zinc-400 transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              title="Clear all selected slots"
            >
              <RotateCcw className="w-2.5 h-2.5" />
              <span>Clear All</span>
            </button>
          </div>
        </div>
        <div className="grid grid-cols-7 gap-1.5">
          {DAYS_OF_WEEK.map((d) => {
            const isEditing = activeDay === d.value;
            const count = (slotsByDay[d.value] || []).length;
            return (
              <button
                key={d.value}
                type="button"
                onClick={() => {
                  setError(null);
                  setActiveDay(d.value);
                }}
                className={`py-1.5 rounded-lg text-xs font-semibold border transition-all active:scale-[0.98] cursor-pointer flex flex-col items-center justify-center ${
                  isEditing
                    ? "bg-emerald-500/20 border-emerald-400 text-emerald-300 ring-1 ring-emerald-400/40"
                    : count > 0
                    ? "bg-emerald-500/10 border-emerald-500/35 text-emerald-400"
                    : "bg-[#12151b] border-[#1f232b] text-zinc-400 hover:text-zinc-200 hover:border-zinc-700"
                }`}
              >
                <span>{d.short}</span>
                {count > 0 && (
                  <span className="text-[9px] font-mono text-emerald-300 leading-none mt-0.5">
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between mb-2">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-emerald-400" />
            {activeDayLabel} Time Slots
          </span>
          <span className="text-[10px] text-zinc-500 font-mono">
            {currentDaySlots.length} selected on {activeDayLabel}
          </span>
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          {STANDARD_SLOTS.map((slot) => {
            const active = currentDaySlots.includes(slot.id);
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
        <button
          type="button"
          onClick={() => applyActiveSlotsToDays([2, 3, 4, 5, 6, 7, 8])}
          className="shrink-0 py-2.5 px-3 rounded-xl border border-[#1f232b] bg-[#12151b] hover:bg-zinc-800 text-zinc-300 hover:text-white font-semibold text-xs transition-all active:scale-[0.98] flex items-center justify-center gap-1.5 cursor-pointer"
          title={`Copy ${activeDayLabel}'s slots to all 7 days`}
        >
          <Copy className="w-3.5 h-3.5 text-emerald-400" />
          <span>Apply to All Days</span>
        </button>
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
            <span>{submitLabel}</span>
          )}
        </button>
      </div>
    </div>
  );
}
