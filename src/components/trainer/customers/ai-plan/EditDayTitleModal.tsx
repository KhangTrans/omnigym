"use client";

import React from "react";
import { createPortal } from "react-dom";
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
            Edit Session Title
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="size-8 rounded-lg text-zinc-400 hover:text-white flex items-center justify-center hover:bg-white/[0.04] transition cursor-pointer"
          >
            <X className="size-4" />
          </button>
        </div>

        <div className="p-4 sm:p-5 space-y-3">
          <label className="text-xs font-semibold text-zinc-300 block">
            Session Title
          </label>
          <Input
            value={dayTitle}
            onChange={(e) => setDayTitle(e.target.value)}
            placeholder="e.g., Session 1: Upper Body - Chest & Triceps"
            className="bg-[#090d14] border-white/[0.08] text-xs h-10 sm:h-9 text-white"
          />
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
            onClick={() => onSave(modalState.dayIndex, dayTitle)}
            className="w-full sm:w-auto bg-emerald-500 hover:bg-emerald-400 text-zinc-950 text-xs font-semibold h-10 sm:h-8"
          >
            Save Title
          </Button>
        </div>
      </div>
    </div>,
    document.body
  );
}
