"use client";

import React from "react";
import {
  AlertTriangle,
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
  ActivityList,
  Avatar,
  ButtonLink,
  Grid,
  OPage,
  Panel,
  TextLink,
} from "@/components/ops/kit";
import { SimpleBarChart } from "@/components/shared/charts";
import { StatCard } from "@/components/shared/StatCard";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { formatDate } from "@/lib/format";

// Data Source: Dữ liệu mẫu (sau này thay bằng API: /api/trainer/dashboard)
import {
  ACTIVITY,
  CERTIFICATES,
  CUSTOMERS,
  ME,
  RESCHEDULES,
  SESSIONS,
  WEEKLY_COMPLETED,
  findCustomer,
} from "@/lib/mock/trainer";

export function TrainerDashboard() {
  const { user } = useAuth();
  const trainerName = user?.fullName || ME.name;

  // Lấy danh sách buổi tập hôm nay (thay bằng query theo ngày thực tế khi gắn API)
  const today = SESSIONS.filter((s) => s.date === "2026-09-25");
  const stalled = CUSTOMERS.filter((c) => c.status === "warning");

  return (
    <OPage
      area="trainer"
      title="Tổng quan huấn luyện viên"
      description={`Chào ${trainerName}, hôm nay thứ Sáu 25/09/2026 bạn có ${today.length} buổi hướng dẫn.`}
      actions={
        <ButtonLink to="/trainer/calendar">
          <CalendarDays className="size-4" /> Xem lịch
        </ButtonLink>
      }
    >
      <Grid cols={4}>
        <StatCard
          label="Tổng số học viên"
          value={String(CUSTOMERS.length)}
          hint="5 đang hoạt động"
          icon={Users}
        />
        <StatCard
          label="Buổi đã hoàn thành"
          value="164"
          hint="Tháng 9: 83 buổi"
          trend={{ value: "+8%", direction: "up" }}
          icon={CheckCircle2}
        />
        <StatCard
          label="Yêu cầu đổi lịch chờ"
          value={String(RESCHEDULES.filter((r) => r.status === "pending").length)}
          hint="Cần phản hồi trong 24 giờ"
          icon={CalendarCheck}
        />
        <StatCard
          label="Đánh giá trung bình"
          value={`${ME.rating}/5`}
          hint={`${ME.reviewCount} lượt đánh giá`}
          icon={Star}
        />
      </Grid>

      <div className="grid gap-6 lg:grid-cols-3">
        <Panel
          title="Lịch huấn luyện hôm nay"
          className="lg:col-span-2"
          action={<TextLink to="/trainer/calendar">Toàn bộ lịch</TextLink>}
        >
          <ul className="divide-y divide-zinc-800/40">
            {today.map((s) => {
              const c = findCustomer(s.customerId);
              return (
                <li key={s.id} className="flex flex-wrap items-center gap-3 py-3">
                  <div className="w-24 text-sm font-semibold text-emerald-400 font-mono">
                    {s.start}–{s.end}
                  </div>
                  <Avatar name={c.name} />
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-white text-sm">{c.name}</p>
                    <p className="text-xs text-zinc-400">
                      {s.focus} · {s.room}
                    </p>
                  </div>
                  <StatusBadge status={s.status} />
                  {s.status === "scheduled" ? (
                    <ButtonLink
                      variant="outline"
                      to="/trainer/live-sessions/$id"
                      params={{ id: s.id }}
                    >
                      Bắt đầu
                    </ButtonLink>
                  ) : null}
                </li>
              );
            })}
          </ul>
        </Panel>

        <Panel title="Chứng chỉ đang chờ duyệt">
          {CERTIFICATES.filter((c) => c.status === "pending").map((c) => (
            <div
              key={c.id}
              className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-3.5 space-y-1"
            >
              <p className="font-semibold text-white text-sm">{c.name}</p>
              <p className="text-xs text-zinc-400">
                Gửi ngày {formatDate(c.issued)} · {c.issuer}
              </p>
              <div className="mt-2">
                <TextLink to="/trainer/certificates/$id" params={{ id: c.id }}>
                  Xem chi tiết
                </TextLink>
              </div>
            </div>
          ))}
          <p className="mt-3 text-xs text-zinc-400">
            1 chứng chỉ hết hạn, 1 bị từ chối cần tải lại.
          </p>
        </Panel>
      </div>

      <Panel title="Cảnh báo chững tiến độ">
        <div className="grid gap-3 md:grid-cols-2">
          {stalled.map((c) => (
            <div
              key={c.id}
              className="flex gap-3 rounded-xl border border-amber-500/30 bg-amber-500/5 p-4"
            >
              <AlertTriangle className="mt-0.5 size-5 shrink-0 text-amber-400" />
              <div className="flex-1 text-xs space-y-1">
                <p className="font-bold text-white text-sm">{c.name}</p>
                <p className="text-zinc-300">
                  Cân nặng chỉ thay đổi{" "}
                  {Math.abs(c.weight - c.startWeight).toFixed(1).replace(".", ",")}{" "}
                  kg sau {c.sessionsDone} buổi. Mục tiêu: {c.goal.toLowerCase()}.
                </p>
                <div className="mt-2 flex gap-4 pt-1">
                  <TextLink to="/trainer/customers/$id" params={{ id: c.id }}>
                    Xem chỉ số
                  </TextLink>
                  <TextLink to="/trainer/customers/$id/ai-plan" params={{ id: c.id }}>
                    Gợi ý điều chỉnh
                  </TextLink>
                </div>
              </div>
            </div>
          ))}
        </div>
      </Panel>

      <div className="grid gap-6 lg:grid-cols-3">
        <Panel title="Buổi hoàn thành theo tuần" className="lg:col-span-2">
          <SimpleBarChart
            data={WEEKLY_COMPLETED}
            xKey="week"
            series={[{ key: "sessions", name: "Buổi tập" }]}
          />
        </Panel>
        <Panel title="Thao tác nhanh">
          <div className="grid gap-2">
            <ButtonLink variant="outline" to="/trainer/lesson-plans/create">
              <ClipboardList className="size-4 text-emerald-400" /> Tạo giáo án
            </ButtonLink>
            <ButtonLink variant="outline" to="/trainer/reschedule/requests">
              <CalendarCheck className="size-4 text-amber-400" /> Xử lý đổi lịch
            </ButtonLink>
            <ButtonLink variant="outline" to="/trainer/days-off">
              <CalendarDays className="size-4 text-cyan-400" /> Đăng ký ngày nghỉ
            </ButtonLink>
            <ButtonLink variant="outline" to="/trainer/certificates">
              <Award className="size-4 text-purple-400" /> Tải chứng chỉ
            </ButtonLink>
            <ButtonLink variant="outline" to="/trainer/chat">
              <MessageSquare className="size-4 text-emerald-400" /> Nhắn học viên
            </ButtonLink>
          </div>
        </Panel>
      </div>

      <Panel title="Hoạt động gần đây">
        <ActivityList items={ACTIVITY} />
      </Panel>
    </OPage>
  );
}
