"use client";

import React, { useState, useMemo } from "react";
import useSWR from "swr";
import { useRouter } from "next/navigation";
import { toast } from "@/lib/toast";
import { Field, OPage, Panel } from "@/components/ops/kit";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { formatDate, formatTime } from "@/lib/format";
import { cn } from "@/lib/utils";
import { api } from "@/lib/api-client";
import { PersonalScheduleApiResponse, PersonalSessionItem } from "../calendar/types";
import { Loader2, Calendar, Clock, AlertCircle } from "lucide-react";

function formatLocalDate(d: Date): string {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function TrainerRescheduleCreate() {
  const router = useRouter();

  // Range from today to 30 days ahead
  const { startDate, endDate } = useMemo(() => {
    const start = new Date();
    const end = new Date();
    end.setDate(end.getDate() + 30);
    return {
      startDate: formatLocalDate(start),
      endDate: formatLocalDate(end),
    };
  }, []);

  const { data, isLoading, mutate } = useSWR<PersonalScheduleApiResponse>(
    `/api/trainers/me/schedules?startDate=${startDate}&endDate=${endDate}&status=SCHEDULED`,
    (url: string) => api.get(url)
  );

  const upcomingSessions = useMemo(() => {
    return (data?.sessions || []).filter(
      (s: PersonalSessionItem) => s.status === "SCHEDULED"
    );
  }, [data]);

  const [selectedSessionId, setSelectedSessionId] = useState<string>("");
  const [rescheduleDate, setRescheduleDate] = useState<string>("");
  const [rescheduleTime, setRescheduleTime] = useState<string>("");
  const [reason, setReason] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [formError, setFormError] = useState<string | null>(null);

  const selectedSession = useMemo(() => {
    return (
      upcomingSessions.find((s) => s.sessionId === selectedSessionId) ||
      upcomingSessions[0] ||
      null
    );
  }, [upcomingSessions, selectedSessionId]);

  // Handle session selection
  const handleSelectSession = (sessionId: string) => {
    setSelectedSessionId(sessionId);
    const target = upcomingSessions.find((s) => s.sessionId === sessionId);
    if (target) {
      const targetDate = new Date(target.startTime);
      const nextDay = new Date(targetDate);
      nextDay.setDate(nextDay.getDate() + 1);
      setRescheduleDate(formatLocalDate(nextDay));
      setRescheduleTime(formatTime(target.startTime));
      setFormError(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const currentSession = selectedSession;
    if (!currentSession) {
      toast.error("Please select a session to reschedule.");
      return;
    }

    if (!rescheduleDate || !rescheduleTime) {
      setFormError("Please select a proposed date and start time.");
      return;
    }

    if (reason.trim().length < 5) {
      setFormError("Reason must be at least 5 characters long.");
      return;
    }

    const proposedDateTime = new Date(`${rescheduleDate}T${rescheduleTime}:00`);
    if (isNaN(proposedDateTime.getTime())) {
      setFormError("Please select a valid date and time.");
      return;
    }

    // 1. Anti-past check
    if (proposedDateTime.getTime() <= Date.now()) {
      setFormError("Proposed time cannot be in the past.");
      return;
    }

    // 2. Anti-same check
    const currentStart = new Date(currentSession.startTime).getTime();
    if (proposedDateTime.getTime() === currentStart) {
      setFormError("Proposed time cannot be the same as the current session time.");
      return;
    }

    // 3. Current session 4-hour rule (BR-042, BR-043)
    const fourHoursMs = 4 * 60 * 60 * 1000;
    if (currentStart - Date.now() < fourHoursMs) {
      setFormError(
        "Rescheduling is only permitted at least 4 hours prior to session start time."
      );
      return;
    }

    // 4. Proposed slot 4-hour rule
    if (proposedDateTime.getTime() - Date.now() < fourHoursMs) {
      setFormError("Proposed time must be at least 4 hours from the current time.");
      return;
    }

    setIsSubmitting(true);
    setFormError(null);

    try {
      await api.post(
        `/api/workout-plans/sessions/${currentSession.sessionId}/trainer-reschedule-request`,
        {
          proposedStartTime: proposedDateTime.toISOString(),
          reason: reason.trim(),
        }
      );

      toast.success("Reschedule proposal submitted to customer successfully!");
      mutate();
      router.push("/trainer/calendar");
    } catch (err: unknown) {
      const errorObj = err as Error;
      setFormError(
        errorObj?.message || "Failed to submit reschedule proposal. Please try again!"
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <OPage
      area="trainer"
      title="Submit Reschedule Request"
      parent={{ label: "Calendar", to: "/trainer/calendar" }}
    >
      <form onSubmit={handleSubmit} className="grid gap-6 lg:grid-cols-3">
        <Panel title="Select Session to Reschedule" className="lg:col-span-2">
          {isLoading ? (
            <div className="flex items-center justify-center p-12 text-zinc-400 gap-2">
              <Loader2 className="size-5 animate-spin text-emerald-400" />
              <span>Loading upcoming sessions...</span>
            </div>
          ) : upcomingSessions.length === 0 ? (
            <div className="p-8 text-center text-zinc-400 border border-dashed border-zinc-800 rounded-2xl">
              <Calendar className="size-8 mx-auto text-zinc-600 mb-2" />
              <p className="text-sm font-semibold">No upcoming scheduled sessions found.</p>
              <p className="text-xs text-zinc-500 mt-1">
                Only active sessions with scheduled status can be proposed for reschedule.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5 max-h-[500px] overflow-y-auto pr-1">
              {upcomingSessions.map((s) => {
                const isSelected = (selectedSession?.sessionId || "") === s.sessionId;
                return (
                  <label
                    key={s.sessionId}
                    onClick={() => handleSelectSession(s.sessionId)}
                    className={cn(
                      "flex cursor-pointer items-center gap-3.5 rounded-2xl border p-4 transition-all text-left",
                      isSelected
                        ? "border-emerald-500/60 bg-emerald-500/10 shadow-xs"
                        : "border-zinc-800 bg-[#090d14] hover:border-zinc-700"
                    )}
                  >
                    <input
                      type="radio"
                      name="selectedSession"
                      checked={isSelected}
                      onChange={() => handleSelectSession(s.sessionId)}
                      className="accent-emerald-500"
                    />
                    <div className="flex-1 min-w-0 text-xs">
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <span className="font-bold text-white text-sm truncate">
                          {s.customer.fullName}
                        </span>
                        <span className="font-mono text-[11px] text-emerald-400 font-semibold bg-emerald-500/10 px-2 py-0.5 rounded-md border border-emerald-500/20">
                          {formatDate(s.startTime)} · {formatTime(s.startTime)}–{formatTime(s.endTime)}
                        </span>
                      </div>
                      <p className="text-zinc-400 text-xs mt-1 truncate">
                        {s.workoutPlanTitle || "1:1 Personal Training Session"} · Package: {s.package.name}
                      </p>
                      {s.rescheduleTime && (
                        <div className="mt-2 inline-flex items-center gap-1.5 text-[11px] text-amber-300 bg-amber-500/15 border border-amber-500/30 px-2 py-0.5 rounded-md">
                          <AlertCircle className="size-3 text-amber-400" />
                          <span>Pending proposal: {formatDate(s.rescheduleTime)} {formatTime(s.rescheduleTime)}</span>
                        </div>
                      )}
                    </div>
                  </label>
                );
              })}
            </div>
          )}
        </Panel>

        <Panel title="Proposed New Schedule">
          <div className="space-y-4">
            <Field label="Proposed Date">
              <Input
                type="date"
                required
                min={formatLocalDate(new Date())}
                value={rescheduleDate}
                onChange={(e) => setRescheduleDate(e.target.value)}
                className="bg-[#090d14] border-zinc-800"
              />
            </Field>

            <Field label="Proposed Start Time">
              <Input
                type="time"
                required
                min="06:00"
                max="21:00"
                value={rescheduleTime}
                onChange={(e) => setRescheduleTime(e.target.value)}
                className="bg-[#090d14] border-zinc-800"
              />
            </Field>

            <Field label="Reason for Reschedule">
              <Textarea
                rows={3}
                required
                minLength={5}
                maxLength={255}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Explain the reason for this reschedule proposal (min 5 characters)..."
                className="bg-[#090d14] border-zinc-800 resize-none text-xs"
              />
            </Field>

            <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-xl text-[11px] text-amber-300 leading-relaxed">
              <strong>Policy Note:</strong> Reschedule proposals require at least 4 hours advance notice and must fall within the customer active package validity.
            </div>

            {formError && (
              <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl text-xs text-rose-400">
                {formError}
              </div>
            )}

            <Button
              type="submit"
              disabled={isSubmitting || !selectedSession}
              className="w-full bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="size-4 animate-spin mr-2" />
                  <span>Submitting Proposal...</span>
                </>
              ) : (
                <span className="flex items-center gap-1.5 justify-center">
                  <Clock className="size-4" />
                  <span>Submit Proposal</span>
                </span>
              )}
            </Button>
          </div>
        </Panel>
      </form>
    </OPage>
  );
}
