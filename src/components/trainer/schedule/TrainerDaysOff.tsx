"use client";

import React, { useState, useEffect, useCallback } from "react";
import { toast } from "@/lib/toast";
import { api } from "@/lib/api-client";
import { OPage, Panel, Field } from "@/components/ops/kit";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Calendar,
  AlertTriangle,
  Clock,
  ShieldCheck,
  Loader2,
  PlusCircle,
  Trash2,
} from "lucide-react";

interface DayOffItem {
  id: string;
  offDate: string;
  dayName?: string | null;
  dayOfWeek?: number | null;
  reason?: string | null;
  status: string;
  isUpcoming?: boolean;
}

export function TrainerDaysOff() {
  const getMinDate = () => {
    const d = new Date();
    d.setDate(d.getDate() + 7);
    return d.toISOString().split("T")[0];
  };

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [confirmTarget, setConfirmTarget] = useState<{ id: string; date: string } | null>(null);
  const [upcomingDayOffs, setUpcomingDayOffs] = useState<DayOffItem[]>([]);
  const [history, setHistory] = useState<DayOffItem[]>([]);

  // Form states
  const [offDate, setOffDate] = useState<string>(getMinDate());
  const [reason, setReason] = useState<string>("Personal leave and recovery");

  const fetchDaysOff = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get<{
        statusCode: number;
        data: {
          upcomingDayOffs: DayOffItem[];
          daysOffHistory: DayOffItem[];
        };
      }>("/api/trainers/me/days-off");

      if (res?.data) {
        setUpcomingDayOffs(res.data.upcomingDayOffs || []);
        setHistory(res.data.daysOffHistory || []);
      }
    } catch (err: any) {
      console.error("Failed to load trainer days off:", err);
      toast.error(err?.message || "Could not retrieve days-off information.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDaysOff();
  }, [fetchDaysOff]);

  const handleRegisterDayOff = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!offDate) {
      toast.error("Please select a date for your day off.");
      return;
    }

    // Verify 7-day rule on client
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const target = new Date(offDate);
    target.setHours(0, 0, 0, 0);
    const diffDays = Math.ceil((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

    if (diffDays < 7) {
      toast.error("Day off registration must be submitted at least 7 days in advance.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.post<{
        statusCode: number;
        message: string;
        data: any;
      }>("/api/trainers/me/days-off", {
        offDate,
        reason: reason.trim() || undefined,
      });

      toast.success(res?.message || "Day off registered successfully.");
      setOffDate(getMinDate());
      setReason("Personal leave and recovery");
      await fetchDaysOff();
    } catch (err: any) {
      console.error("Failed to register day off:", err);
      toast.error(err?.message || "Could not register day off. Please check for conflicting sessions.");
    } finally {
      setSubmitting(false);
    }
  };

  const isCancellable = (offDateStr: string): boolean => {
    try {
      const dayOffStart = new Date(offDateStr + "T00:00:00");
      const hoursRemaining =
        (dayOffStart.getTime() - Date.now()) / (1000 * 60 * 60);
      return hoursRemaining >= 12;
    } catch {
      return false;
    }
  };

  const handleOpenCancelConfirm = (id: string, dateStr: string) => {
    if (!isCancellable(dateStr)) {
      toast.error(
        "Cannot cancel a day off within 12 hours of the scheduled date or after it has started."
      );
      return;
    }
    setConfirmTarget({ id, date: dateStr });
  };

  const handleConfirmDelete = async () => {
    if (!confirmTarget) return;

    setDeletingId(confirmTarget.id);
    try {
      await api.delete(`/api/trainers/me/days-off/${confirmTarget.id}`);
      toast.success("Day off canceled successfully. Working schedule reopened.");
      setConfirmTarget(null);
      await fetchDaysOff();
    } catch (err: any) {
      console.error("Failed to delete day off:", err);
      toast.error(err?.message || "Could not cancel day off.");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <OPage
      area="trainer"
      title="Day-off Registration"
      description="Register individual days off in advance according to gym operational policies."
    >
      <div className="space-y-6">
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Panel 1: Register Single Day Off */}
          <Panel title="Register Day Off">
            {loading ? (
              <div className="py-12 flex flex-col items-center justify-center gap-2 text-zinc-400">
                <Loader2 className="w-6 h-6 animate-spin text-emerald-400" />
                <p className="text-xs">Loading day off data...</p>
              </div>
            ) : (
              <form onSubmit={handleRegisterDayOff} className="space-y-5">
                <div className="space-y-4">
                  <Field label="Select Day Off Date (At least 7 days in advance)">
                    <Input
                      type="date"
                      value={offDate}
                      min={getMinDate()}
                      onChange={(e) => setOffDate(e.target.value)}
                      className="bg-[#090d14] border-zinc-800 text-zinc-200 text-xs"
                      required
                    />
                  </Field>

                  <Field label="Reason (Optional)">
                    <Textarea
                      rows={3}
                      value={reason}
                      onChange={(e) => setReason(e.target.value)}
                      placeholder="e.g., Personal rest and recovery, family event..."
                      className="bg-[#090d14] border-zinc-800 text-zinc-200 text-xs"
                      maxLength={255}
                    />
                  </Field>
                </div>

                <div className="rounded-xl border border-white/[0.08] bg-zinc-900/60 p-3.5 space-y-1.5 text-xs text-zinc-400">
                  <div className="flex items-center gap-1.5 text-emerald-400 font-semibold">
                    <ShieldCheck className="w-4 h-4 shrink-0" />
                    <span>Schedule Governance Policy</span>
                  </div>
                  <ul className="list-disc list-inside space-y-1 text-[11px] text-zinc-400 leading-relaxed">
                    <li>Submission must occur at least 7 days prior to the requested day off.</li>
                    <li>If you have confirmed member sessions already scheduled on this date, registration will be blocked until those sessions are rescheduled.</li>
                    <li>Once approved, only this specific date will be locked across your working calendar.</li>
                  </ul>
                </div>

                <Button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-medium text-xs py-2.5 cursor-pointer flex items-center justify-center gap-2"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Registering...</span>
                    </>
                  ) : (
                    <>
                      <PlusCircle className="w-3.5 h-3.5" />
                      <span>Register Day Off</span>
                    </>
                  )}
                </Button>
              </form>
            )}
          </Panel>

          {/* Panel 2: Upcoming Days Off & Protection Guidelines */}
          <div className="space-y-6">
            <Panel title="Upcoming Registered Days Off">
              {loading ? (
                <div className="py-6 text-center text-zinc-500 text-xs">Loading...</div>
              ) : upcomingDayOffs.length === 0 ? (
                <div className="py-6 text-center text-zinc-500 text-xs">
                  No upcoming days off registered.
                </div>
              ) : (
                <ul className="divide-y divide-zinc-800/40">
                  {upcomingDayOffs.map((d) => (
                    <li
                      key={d.id}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-3 text-xs"
                    >
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-white text-xs">
                            {d.offDate}
                          </span>
                          {d.dayName && (
                            <span className="text-[11px] text-emerald-400 font-semibold">
                              ({d.dayName})
                            </span>
                          )}
                          <StatusBadge
                            tone={d.status === "APPROVED" ? "success" : "warning"}
                            label={d.status}
                          />
                        </div>
                        <p className="text-[11px] text-zinc-400 line-clamp-1">
                          {d.reason || "Personal day off"}
                        </p>
                      </div>

                      {isCancellable(d.offDate) ? (
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={deletingId === d.id}
                          onClick={() => handleOpenCancelConfirm(d.id, d.offDate)}
                          className="border-red-500/30 text-red-400 hover:bg-red-500/10 hover:text-red-300 text-xs shrink-0 flex items-center gap-1.5 cursor-pointer self-end sm:self-auto"
                        >
                          <Trash2 className="w-3 h-3" />
                          {deletingId === d.id ? "Cancelling..." : "Cancel"}
                        </Button>
                      ) : (
                        <span
                          className="text-[10px] text-zinc-500 font-medium px-2 py-1 rounded bg-zinc-800/80 border border-zinc-700/50 select-none self-end sm:self-auto"
                          title="Cancellations are locked within 12 hours of the scheduled day off"
                        >
                          Locked (&lt; 12h)
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </Panel>

            <Panel title="Schedule Protection Guidelines">
              <div className="space-y-3 text-xs text-zinc-300">
                <div className="flex items-start gap-3 p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-300">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-400" />
                  <div className="space-y-1">
                    <p className="font-semibold text-white text-xs">Session Conflict Notice</p>
                    <p className="text-[11px] leading-relaxed text-amber-200/90">
                      Existing client appointments on your chosen day will prevent day-off registration. Please negotiate and reschedule conflicting sessions before registering.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3 rounded-xl bg-zinc-900/70 border border-white/[0.06] text-zinc-400">
                  <Calendar className="w-4 h-4 shrink-0 mt-0.5 text-emerald-400" />
                  <div className="space-y-1">
                    <p className="font-semibold text-white text-xs">Calendar Auto-Lock</p>
                    <p className="text-[11px] leading-relaxed">
                      Once registered, the designated date is automatically locked across your working calendar and lesson planning tools to prevent double-booking.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3 rounded-xl bg-zinc-900/70 border border-white/[0.06] text-zinc-400">
                  <Clock className="w-4 h-4 shrink-0 mt-0.5 text-blue-400" />
                  <div className="space-y-1">
                    <p className="font-semibold text-white text-xs">Day-off Cancellation Policy</p>
                    <p className="text-[11px] leading-relaxed">
                      You can cancel an upcoming registered day off at least 12 hours before the date begins to reopen client booking availability. Cancellations within 12 hours are restricted to preserve operational stability.
                    </p>
                  </div>
                </div>
              </div>
            </Panel>
          </div>
        </div>

        {/* Confirmation Modal */}
        <Dialog open={!!confirmTarget} onOpenChange={(open) => !open && setConfirmTarget(null)}>
          <DialogContent className="max-w-md bg-[#0e131f] border-zinc-800 text-zinc-100 p-6 rounded-2xl">
            <DialogHeader className="space-y-2.5 text-left">
              <div className="w-10 h-10 rounded-full bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-400">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <DialogTitle className="text-base font-bold text-white">
                Cancel Day Off Confirmation
              </DialogTitle>
              <DialogDescription className="text-xs text-zinc-400 leading-relaxed">
                Are you sure you want to cancel your registered day off on{" "}
                <span className="font-semibold text-emerald-400">{confirmTarget?.date}</span>?
                Your working calendar and client booking availability will be reopened immediately.
              </DialogDescription>
            </DialogHeader>

            <DialogFooter className="mt-6 flex flex-row justify-end gap-2.5">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={deletingId !== null}
                onClick={() => setConfirmTarget(null)}
                className="border-zinc-700 bg-zinc-800/60 hover:bg-zinc-800 text-zinc-300 text-xs px-4 py-2 cursor-pointer"
              >
                Keep Day Off
              </Button>
              <Button
                type="button"
                size="sm"
                disabled={deletingId !== null}
                onClick={handleConfirmDelete}
                className="bg-red-600 hover:bg-red-500 text-white font-medium text-xs px-4 py-2 cursor-pointer flex items-center gap-1.5"
              >
                {deletingId ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Cancelling...</span>
                  </>
                ) : (
                  <>
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Confirm Cancel</span>
                  </>
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </OPage>
  );
}
