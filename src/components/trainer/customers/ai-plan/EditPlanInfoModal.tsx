"use client";

import React from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export interface EditPlanInfoModalState {
  isOpen: boolean;
  planName: string;
  goal: string;
  durationWeeks: number;
}

interface EditPlanInfoModalProps {
  modalState: EditPlanInfoModalState;
  onClose: () => void;
  onSave: (updated: { planName: string; goal: string; durationWeeks: number }) => void;
}

export function EditPlanInfoModal({
  modalState,
  onClose,
  onSave,
}: EditPlanInfoModalProps) {
  const [form, setForm] = React.useState({
    planName: modalState.planName,
    goal: modalState.goal,
    durationWeeks: modalState.durationWeeks,
  });

  React.useEffect(() => {
    setForm({
      planName: modalState.planName,
      goal: modalState.goal,
      durationWeeks: modalState.durationWeeks,
    });
  }, [modalState]);

  if (!modalState.isOpen || typeof document === "undefined") return null;

  return createPortal(
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 sm:p-6 overflow-y-auto overscroll-contain">
      <div
        className="fixed inset-0 bg-black/80 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      <div className="relative w-full max-w-md rounded-2xl bg-[#111622] border border-white/[0.1] shadow-2xl overflow-hidden z-10 flex flex-col my-auto max-h-[90dvh]">
        <div className="flex items-center justify-between px-4 py-3 sm:px-5 sm:py-4 border-b border-white/[0.08] bg-[#111622]">
          <h3 className="text-sm font-bold text-white tracking-tight">
            Edit Workout Plan Overview
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="size-8 rounded-lg text-zinc-400 hover:text-white flex items-center justify-center hover:bg-white/[0.04] transition cursor-pointer"
          >
            <X className="size-4" />
          </button>
        </div>

        <div className="p-4 sm:p-5 space-y-3.5">
          <div>
            <label className="text-xs font-semibold text-zinc-300 block mb-1">
              Plan Name
            </label>
            <Input
              value={form.planName}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, planName: e.target.value }))
              }
              className="bg-[#090d14] border-white/[0.08] text-xs h-10 sm:h-9 text-white"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-zinc-300 block mb-1">
              Primary Goal
            </label>
            <select
              value={form.goal}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, goal: e.target.value }))
              }
              className="w-full rounded-lg border border-white/[0.08] bg-[#090d14] px-2.5 py-2 text-xs text-white h-10 sm:h-9"
            >
              <option value="FAT_LOSS">Fat Loss &amp; Toning</option>
              <option value="MUSCLE_GAIN">Hypertrophy &amp; Muscle Gain</option>
              <option value="STRENGTH">Maximum Strength</option>
              <option value="GENERAL_FITNESS">General Fitness &amp; Endurance</option>
            </select>
          </div>

          <div>
            <label className="text-xs font-semibold text-zinc-300 block mb-1">
              Plan Duration (Weeks)
            </label>
            <Input
              type="number"
              min={1}
              max={16}
              value={form.durationWeeks}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  durationWeeks: Number(e.target.value),
                }))
              }
              className="bg-[#090d14] border-white/[0.08] text-xs font-mono text-white h-10 sm:h-9"
            />
          </div>
        </div>

        <div className="px-4 py-3 sm:px-5 sm:py-3 border-t border-white/[0.08] bg-[#0c1018] flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onClose}
            className="w-full sm:w-auto text-xs border-white/[0.08] bg-[#111622] text-zinc-300 h-10 sm:h-8"
          >
            Cancel
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={() => onSave(form)}
            className="w-full sm:w-auto bg-emerald-500 hover:bg-emerald-400 text-zinc-950 text-xs font-semibold h-10 sm:h-8"
          >
            Save Plan Details
          </Button>
        </div>
      </div>
    </div>,
    document.body
  );
}
