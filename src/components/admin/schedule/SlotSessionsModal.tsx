"use client";

import React from "react";
import { createPortal } from "react-dom";
import { TrainerScheduleItem } from "./types";
import {
  CalendarDays,
  Clock,
  User,
  Award,
  Package,
  Eye,
  X,
  CheckCircle2,
  AlertCircle,
  History,
} from "lucide-react";

interface SlotSessionsModalProps {
  isOpen: boolean;
  onClose: () => void;
  date: string | null;
  timeSlot: string | null;
  sessions: TrainerScheduleItem[];
  onViewSessionDetail: (session: TrainerScheduleItem) => void;
}

const cleanTrainerName = (fullName: string) => {
  if (!fullName) return "";
  return fullName.replace(/^HLV\s+/i, "").trim();
};

export default function SlotSessionsModal({
  isOpen,
  onClose,
  date,
  timeSlot,
  sessions,
  onViewSessionDetail,
}: SlotSessionsModalProps) {
  if (!isOpen || !date || !timeSlot) return null;

  const isPast = (() => {
    try {
      const [startH, endH] = timeSlot
        .split(" - ")
        .map((s) => parseInt(s.split(":")[0], 10));
      const [year, month, day] = date.split("-").map(Number);
      const slotEndTime = new Date(year, month - 1, day, endH, 0, 0, 0);
      return slotEndTime.getTime() < Date.now();
    } catch {
      return false;
    }
  })();

  const formatDisplayDate = (dStr: string) => {
    try {
      const [year, month, day] = dStr.split("-").map(Number);
      const d = new Date(year, month - 1, day);
      return d.toLocaleDateString("vi-VN", {
        weekday: "long",
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      });
    } catch {
      return dStr;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "COMPLETED":
        return {
          bg: "bg-emerald-500/10 text-emerald-400 border-emerald-500/30",
          text: "Completed",
        };
      case "SCHEDULED":
        return {
          bg: "bg-blue-500/10 text-blue-400 border-blue-500/30",
          text: "Upcoming",
        };
      case "RESCHEDULED":
        return {
          bg: "bg-amber-500/10 text-amber-400 border-amber-500/30",
          text: "Rescheduled",
        };
      case "CANCELLED":
        return {
          bg: "bg-rose-500/10 text-rose-400 border-rose-500/30",
          text: "Cancelled",
        };
      default:
        return {
          bg: "bg-zinc-800 text-zinc-300 border-zinc-700",
          text: status,
        };
    }
  };

  return createPortal(
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
      <div className="bg-[#131b2e] border border-zinc-800 rounded-2xl w-full max-w-2xl h-[85dvh] max-h-[85dvh] overflow-hidden shadow-2xl animate-scale-up text-left text-zinc-100 flex flex-col">
        {/* Header */}
        <div className="p-5 border-b border-zinc-800/80 bg-zinc-950/40 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center border ${
                isPast
                  ? "bg-zinc-800/60 border-zinc-700 text-zinc-400"
                  : "bg-emerald-500/15 border-emerald-500/30 text-emerald-400"
              }`}
            >
              {isPast ? <History className="w-5 h-5" /> : <Clock className="w-5 h-5" />}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-black text-white uppercase tracking-wider">
                  Sessions in Time Slot
                </h3>
                <span
                  className={`text-[9px] font-black px-2 py-0.5 rounded-full border ${
                    isPast
                      ? "bg-zinc-800 text-zinc-400 border-zinc-700"
                      : "bg-emerald-500/20 text-emerald-300 border-emerald-500/40"
                  }`}
                >
                  {isPast ? "Past Slot" : "Upcoming Slot"}
                </span>
              </div>
              <p className="text-xs text-zinc-300 font-semibold mt-0.5">
                {formatDisplayDate(date)} • <span className="text-emerald-400 font-bold">{timeSlot}</span> ({sessions.length} sessions)
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-zinc-850 hover:bg-zinc-800 text-zinc-400 hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content list */}
        <div className="min-h-0 flex-1 p-5 overflow-y-auto space-y-3">
          {sessions.length === 0 ? (
            <div className="p-8 text-center text-zinc-400">
              <p className="text-xs">No sessions scheduled in this time slot.</p>
            </div>
          ) : (
            sessions.map((sess) => {
              const badge = getStatusBadge(sess.status);
              const startT = new Date(sess.startTime).toLocaleTimeString("vi-VN", {
                hour: "2-digit",
                minute: "2-digit",
              });
              const endT = new Date(sess.endTime).toLocaleTimeString("vi-VN", {
                hour: "2-digit",
                minute: "2-digit",
              });

              return (
                <div
                  key={sess.sessionId}
                  className={`p-4 rounded-xl border transition-all space-y-3 ${
                    isPast
                      ? "bg-zinc-900/40 border-zinc-800/80 hover:border-zinc-700"
                      : "bg-zinc-900/70 border-zinc-800 hover:border-emerald-500/40"
                  }`}
                >
                  {/* Top Bar: Time & Status */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-1 bg-zinc-950/80 rounded-lg text-xs font-black text-white border border-zinc-800">
                        {startT} — {endT}
                      </span>
                      {isPast && (
                        <span className="text-[10px] text-zinc-400 italic">
                          (Session has ended)
                        </span>
                      )}
                    </div>
                    <span
                      className={`text-[9px] font-black px-2.5 py-0.5 rounded-lg border uppercase ${badge.bg}`}
                    >
                      {badge.text}
                    </span>
                  </div>

                  {/* PT & Customer */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-zinc-800/60">
                    {/* PT */}
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-full bg-zinc-800 overflow-hidden shrink-0 border border-zinc-700">
                        {sess.trainer.avatarUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={sess.trainer.avatarUrl}
                            alt={sess.trainer.fullName}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-zinc-400 text-xs font-bold">
                            {sess.trainer.fullName.charAt(0)}
                          </div>
                        )}
                      </div>
                      <div>
                        <div className="text-xs font-black text-white">
                          HLV {cleanTrainerName(sess.trainer.fullName)}
                        </div>
                        <div className="text-[10px] text-zinc-400 line-clamp-1">
                          {sess.trainer.specialization || "Fitness Coach"}
                        </div>
                      </div>
                    </div>

                    {/* Customer */}
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-full bg-zinc-800 overflow-hidden shrink-0 border border-zinc-700">
                        {sess.customer.avatarUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={sess.customer.avatarUrl}
                            alt={sess.customer.fullName}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-zinc-400 text-xs font-bold">
                            {sess.customer.fullName.charAt(0)}
                          </div>
                        )}
                      </div>
                      <div>
                        <div className="text-xs font-black text-emerald-400">
                          {sess.customer.fullName}
                        </div>
                        <div className="text-[10px] text-zinc-400">
                          {sess.customer.phone || "OmniGym Member"}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Package & Action */}
                  <div className="pt-2 border-t border-zinc-800/60 flex items-center justify-between gap-2">
                    <div className="text-[11px] text-zinc-300">
                      <span>Plan: </span>
                      <strong className="text-white font-semibold">
                        {sess.package.name}
                      </strong>{" "}
                      <span className="text-blue-400 font-bold">
                        ({sess.package.remainingSessions}/{sess.package.totalSessions} sessions left)
                      </span>
                    </div>

                    <button
                      onClick={() => onViewSessionDetail(sess)}
                      className="px-3 py-1.5 bg-zinc-800 hover:bg-emerald-600 hover:text-zinc-950 text-white font-bold text-xs rounded-xl transition-all cursor-pointer flex items-center gap-1.5 shrink-0"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>View Details</span>
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-zinc-800/80 bg-zinc-950/30 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-white font-bold text-xs rounded-xl transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
