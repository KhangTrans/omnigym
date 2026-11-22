"use client";

import React from "react";
import { createPortal } from "react-dom";
import { Layers, Upload, X } from "lucide-react";

interface WorkoutZoneModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingZoneId: string | null;
  zoneForm: {
    name: string;
    area: string;
    tag: string;
    image: string;
    description: string;
    highlights: string;
    equipments: string;
  };
  setZoneForm: React.Dispatch<React.SetStateAction<any>>;
  zoneImagePreview: string | null;
  setZoneImagePreview: React.Dispatch<React.SetStateAction<string | null>>;
  onFileSelect: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onSubmit: (e: React.FormEvent) => void;
}

export default function WorkoutZoneModal({
  isOpen,
  onClose,
  editingZoneId,
  zoneForm,
  setZoneForm,
  zoneImagePreview,
  setZoneImagePreview,
  onFileSelect,
  onSubmit,
}: WorkoutZoneModalProps) {
  if (!isOpen) return null;

  return createPortal(
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/80 backdrop-blur-md"
        onClick={onClose}
      />
      <div className="relative w-full max-w-2xl max-h-[90vh] bg-[#111622] border border-white/[0.08] rounded-2xl shadow-2xl overflow-hidden z-10 animate-scale-up flex flex-col">
        <div className="p-6 border-b border-white/[0.07] flex justify-between items-center bg-[#111622] shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-white/[0.06] border border-white/[0.08] text-white flex items-center justify-center">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-white">
                {editingZoneId ? "Edit Workout Space" : "Add New Workout Space"}
              </h3>
              <p className="text-[10px] text-zinc-400">
                Update training area details, equipment list, and showcase photo
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/[0.06] flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={onSubmit} className="p-6 space-y-4 overflow-y-auto flex-1">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-zinc-300">Workout Zone Name *</label>
              <input
                type="text"
                required
                placeholder="e.g., Free Weights & Resistance Zone"
                value={zoneForm.name}
                onChange={e => setZoneForm({ ...zoneForm, name: e.target.value })}
                className="w-full bg-[#090d14] border border-white/[0.08] rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-white/25"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-zinc-300">Floor Area</label>
              <input
                type="text"
                placeholder="e.g., 800 m², 500 m²..."
                value={zoneForm.area}
                onChange={e => setZoneForm({ ...zoneForm, area: e.target.value })}
                className="w-full bg-[#090d14] border border-white/[0.08] rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-white/25"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-zinc-300">Zone Category</label>
            <select
              value={zoneForm.tag}
              onChange={e => setZoneForm({ ...zoneForm, tag: e.target.value })}
              className="w-full bg-[#090d14] border border-white/[0.08] rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-white/25"
            >
              <option value="weights">Free Weights & Resistance (weights)</option>
              <option value="cardio">Cardio & Endurance (cardio)</option>
              <option value="studio">Yoga & GroupX Studio (studio)</option>
              <option value="recovery">Sauna & Recovery Lounge (recovery)</option>
              <option value="ai-lab">AI Body Metrics Lab (ai-lab)</option>
              <option value="combat">Combat Sports & Boxing (combat)</option>
              <option value="lounge">Lounge & Refreshment Bar (lounge)</option>
            </select>
          </div>

          {/* Image Upload for Zone */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-zinc-300">Zone Showcase Image</label>
            <div className="flex flex-col sm:flex-row gap-3">
              <label className="flex-1 flex flex-col items-center justify-center p-4 border border-dashed border-white/[0.08] hover:border-white/20 rounded-xl cursor-pointer bg-[#090d14] hover:bg-white/[0.02] transition-all group">
                <Upload className="w-5 h-5 text-zinc-500 group-hover:text-zinc-200 mb-1 transition-colors" />
                <span className="text-xs font-medium text-zinc-400 group-hover:text-zinc-200">
                  Upload image from device
                </span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={onFileSelect}
                  className="hidden"
                />
              </label>
              <input
                type="url"
                placeholder="Or enter image URL here..."
                value={zoneForm.image.startsWith("data:") ? "" : zoneForm.image}
                onChange={e => {
                  setZoneForm({ ...zoneForm, image: e.target.value });
                  setZoneImagePreview(e.target.value);
                }}
                className="flex-1 bg-[#090d14] border border-white/[0.08] rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-white/25 font-mono"
              />
            </div>

            {zoneImagePreview && (
              <div className="relative w-full h-32 rounded-xl overflow-hidden border border-white/[0.08] bg-[#090d14] mt-2">
                <img src={zoneImagePreview} alt="Zone Preview" className="w-full h-full object-cover" />
              </div>
            )}
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-zinc-300">Detailed Zone Description</label>
            <textarea
              rows={3}
              placeholder="Describe the space, ventilation system, training focus..."
              value={zoneForm.description}
              onChange={e => setZoneForm({ ...zoneForm, description: e.target.value })}
              className="w-full bg-[#090d14] border border-white/[0.08] rounded-xl px-3.5 py-2.5 text-xs text-zinc-300 leading-relaxed focus:outline-none focus:border-white/25"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-zinc-300">
              Key Highlights (One feature per line)
            </label>
            <textarea
              rows={3}
              placeholder="10+ Premium Squat & Power Racks&#10;Steel Dumbbells 1kg - 60kg&#10;Natural Hardwood Anti-Vibration Deadlift Platforms"
              value={zoneForm.highlights}
              onChange={e => setZoneForm({ ...zoneForm, highlights: e.target.value })}
              className="w-full bg-[#090d14] border border-white/[0.08] rounded-xl px-3.5 py-2.5 text-xs text-zinc-300 font-mono focus:outline-none focus:border-white/25"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-zinc-300">
              Equipment List (Comma separated)
            </label>
            <input
              type="text"
              placeholder="Eleiko Olympic Barbell, Rogue Squat Rack, Technogym Flat Bench"
              value={zoneForm.equipments}
              onChange={e => setZoneForm({ ...zoneForm, equipments: e.target.value })}
              className="w-full bg-[#090d14] border border-white/[0.08] rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-white/25"
            />
          </div>

          <div className="flex justify-end gap-3 pt-3 border-t border-white/[0.07] shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 bg-[#090d14] hover:bg-white/[0.06] border border-white/[0.08] text-zinc-300 hover:text-white text-xs font-semibold rounded-xl transition-all cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold text-xs rounded-xl shadow-xs transition-all cursor-pointer"
            >
              Save Zone
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body,
  );
}