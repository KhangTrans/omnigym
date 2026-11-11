"use client";

import React, { useMemo } from "react";
import useSWR from "swr";
import {
  Award,
  CalendarCheck,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  MessageSquare,
  Star,
  Users,
} from "lucide-react";

import { useAuth } from "@/app/AuthProvider";
import {
  Avatar,
  ButtonLink,
  Grid,
  OPage,
  Panel,
  TextLink,
} from "@/components/ops/kit";
import { StatCard } from "@/components/shared/StatCard";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { formatDate } from "@/lib/format";
import type { MyTrainerCustomer } from "../customers/types";
import type { TrainerCertificateItem } from "../certificates/TrainerCertificates";

interface TrainerPersonalScheduleResponse {
  totalSessions: number;
  scheduledSessions: number;
  completedSessions: number;
  rescheduledSessions: number;
  cancelledSessions: number;
  sessions: Array<{
    sessionId: string;
    customerName: string;
    date: string;
    startTime: string;
    endTime: string;
    status: string;
    focusArea?: string;
  }>;
}

export function TrainerDashboard() {
  const { user } = useAuth();
  const trainerName = user?.fullName || "Personal Trainer";

  // 1. Fetch real customer list
  const { data: customers = [] } = useSWR<MyTrainerCustomer[]>(
    "/api/trainers/me/customers"
  );

  // 2. Fetch real certificate list
  const { data: certificates = [] } = useSWR<TrainerCertificateItem[]>(
    "/api/trainers/certificates"
  );

  // 3. Fetch real schedule
  const { data: scheduleData } = useSWR<TrainerPersonalScheduleResponse>(
    "/api/trainers/me/schedules"
  );

  // Today's sessions
  const todayStr = useMemo(() => new Date().toISOString().split("T")[0], []);
  const todaySessions = useMemo(() => {
    if (!scheduleData?.sessions) return [];
    return scheduleData.sessions.filter((s) => s.date === todayStr);
  }, [scheduleData, todayStr]);

  // Certificates pending review
  const pendingCerts = useMemo(() => {
    return certificates.filter((c) => (c.status || "").toUpperCase() === "PENDING");
  }, [certificates]);

  const activeCustomersCount = customers.filter(
    (c) => (c.status || "").toUpperCase() === "ACTIVE"
  ).length;

  return (
    <OPage
      area="trainer"
      title="Personal Trainer Dashboard"
      description={`Hello ${trainerName}, you have ${todaySessions.length} training session${todaySessions.length === 1 ? "" : "s"} scheduled today.`}
      actions={
        <ButtonLink to="/trainer/calendar">
          <CalendarDays className="size-4" /> View Schedule
        </ButtonLink>
      }
    >
      <Grid cols={4}>
        <StatCard
          label="Total Clients"
          value={String(customers.length)}
          hint={`${activeCustomersCount} active`}
          icon={Users}
        />
        <StatCard
          label="Completed Sessions"
          value={String(scheduleData?.completedSessions ?? 0)}
          hint="Total completed sessions"
          icon={CheckCircle2}
        />
        <StatCard
          label="Reschedule Requests"
          value={String(scheduleData?.rescheduledSessions ?? 0)}
          hint="Sessions rescheduled"
          icon={CalendarCheck}
        />
        <StatCard
          label="Certifications"
          value={String(certificates.length)}
          hint={`${pendingCerts.length} pending review`}
          icon={Star}
        />
      </Grid>

      <div className="grid gap-6 lg:grid-cols-3">
        <Panel
          title="Today's Training Schedule"
          className="lg:col-span-2"
          action={<TextLink to="/trainer/calendar">Full Schedule</TextLink>}
        >
          {todaySessions.length === 0 ? (
            <div className="py-8 text-center text-xs text-zinc-500">
              You have no training sessions scheduled today.
            </div>
          ) : (
            <ul className="divide-y divide-zinc-800/40">
              {todaySessions.map((s) => (
                <li key={s.sessionId} className="flex flex-wrap items-center gap-3 py-3">
                  <div className="w-24 text-sm font-semibold text-emerald-400 font-mono">
                    {s.startTime}–{s.endTime}
                  </div>
                  <Avatar name={s.customerName} />
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-white text-sm">{s.customerName}</p>
                    <p className="text-xs text-zinc-400">
                      {s.focusArea || "1-on-1 Personal Training"}
                    </p>
                  </div>
                  <StatusBadge status={s.status.toLowerCase()} />
                  {s.status.toUpperCase() === "SCHEDULED" ? (
                    <ButtonLink
                      variant="outline"
                      to="/trainer/calendar"
                    >
                      Details
                    </ButtonLink>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel title="Certifications Pending Review">
          {pendingCerts.length === 0 ? (
            <div className="py-8 text-center text-xs text-zinc-500">
              No certifications pending review.
            </div>
          ) : (
            pendingCerts.map((c) => (
              <div
                key={c.id}
                className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-3.5 space-y-1 mb-2"
              >
                <p className="font-semibold text-white text-sm">{c.name}</p>
                <p className="text-xs text-zinc-400">
                  {c.issueDate ? `Issued: ${formatDate(c.issueDate)} · ` : ""}{c.issuer}
                </p>
                <div className="mt-2">
                  <TextLink to="/trainer/certificates/$id" params={{ id: c.id }}>
                    View Details
                  </TextLink>
                </div>
              </div>
            ))
          )}
        </Panel>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Panel title="Quick Actions" className="lg:col-span-3">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <ButtonLink variant="outline" to="/trainer/lesson-plans/create">
              <ClipboardList className="size-4 text-zinc-400" /> Create Lesson Plan
            </ButtonLink>
            <ButtonLink variant="outline" to="/trainer/calendar">
              <CalendarCheck className="size-4 text-zinc-400" /> View Schedule
            </ButtonLink>
            <ButtonLink variant="outline" to="/trainer/days-off">
              <CalendarDays className="size-4 text-zinc-400" /> Request Time Off
            </ButtonLink>
            <ButtonLink variant="outline" to="/trainer/certificates">
              <Award className="size-4 text-zinc-400" /> Upload Certificate
            </ButtonLink>
          </div>
        </Panel>
      </div>
    </OPage>
  );
}
