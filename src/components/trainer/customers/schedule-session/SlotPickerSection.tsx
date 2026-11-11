"use client";

import React from "react";
import { Clock, CheckCircle2 } from "lucide-react";
import { StandardSlot } from "./types";

export interface SlotStatusItem extends StandardSlot {
  isBooked: boolean;
  bookedSession: any;
  isUnder12hNotice: boolean;
  isTrainerBusy: boolean;
  trainerBusySess: any;
  isTrainerDayOff: boolean;
  isAvailable: boolean;
  isLockedBusy: boolean;
  isOpen: boolean;
  isSelectable: boolean;
}

interface SlotPickerSectionProps {
  slotNumber: number;
  onSelectSlot: (slotNumber: number, startTime: string, endTime: string) => void;
  slotStatuses: SlotStatusItem[];
}

export function SlotPickerSection({
  slotNumber,
  onSelectSlot,
  slotStatuses,
}: SlotPickerSectionProps) {
  const groups = [
    {
      period: "morning",
      label: "Morning (05:00 - 10:30)",
      slots: slotStatuses.filter((s) => s.period === "morning"),
    },
    {
      period: "afternoon",
      label: "Afternoon (11:00 - 16:30)",
      slots: slotStatuses.filter((s) => s.period === "afternoon"),
    },
    {
      period: "evening",
      label: "Evening (17:00 - 20:30)",
      slots: slotStatuses.filter((s) => s.period === "evening"),
    },
  ];

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <label className="text-xs font-bold text-zinc-200 flex items-center gap-1.5">
          <Clock className="w-3.5 h-3.5 text-blue-400" />
          <span>Select 1 of 8 standard gym time slots:</span>
        </label>
      </div>

      <div className="space-y-2.5">
        {groups.map((group) => (
          <div key={group.period} className="space-y-1.5">
            <span className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider block">
              {group.label}
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {group.slots.map((slot) => {
                const isSelected = slotNumber === slot.slotNumber;

                // Case: Trainer has conflict with another client session
                if (slot.isTrainerBusy) {
                  return (
                    <div
                      key={slot.slotNumber}
                      className="p-2.5 rounded-xl border border-rose-900/40 bg-rose-950/20 text-left opacity-75 flex flex-col justify-between min-h-[64px] cursor-not-allowed"
                      title={`You already have a session with another client (${slot.trainerBusySess?.customer?.fullName || "Another client"}) during this slot`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-bold text-xs text-rose-400/90">
                          {slot.name}
                        </span>
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-300 border border-rose-500/30 shrink-0">
                          Trainer Conflict
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-[11px] mt-1 gap-1">
                        <span className="truncate max-w-[130px] text-zinc-400 text-[10px]">
                          {slot.trainerBusySess?.customer?.fullName
                            ? `Teaching: ${slot.trainerBusySess.customer.fullName}`
                            : "Another session booked"}
                        </span>
                        <span className="font-mono text-[10px] text-zinc-500 shrink-0">
                          {slot.startTime} - {slot.endTime}
                        </span>
                      </div>
                    </div>
                  );
                }

                // Case: Trainer day off
                if (slot.isTrainerDayOff) {
                  return (
                    <div
                      key={slot.slotNumber}
                      className="p-2.5 rounded-xl border border-zinc-900 bg-zinc-950/40 text-left opacity-40 cursor-not-allowed flex flex-col justify-between min-h-[64px]"
                      title="This date is your scheduled time off"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-xs text-zinc-500">
                          {slot.name}
                        </span>
                        <span className="text-[10px] font-semibold text-amber-400 bg-amber-500/10 px-1.5 py-0.5 rounded border border-amber-500/20">
                          Trainer Off
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-[11px] font-mono text-zinc-600 mt-1">
                        <span>
                          {slot.startTime} - {slot.endTime}
                        </span>
                        <span className="text-[10px]">90m</span>
                      </div>
                    </div>
                  );
                }

                // Case: Slot already has a session booked (isBooked)
                if (slot.isBooked) {
                  return (
                    <div
                      key={slot.slotNumber}
                      className="p-2.5 rounded-xl border border-amber-600/30 bg-amber-950/20 text-left opacity-85 flex flex-col justify-between min-h-[64px] cursor-not-allowed"
                      title={`Session already scheduled: ${slot.bookedSession?.planName || "Personal session"}`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-bold text-xs text-amber-400/90">
                          {slot.name}
                        </span>
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30 shrink-0">
                          Booked
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-[11px] mt-1 gap-1">
                        <span className="truncate max-w-[130px] text-zinc-300 font-semibold text-[10px]">
                          {slot.bookedSession?.planName || "Personal session"}
                        </span>
                        <span className="font-mono text-[10px] text-zinc-400 shrink-0">
                          {slot.startTime} - {slot.endTime}
                        </span>
                      </div>
                    </div>
                  );
                }

                // Case: Under 12h notice
                if (slot.isUnder12hNotice) {
                  return (
                    <div
                      key={slot.slotNumber}
                      className="p-2.5 rounded-xl border border-zinc-900 bg-zinc-950/40 text-left opacity-40 cursor-not-allowed flex flex-col justify-between min-h-[64px]"
                      title="Sessions must be scheduled at least 12 hours in advance"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-xs text-zinc-500">
                          {slot.name}
                        </span>
                        <span className="text-[10px] font-semibold text-rose-400 bg-rose-500/10 px-1.5 py-0.5 rounded border border-rose-500/20">
                          Requires 12h notice
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-[11px] font-mono text-zinc-600 mt-1">
                        <span>
                          {slot.startTime} - {slot.endTime}
                        </span>
                        <span className="text-[10px]">90m</span>
                      </div>
                    </div>
                  );
                }

                // Case: Client configured availability and is busy
                if (slot.isLockedBusy) {
                  return (
                    <div
                      key={slot.slotNumber}
                      className="p-2.5 rounded-xl border border-zinc-900 bg-zinc-950/40 text-left opacity-40 cursor-not-allowed flex flex-col justify-between min-h-[64px]"
                      title="Client has configured availability and is busy in this slot"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-xs text-zinc-500">
                          {slot.name}
                        </span>
                        <span className="text-[10px] text-zinc-500">
                          Client busy
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-[11px] font-mono text-zinc-600 mt-1">
                        <span>
                          {slot.startTime} - {slot.endTime}
                        </span>
                        <span className="text-[10px]">90m</span>
                      </div>
                    </div>
                  );
                }

                // Case: Client is free / preferred slot
                if (slot.isAvailable) {
                  return (
                    <button
                      key={slot.slotNumber}
                      type="button"
                      onClick={() =>
                        onSelectSlot(slot.slotNumber, slot.startTime, slot.endTime)
                      }
                      className={`p-2.5 rounded-xl border text-left transition-all flex flex-col justify-between min-h-[64px] ${
                        isSelected
                          ? "bg-emerald-500/20 border-emerald-500 text-white ring-2 ring-emerald-500 shadow-md shadow-emerald-500/10"
                          : "bg-emerald-950/20 border-emerald-500/35 text-zinc-200 hover:border-emerald-400 hover:bg-emerald-950/30"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-xs text-emerald-400">
                          {slot.name}
                        </span>
                        <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
                          <CheckCircle2 className="w-2.5 h-2.5" /> Free
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-[11px] font-mono text-zinc-200 mt-1">
                        <span>
                          {slot.startTime} - {slot.endTime}
                        </span>
                        <span className="text-[10px] text-emerald-400 font-semibold">
                          90m
                        </span>
                      </div>
                    </button>
                  );
                }

                // Case: Open slot (normal available)
                return (
                  <button
                    key={slot.slotNumber}
                    type="button"
                    onClick={() =>
                      onSelectSlot(slot.slotNumber, slot.startTime, slot.endTime)
                    }
                    className={`p-2.5 rounded-xl border text-left transition-all flex flex-col justify-between min-h-[64px] ${
                      isSelected
                        ? "bg-emerald-500/25 border-emerald-500 text-white ring-2 ring-emerald-500 shadow-md shadow-emerald-500/10"
                        : "bg-zinc-900/70 border-zinc-800 text-zinc-300 hover:border-zinc-700 hover:bg-zinc-800/80"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs text-zinc-200">
                        {slot.name}
                      </span>
                      <span className="text-[10px] text-zinc-400 bg-zinc-800 px-1.5 py-0.5 rounded">
                        Open
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-[11px] font-mono text-zinc-400 mt-1">
                      <span>
                        {slot.startTime} - {slot.endTime}
                      </span>
                      <span className="text-[10px] text-zinc-500">90m</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
