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
  const trainerName = user?.fullName || "Huấn luyện viên";

  // 1. Lấy danh sách học viên thực tế
  const { data: customers = [] } = useSWR<MyTrainerCustomer[]>(
    "/api/trainers/me/customers"
  );

  // 2. Lấy danh sách chứng chỉ thực tế
  const { data: certificates = [] } = useSWR<TrainerCertificateItem[]>(
    "/api/trainers/certificates"
  );

  // 3. Lấy thời khóa biểu thực tế
  const { data: scheduleData } = useSWR<TrainerPersonalScheduleResponse>(
    "/api/trainers/me/schedules"
  );

  // Ca tập hôm nay
  const todayStr = useMemo(() => new Date().toISOString().split("T")[0], []);
  const todaySessions = useMemo(() => {
    if (!scheduleData?.sessions) return [];
    return scheduleData.sessions.filter((s) => s.date === todayStr);
  }, [scheduleData, todayStr]);

  // Chứng chỉ đang chờ duyệt
  const pendingCerts = useMemo(() => {
    return certificates.filter((c) => (c.status || "").toUpperCase() === "PENDING");
  }, [certificates]);

  const activeCustomersCount = customers.filter(
    (c) => (c.status || "").toUpperCase() === "ACTIVE"
  ).length;

  return (
    <OPage
      area="trainer"
      title="Tổng quan huấn luyện viên"
      description={`Chào ${trainerName}, hôm nay bạn có ${todaySessions.length} buổi hướng dẫn theo lịch.`}
      actions={
        <ButtonLink to="/trainer/calendar">
          <CalendarDays className="size-4" /> Xem lịch
        </ButtonLink>
      }
    >
      <Grid cols={4}>
        <StatCard
          label="Tổng số học viên"
          value={String(customers.length)}
          hint={`${activeCustomersCount} đang hoạt động`}
          icon={Users}
        />
        <StatCard
          label="Buổi đã hoàn thành"
          value={String(scheduleData?.completedSessions ?? 0)}
          hint="Tổng các ca tập đã dạy"
          icon={CheckCircle2}
        />
        <StatCard
          label="Yêu cầu dời lịch"
          value={String(scheduleData?.rescheduledSessions ?? 0)}
          hint="Ca tập đã dời lịch"
          icon={CalendarCheck}
        />
        <StatCard
          label="Chứng chỉ chuyên môn"
          value={String(certificates.length)}
          hint={`${pendingCerts.length} đang chờ duyệt`}
          icon={Star}
        />
      </Grid>

      <div className="grid gap-6 lg:grid-cols-3">
        <Panel
          title="Lịch huấn luyện hôm nay"
          className="lg:col-span-2"
          action={<TextLink to="/trainer/calendar">Toàn bộ lịch</TextLink>}
        >
          {todaySessions.length === 0 ? (
            <div className="py-8 text-center text-xs text-zinc-500">
              Hôm nay bạn không có ca huấn luyện nào.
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
                      {s.focusArea || "Buổi tập cá nhân 1:1"}
                    </p>
                  </div>
                  <StatusBadge status={s.status.toLowerCase()} />
                  {s.status.toUpperCase() === "SCHEDULED" ? (
                    <ButtonLink
                      variant="outline"
                      to="/trainer/calendar"
                    >
                      Chi tiết
                    </ButtonLink>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel title="Chứng chỉ đang chờ duyệt">
          {pendingCerts.length === 0 ? (
            <div className="py-8 text-center text-xs text-zinc-500">
              Không có chứng chỉ nào đang chờ duyệt.
            </div>
          ) : (
            pendingCerts.map((c) => (
              <div
                key={c.id}
                className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-3.5 space-y-1 mb-2"
              >
                <p className="font-semibold text-white text-sm">{c.name}</p>
                <p className="text-xs text-zinc-400">
                  {c.issueDate ? `Ngày cấp: ${formatDate(c.issueDate)} · ` : ""}{c.issuer}
                </p>
                <div className="mt-2">
                  <TextLink to="/trainer/certificates/$id" params={{ id: c.id }}>
                    Xem chi tiết
                  </TextLink>
                </div>
              </div>
            ))
          )}
        </Panel>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Panel title="Thao tác nhanh" className="lg:col-span-3">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <ButtonLink variant="outline" to="/trainer/lesson-plans/create">
              <ClipboardList className="size-4 text-zinc-400" /> Tạo giáo án
            </ButtonLink>
            <ButtonLink variant="outline" to="/trainer/calendar">
              <CalendarCheck className="size-4 text-zinc-400" /> Xem lịch dạy
            </ButtonLink>
            <ButtonLink variant="outline" to="/trainer/days-off">
              <CalendarDays className="size-4 text-zinc-400" /> Đăng ký ngày nghỉ
            </ButtonLink>
            <ButtonLink variant="outline" to="/trainer/certificates">
              <Award className="size-4 text-zinc-400" /> Tải chứng chỉ
            </ButtonLink>
          </div>
        </Panel>
      </div>
    </OPage>
  );
}
