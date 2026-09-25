"use client";

import React, { useState } from "react";
import { CalendarDays } from "lucide-react";

import { Avatar, ButtonLink, OPage } from "@/components/ops/kit";
import { ScheduleCalendar } from "@/components/shared/ScheduleCalendar";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

// Data Source: Dữ liệu mẫu (sau này thay bằng API: /api/trainer/sessions)
import { SESSIONS, findCustomer } from "@/lib/mock/trainer";

export function TrainerCalendar() {
  const [view, setView] = useState<"week" | "month">("week");

  const days = [
    "T2 21/09",
    "T3 22/09",
    "T4 23/09",
    "T5 24/09",
    "T6 25/09",
    "T7 26/09",
    "CN 27/09",
  ];
  const dates = [
    "2026-09-21",
    "2026-09-22",
    "2026-09-23",
    "2026-09-24",
    "2026-09-25",
    "2026-09-26",
    "2026-09-27",
  ];
  const hours = ["06:00", "06:30", "07:30", "17:00", "18:30"];

  return (
    <OPage
      area="trainer"
      title="Lịch hướng dẫn"
      description="Lịch dạy theo tuần hoặc tháng. Bấm vào buổi để xem chi tiết."
      actions={
        <div className="flex gap-2">
          <Button
            variant={view === "week" ? "default" : "outline"}
            onClick={() => setView("week")}
          >
            Tuần
          </Button>
          <Button
            variant={view === "month" ? "default" : "outline"}
            onClick={() => setView("month")}
          >
            Tháng
          </Button>
        </div>
      }
    >
      {view === "month" ? (
        <ScheduleCalendar
          initialMonth={new Date(2026, 8, 1)}
          events={SESSIONS.map((s) => ({
            id: s.id,
            day: Number(s.date.slice(8)),
            label: findCustomer(s.customerId).name,
            time: s.start,
            tone: s.status === "completed" ? "cyan" : "primary",
          }))}
        />
      ) : (
        <div className="card-surface overflow-x-auto bg-[#0c1424]/70 border border-[#1a2438] rounded-2xl">
          <table className="w-full min-w-[820px] text-sm">
            <thead>
              <tr className="bg-zinc-900/40">
                <th className="w-20 p-3 text-left text-xs font-semibold text-zinc-400">
                  Giờ
                </th>
                {days.map((d, i) => (
                  <th
                    key={d}
                    className={cn(
                      "p-3 text-left text-xs font-semibold",
                      dates[i] === "2026-09-25"
                        ? "text-emerald-400 font-bold"
                        : "text-zinc-400"
                    )}
                  >
                    {d}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {hours.map((h) => (
                <tr key={h} className="border-t border-[#1a2438]">
                  <td className="p-3 text-xs font-mono text-zinc-400">{h}</td>
                  {dates.map((d) => {
                    const s = SESSIONS.find((x) => x.date === d && x.start === h);
                    return (
                      <td key={d} className="h-20 p-1.5 align-top">
                        {s ? (
                          <div
                            className={cn(
                              "rounded-lg border p-2 text-xs transition-colors",
                              s.status === "completed"
                                ? "border-cyan-500/30 bg-cyan-500/10 text-cyan-200"
                                : "border-emerald-500/40 bg-emerald-500/10 text-emerald-200"
                            )}
                          >
                            <p className="font-bold truncate">
                              {findCustomer(s.customerId).name}
                            </p>
                            <p className="text-[11px] opacity-80">{s.room}</p>
                            <div className="mt-1 flex items-center justify-between">
                              <StatusBadge status={s.status} />
                              {s.status === "scheduled" ? (
                                <ButtonLink
                                  size="sm"
                                  variant="ghost"
                                  to="/trainer/live-sessions/$id"
                                  params={{ id: s.id }}
                                  className="h-6 px-1.5 text-[11px]"
                                >
                                  Bắt đầu
                                </ButtonLink>
                              ) : null}
                            </div>
                          </div>
                        ) : null}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </OPage>
  );
}
