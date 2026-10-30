"use client";

import React from "react";
import {
  CalendarDays,
  QrCode,
  UserCheck,
  ShieldCheck,
  ShieldAlert,
  Flame,
  CheckCircle2,
} from "lucide-react";
import {
  CheckInDayOfWeekItem,
  CheckInMethodBreakdownItem,
  CheckInStatusBreakdownItem,
} from "./types";

interface CheckInDayOfWeekChartProps {
  dayOfWeekData: CheckInDayOfWeekItem[];
  methodData: CheckInMethodBreakdownItem[];
  statusData: CheckInStatusBreakdownItem[];
  loading?: boolean;
}

export function CheckInDayOfWeekChart({
  dayOfWeekData,
  methodData,
  statusData,
  loading,
}: CheckInDayOfWeekChartProps) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <div className="p-5 bg-[#111622] border border-white/[0.07] rounded-xl h-72 animate-pulse" />
        <div className="p-5 bg-[#111622] border border-white/[0.07] rounded-xl h-72 animate-pulse" />
      </div>
    );
  }

  // Filter out any legacy FACE method if it ever appears in response
  const filteredMethodData = methodData.filter(
    (item) => item.method.toUpperCase() !== "FACE"
  );

  const getMethodIcon = (method: string) => {
    switch (method.toUpperCase()) {
      case "QR":
        return <QrCode className="w-4 h-4 text-emerald-400" />;
      default:
        return <UserCheck className="w-4 h-4 text-amber-400" />;
    }
  };

  const getMethodColor = (method: string) => {
    switch (method.toUpperCase()) {
      case "QR":
        return "bg-emerald-500";
      default:
        return "bg-amber-500";
    }
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
      {/* 1. Mật Độ Theo Thứ Trong Tuần */}
      <div className="p-4 sm:p-5 bg-[#111622] border border-white/[0.07] rounded-xl space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-white/[0.08]">
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-blue-500/10 text-blue-400 border border-blue-500/20">
              <CalendarDays className="w-4 h-4" />
            </span>
            <div>
              <h3 className="text-sm sm:text-base font-semibold text-white tracking-normal">
                Day-of-Week Traffic Distribution
              </h3>
              <p className="text-[11px] sm:text-xs text-zinc-400 mt-0.5">
                Identify peak days of the week to optimize staff shift scheduling
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-3 pt-1">
          {dayOfWeekData.map((day) => (
            <div key={day.dayIndex} className="space-y-1">
              <div className="flex items-center justify-between text-xs gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className={`font-medium truncate ${
                      day.isBusiest
                        ? "text-amber-400 font-semibold"
                        : "text-zinc-300"
                    }`}
                  >
                    {day.dayName}
                  </span>
                  {day.isBusiest && (
                    <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold uppercase bg-amber-500/15 text-amber-300 border border-amber-500/20 flex items-center gap-1 shrink-0">
                      <Flame className="w-2.5 h-2.5" />
                      Busiest
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2 sm:gap-3 shrink-0 tabular-nums">
                  <span className="text-zinc-400 text-[11px] hidden sm:inline">
                    Avg: <strong className="text-zinc-200 font-semibold">{day.averageCheckIns}</strong> visits/day
                  </span>
                  <span className="font-semibold text-white text-right">
                    {day.totalCheckIns} visits ({day.percentage}%)
                  </span>
                </div>
              </div>

              {/* Progress bar */}
              <div className="h-1.5 w-full bg-white/[0.06] rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    day.isBusiest
                      ? "bg-amber-400"
                      : "bg-blue-500"
                  }`}
                  style={{ width: `${Math.max(day.percentage, 2)}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 2. Cơ Cấu Phương Thức & Trạng Thái Thẻ */}
      <div className="p-4 sm:p-5 bg-[#111622] border border-white/[0.07] rounded-xl space-y-5">
        {/* Phương thức check-in */}
        <div className="space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-white/[0.08]">
            <h3 className="text-sm sm:text-base font-semibold text-white tracking-normal">
              Check-in Method Breakdown
            </h3>
            <span className="text-xs text-zinc-400">QR Code & Front Desk</span>
          </div>

          <div className="space-y-2.5">
            {filteredMethodData.map((item) => (
              <div
                key={item.method}
                className="p-3 rounded-lg bg-[#090d14] border border-white/[0.08] space-y-2"
              >
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="p-1 rounded-md bg-white/[0.05]">
                      {getMethodIcon(item.method)}
                    </span>
                    <span className="font-medium text-zinc-200">
                      {item.methodName}
                    </span>
                  </div>
                  <div className="font-semibold text-white flex items-center gap-1.5 tabular-nums">
                    <span>{item.count} visits</span>
                    <span className="text-zinc-400">({item.percentage}%)</span>
                  </div>
                </div>

                <div className="h-1.5 w-full bg-white/[0.06] rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${getMethodColor(item.method)}`}
                    style={{ width: `${Math.max(item.percentage, 2)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Trạng thái vào cổng */}
        <div className="space-y-3 pt-2 border-t border-white/[0.08]">
          <h4 className="text-xs font-semibold text-zinc-300 uppercase tracking-wider">
            Check-in Pass Validation Status
          </h4>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {statusData.map((item) => {
              const isSuccess = item.status === "SUCCESS";
              return (
                <div
                  key={item.status}
                  className={`p-3.5 rounded-lg border flex flex-col justify-between ${
                    isSuccess
                      ? "bg-emerald-500/5 border-emerald-500/20 text-emerald-400"
                      : "bg-rose-500/5 border-rose-500/20 text-rose-400"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-zinc-300">
                      {item.statusName}
                    </span>
                    {isSuccess ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    ) : (
                      <ShieldAlert className="w-4 h-4 text-rose-400" />
                    )}
                  </div>
                  <div className="mt-2">
                    <p className="text-lg font-bold text-white tabular-nums">
                      {item.count}{" "}
                      <span className="text-xs font-normal text-zinc-400">visits</span>
                    </p>
                    <p className="text-[11px] font-medium mt-0.5 tabular-nums">
                      {item.percentage}% of total
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
