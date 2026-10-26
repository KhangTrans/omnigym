"use client";

import React from "react";
import useSWR from "swr";
import { RefreshCw, Sparkles, Calendar, PackagePlus } from "lucide-react";

import { Avatar, ButtonLink, OPage, TextLink } from "@/components/ops/kit";
import { DataTable, type Column } from "@/components/shared/DataTable";
import { ErrorState } from "@/components/shared/states";
import { formatDate } from "@/lib/format";
import { Button } from "@/components/ui/button";

import type { MyTrainerCustomer } from "./types";
import { CustomerProgressCell } from "./CustomerProgressCell";
import { CustomerStatusBadge } from "./CustomerStatusBadge";

export function TrainerCustomers() {
  const {
    data: customers = [],
    error,
    isLoading,
    isValidating,
    mutate,
  } = useSWR<MyTrainerCustomer[]>("/api/trainers/me/customers");

  const cols: Column<MyTrainerCustomer>[] = [
    {
      key: "customer",
      header: "Học viên",
      sortable: true,
      value: (c) => c.fullName,
      cell: (c) => (
        <div className="flex items-center gap-3">
          <Avatar name={c.fullName} className="size-8 text-xs shrink-0" />
          <div className="flex flex-col">
            <TextLink to="/trainer/customers/$id" params={{ id: c.customerId }}>
              {c.fullName}
            </TextLink>
            <span className="text-[11px] font-mono text-zinc-400">
              {c.customerCode}
            </span>
          </div>
        </div>
      ),
    },
    {
      key: "package",
      header: "Gói tập",
      value: (c) => c.packageName,
      cell: (c) => {
        const hasExtra =
          c.additionalPackages && c.additionalPackages.length > 0;
        const extraTooltip = hasExtra
          ? c.additionalPackages!
              .map(
                (p) =>
                  `• ${p.packageName} (Còn ${p.remainingSessions}/${p.totalSessions} buổi - Hạn ${formatDate(p.endDate)})`
              )
              .join("\n")
          : "";

        return (
          <div className="flex flex-col gap-1">
            <span className="font-medium text-zinc-200">{c.packageName}</span>
            {hasExtra && (
              <div className="flex items-center gap-1">
                <span
                  title={extraTooltip}
                  className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-semibold bg-blue-500/15 text-blue-300 border border-blue-500/30 cursor-help"
                >
                  <PackagePlus className="w-2.5 h-2.5" />
                  <span>+{c.additionalPackages!.length} gói khác</span>
                </span>
              </div>
            )}
          </div>
        );
      },
    },
    {
      key: "progress",
      header: "Tiến độ",
      sortable: true,
      value: (c) => c.progressPercentage,
      cell: (c) => (
        <CustomerProgressCell
          completedSessions={c.completedSessions}
          totalSessions={c.totalSessions}
          progressPercentage={c.progressPercentage}
        />
      ),
    },
    {
      key: "duration",
      header: "Thời hạn",
      sortable: true,
      value: (c) => c.startDate,
      cell: (c) => (
        <div className="text-xs text-zinc-300">
          <span>{formatDate(c.startDate)}</span>
          <span className="mx-1 text-zinc-500">➔</span>
          <span>{formatDate(c.endDate)}</span>
        </div>
      ),
    },
    {
      key: "weight",
      header: "Cân nặng",
      sortable: true,
      value: (c) => c.latestWeight ?? 0,
      cell: (c) => (
        <span className="text-xs text-zinc-300">
          {c.latestWeight != null
            ? `${c.latestWeight.toFixed(1).replace(".", ",")} kg`
            : "Chưa ghi nhận"}
        </span>
      ),
    },
    {
      key: "lastSession",
      header: "Buổi gần nhất",
      sortable: true,
      value: (c) => c.lastSessionDate || "",
      cell: (c) => (
        <span className="text-xs text-zinc-300">
          {c.lastSessionDate ? formatDate(c.lastSessionDate) : "Chưa có buổi tập"}
        </span>
      ),
    },
    {
      key: "status",
      header: "Trạng thái",
      cell: (c) => (
        <CustomerStatusBadge
          status={c.status}
          remainingSessions={c.remainingSessions}
        />
      ),
    },
    {
      key: "actions",
      header: "Thao tác",
      cell: (c) => (
        <div className="flex items-center gap-1.5">
          <ButtonLink
            to="/trainer/customers/$id"
            params={{ id: c.customerId }}
            variant="outline"
            className="h-7 px-2 border-emerald-500/30 bg-emerald-950/20 text-emerald-300 hover:bg-emerald-500/20 hover:text-emerald-200 text-xs flex items-center gap-1"
          >
            <Calendar className="size-3 text-emerald-400" />
            <span>Lịch tập</span>
          </ButtonLink>
          <ButtonLink
            to="/trainer/customers/$id/ai-plan"
            params={{ id: c.customerId }}
            variant="outline"
            className="h-7 px-2 border-cyan-500/30 bg-cyan-950/20 text-cyan-300 hover:bg-cyan-500/20 hover:text-cyan-200 text-xs flex items-center gap-1"
          >
            <Sparkles className="size-3 text-cyan-400" />
            <span>AI Plan</span>
          </ButtonLink>
        </div>
      ),
    },
  ];

  return (
    <OPage
      area="trainer"
      title="Danh sách học viên"
      description={`${customers.length} học viên đang được bạn hướng dẫn.`}
      actions={
        <Button
          variant="outline"
          size="sm"
          onClick={() => mutate()}
          disabled={isLoading || isValidating}
          className="border-white/[0.08] bg-[#090d14] text-zinc-300 hover:bg-white/[0.06] hover:text-white rounded-lg text-xs"
        >
          <RefreshCw
            className={`mr-1.5 size-3.5 ${isValidating ? "animate-spin" : ""}`}
          />
          Làm mới
        </Button>
      }
    >
      {error ? (
        <ErrorState
          title="Không thể tải danh sách học viên"
          description="Đã xảy ra lỗi khi kết nối tới máy chủ. Vui lòng kiểm tra lại kết nối mạng và thử lại."
          onRetry={() => mutate()}
        />
      ) : (
        <DataTable
          data={customers}
          columns={cols}
          loading={isLoading}
          searchPlaceholder="Tìm kiếm theo tên hoặc mã học viên..."
          emptyTitle="Chưa có học viên nào được phân công"
          emptyDescription="Hiện tại bạn chưa có hợp đồng huấn luyện viên cá nhân nào đang phụ trách."
          filters={[
            {
              key: "st",
              label: "Trạng thái",
              options: [
                { label: "Đang hoạt động", value: "ACTIVE" },
                { label: "Hết hạn", value: "EXPIRED" },
                { label: "Chờ kích hoạt", value: "PENDING" },
                { label: "Đã hủy", value: "CANCELLED" },
              ],
              match: (c, v) => c.status === v,
            },
          ]}
        />
      )}
    </OPage>
  );
}
