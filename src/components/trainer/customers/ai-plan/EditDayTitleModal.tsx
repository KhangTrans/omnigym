"use client";

import React from "react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export interface EditDayTitleModalState {
  isOpen: boolean;
  dayIndex: number;
  dayTitle: string;
}

interface EditDayTitleModalProps {
  modalState: EditDayTitleModalState;
  onClose: () => void;
  onSave: (dayIndex: number, newTitle: string) => void;
}

export function EditDayTitleModal({
  modalState,
  onClose,
  onSave,
}: EditDayTitleModalProps) {
  const [dayTitle, setDayTitle] = React.useState(modalState.dayTitle);

  React.useEffect(() => {
    setDayTitle(modalState.dayTitle);
  }, [modalState]);

  if (!modalState.isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 overflow-y-auto overscroll-contain">
      <div
        className="fixed inset-0 bg-black/80 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      <div className="relative w-full max-w-md rounded-2xl bg-[#111622] border border-white/[0.1] shadow-2xl overflow-hidden z-10 flex flex-col my-auto">
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.08] bg-[#111622]">
          <h3 className="text-sm font-bold text-white tracking-tight">
            Edit Session Title
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded text-zinc-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-3">
          <label className="text-xs font-semibold text-zinc-300 block">
            Session Title
          </label>
          <Input
            value={dayTitle}
            onChange={(e) => setDayTitle(e.target.value)}
            placeholder="e.g., Session 1: Upper Body - Chest & Triceps"
            className="bg-[#090d14] border-white/[0.08] text-xs text-white"
          />
        </div>

        <div className="px-5 py-3 border-t border-white/[0.08] bg-[#0c1018] flex items-center justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onClose}
            className="text-xs border-white/[0.08] bg-[#111622] text-zinc-300"
          >
            Cancel
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={() => onSave(modalState.dayIndex, dayTitle)}
            className="bg-emerald-500 hover:bg-emerald-400 text-zinc-950 text-xs font-semibold"
          >
            Save Title
          </Button>
        </div>
      </div>
    </div>
  );
}
