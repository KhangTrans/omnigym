"use client";

import React, { useState } from "react";
import { createPortal } from "react-dom";
import {
  AlertTriangle,
  Trash2,
  X,
  Loader2,
  ShieldAlert,
  MapPin,
} from "lucide-react";
import { Facility } from "./types";
import { api } from "@/lib/api-client";

interface FacilityDeleteModalProps {
  facility: Facility | null;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (deletedId: string) => void;
  getAccessToken?: () => Promise<string | null> | string | null;
  showToast: {
    success: (title: string, desc?: string) => void;
    error: (title: string, desc?: string) => void;
  };
}

export default function FacilityDeleteModal({
  facility,
  isOpen,
  onClose,
  onSuccess,
  showToast,
}: FacilityDeleteModalProps) {
  const [isDeleting, setIsDeleting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (!isOpen || !facility) return null;

  const handleDelete = async () => {
    try {
      setIsDeleting(true);
      setErrorMessage(null);

      await api.delete(`/api/facilities/${facility.id}`);

      showToast.success(
        "Equipment Deleted Successfully",
        `Archived and removed equipment: ${facility.name}`
      );

      onSuccess(facility.id);
      onClose();
    } catch (err: any) {
      setErrorMessage(err.message || "An error occurred while deleting equipment.");
      showToast.error("Failed to Delete Equipment", err.message);
    } finally {
      setIsDeleting(false);
    }
  };

  return createPortal(
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
      <div className="bg-[#111622] border border-white/[0.08] rounded-2xl w-full max-w-md overflow-hidden flex flex-col shadow-2xl animate-scale-up text-zinc-300">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/[0.07] bg-[#111622]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-white tracking-wide">
                  Confirm Deletion / Retirement
                </h2>
              </div>
              <p className="text-xs text-zinc-400">Action removes asset from active operations</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-4">
          {errorMessage && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          <p className="text-xs text-zinc-300 leading-relaxed">
            Are you sure you want to remove the following equipment from active gym inventory?
          </p>

          {/* Asset Recap Card */}
          <div className="bg-[#090d14] p-4 rounded-xl border border-white/[0.08] space-y-2.5">
            <div className="flex items-center gap-3">
              <img
                src={
                  facility.imageUrl ||
                  "https://images.unsplash.com/photo-1540497077202-7c8a3999166f?w=600"
                }
                alt={facility.name}
                className="w-12 h-12 rounded-lg object-cover bg-black/40 border border-white/[0.08]"
                onError={(e) => {
                  (e.target as HTMLImageElement).src =
                    "https://images.unsplash.com/photo-1540497077202-7c8a3999166f?w=600";
                }}
              />
              <div className="flex-1 min-w-0">
                <h4 className="text-sm font-bold text-white truncate">
                  {facility.name}
                </h4>
                <div className="flex items-center gap-2 mt-1 text-[11px] text-zinc-400">
                  {facility.serialNumber && (
                    <span className="font-mono bg-[#111622] px-1.5 py-0.5 rounded border border-white/[0.08]">
                      {facility.serialNumber}
                    </span>
                  )}
                  {facility.manufacturer && (
                    <span className="truncate">{facility.manufacturer}</span>
                  )}
                </div>
              </div>
            </div>

            {facility.location && (
              <div className="text-[11px] text-zinc-400 flex items-center gap-1.5 pt-2 border-t border-white/[0.07]">
                <MapPin className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                <span className="truncate">Location: {facility.location}</span>
              </div>
            )}
          </div>

          {/* Soft-Delete Data Integrity Guarantee Notice */}
          <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-300 text-[11px] leading-relaxed flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-400" />
            <div>
              <strong className="font-semibold block text-amber-200 mb-0.5">
                Data Retention Policy (Soft-delete):
              </strong>
              The equipment will be marked inactive and hidden from active lists. All maintenance logs and historical records remain safely archived in the system database.
            </div>
          </div>
        </div>

        {/* Modal Footer Actions */}
        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-white/[0.07] bg-[#111622]">
          <button
            type="button"
            onClick={onClose}
            disabled={isDeleting}
            className="px-4 py-2 bg-[#090d14] hover:bg-white/[0.06] border border-white/[0.08] rounded-xl text-xs font-semibold text-zinc-300 hover:text-white transition-colors cursor-pointer"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={handleDelete}
            disabled={isDeleting}
            className="px-4 py-2 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-500 text-white shadow-lg shadow-rose-600/25 disabled:opacity-50 flex items-center gap-1.5 transition-all cursor-pointer"
          >
            {isDeleting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Deleting...
              </>
            ) : (
              <>
                <Trash2 className="w-4 h-4" />
                Confirm Deletion
              </>
            )}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
