"use client";

import React, { useEffect, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { X, Pencil, User, Mail, Phone, Calendar, MapPin, ShieldCheck, Hash, Briefcase } from "lucide-react";
import { Manager, MANAGER_STATUS_CONFIG } from "./types";

interface ManagerDetailModalProps {
  manager: Manager | null;
  isOpen: boolean;
  onClose: () => void;
  onEdit?: (manager: Manager) => void;
}

const emptySubscribe = () => () => {};

export default function ManagerDetailModal({
  manager,
  isOpen,
  onClose,
  onEdit,
}: ManagerDetailModalProps) {
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  // Prevent background scroll when modal is open
  useEffect(() => {
    if (isOpen) {
      const originalStyle = window.getComputedStyle(document.body).overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = originalStyle;
      };
    }
  }, [isOpen]);

  if (!isOpen || !manager || !isClient) return null;

  const formatDate = (dateStr?: string | Date | null) => {
    if (!dateStr) return "Not updated";
    try {
      const raw = String(dateStr).trim();
      if (raw.includes("T")) {
        const parts = raw.split("T")[0].split("-");
        if (parts.length === 3) return `${parts[1]}/${parts[2]}/${parts[0]}`;
      } else if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
        const parts = raw.split("-");
        return `${parts[1]}/${parts[2]}/${parts[0]}`;
      }
      const d = new Date(raw);
      return isNaN(d.getTime()) ? String(dateStr) : d.toLocaleDateString("en-US");
    } catch {
      return String(dateStr);
    }
  };

  const statusConfig = MANAGER_STATUS_CONFIG[manager.status] || {
    label: manager.status,
    tone: "neutral",
  };

  const genderLabel =
    manager.gender === "MALE"
      ? "Male"
      : manager.gender === "FEMALE"
      ? "Female"
      : "Not specified";

  const modalContent = (
    <div
      onClick={onClose}
      className="fixed inset-0 z-[9999] flex items-center justify-center p-4 sm:p-6 bg-black/40 backdrop-blur-[2px] animate-fade-in"
      style={{ isolation: "isolate" }}
    >
      <div
        className="bg-[#111622] border border-white/[0.08] rounded-2xl w-full max-w-xl max-h-[82vh] flex flex-col shadow-2xl overflow-hidden text-left text-zinc-100"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Modal */}
        <div className="p-5 md:p-6 border-b border-white/[0.06] flex items-start justify-between bg-[#111622] shrink-0">
          <div className="space-y-1">
            <h3 className="text-base md:text-lg font-semibold text-white tracking-tight">
              Manager Profile Details
            </h3>
            <p className="text-xs font-medium text-emerald-400">
              {manager.fullName} ({manager.managerCode})
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-zinc-400 hover:text-white rounded-lg hover:bg-white/[0.05] transition-colors cursor-pointer"
            title="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-5 md:p-6 space-y-6 overflow-y-auto flex-1 min-h-0 overscroll-contain custom-scrollbar">
          {/* Group 1: Personal info */}
          <div className="space-y-3.5">
            <h4 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider flex items-center gap-1.5">
              <User className="w-4 h-4 text-emerald-400" />
              Personal Information
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {/* Full Name */}
              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                  Full Name
                </label>
                <div className="w-full px-3.5 py-2.5 bg-[#090d14] border border-white/[0.08] rounded-xl text-xs text-white font-medium">
                  {manager.fullName}
                </div>
              </div>

              {/* Manager Code */}
              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1.5 flex items-center gap-1">
                  <Hash className="w-3.5 h-3.5" /> Manager Code
                </label>
                <div className="w-full px-3.5 py-2.5 bg-[#090d14] border border-white/[0.08] rounded-xl text-xs text-emerald-400 font-mono font-medium">
                  {manager.managerCode}
                </div>
              </div>

              {/* Email */}
              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1.5 flex items-center gap-1">
                  <Mail className="w-3.5 h-3.5" /> Email Address
                </label>
                <div className="w-full px-3.5 py-2.5 bg-[#090d14] border border-white/[0.08] rounded-xl text-xs text-white truncate">
                  {manager.email}
                </div>
              </div>

              {/* Phone */}
              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1.5 flex items-center gap-1">
                  <Phone className="w-3.5 h-3.5" /> Phone Number
                </label>
                <div className="w-full px-3.5 py-2.5 bg-[#090d14] border border-white/[0.08] rounded-xl text-xs text-white font-mono">
                  {manager.phone || "—"}
                </div>
              </div>

              {/* Gender */}
              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                  Gender
                </label>
                <div className="w-full px-3.5 py-2.5 bg-[#090d14] border border-white/[0.08] rounded-xl text-xs text-white">
                  {genderLabel}
                </div>
              </div>

              {/* Date of Birth */}
              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1.5 flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" /> Date of Birth
                </label>
                <div className="w-full px-3.5 py-2.5 bg-[#090d14] border border-white/[0.08] rounded-xl text-xs text-white">
                  {formatDate(manager.dob)}
                </div>
              </div>

              {/* Hometown */}
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-zinc-400 mb-1.5 flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5" /> Hometown / Province
                </label>
                <div className="w-full px-3.5 py-2.5 bg-[#090d14] border border-white/[0.08] rounded-xl text-xs text-white">
                  {manager.hometown || "Not updated"}
                </div>
              </div>
            </div>
          </div>

          {/* Group 2: Scope & Access */}
          <div className="space-y-3.5 pt-2 border-t border-white/[0.07]">
            <h4 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              Access & Operations Scope
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {/* Scope */}
              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1.5 flex items-center gap-1">
                  <Briefcase className="w-3.5 h-3.5" /> Assigned Scope
                </label>
                <div className="w-full px-3.5 py-2.5 bg-[#090d14] border border-white/[0.08] rounded-xl text-xs text-white">
                  {manager.scope || "General operations, personnel and finance"}
                </div>
              </div>

              {/* Created Date */}
              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1.5 flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" /> Registration Date
                </label>
                <div className="w-full px-3.5 py-2.5 bg-[#090d14] border border-white/[0.08] rounded-xl text-xs text-white">
                  {formatDate(manager.createdAt)}
                </div>
              </div>

              {/* Account Status */}
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                  Account Status
                </label>
                <div className="w-full px-3.5 py-2.5 bg-[#090d14] border border-white/[0.08] rounded-xl text-xs flex items-center">
                  <span
                    className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border ${
                      statusConfig.tone === "success"
                        ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30"
                        : statusConfig.tone === "warning"
                        ? "bg-amber-500/10 text-amber-400 border-amber-500/30"
                        : "bg-zinc-500/10 text-zinc-400 border-zinc-500/30"
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        statusConfig.tone === "success"
                          ? "bg-emerald-400"
                          : statusConfig.tone === "warning"
                          ? "bg-amber-400"
                          : "bg-zinc-400"
                      }`}
                    />
                    {statusConfig.label}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex justify-end gap-3 p-4 md:p-5 border-t border-white/[0.06] bg-[#111622] shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium text-zinc-300 hover:text-white bg-[#090d14] border border-white/[0.08] rounded-xl hover:bg-white/[0.05] transition-colors cursor-pointer"
          >
            Close
          </button>

          {onEdit && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onEdit(manager);
              }}
              className="px-4 py-2 text-xs font-semibold rounded-xl bg-zinc-100 hover:bg-white text-zinc-950 shadow-xs transition-all flex items-center gap-2 cursor-pointer"
            >
              <Pencil className="w-3.5 h-3.5" />
              Edit Information
            </button>
          )}
        </div>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
}
