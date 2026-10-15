"use client";

import React, { useEffect, useState, useMemo } from "react";
import { RefreshCw, Plus, Eye, Pencil } from "lucide-react";

import { OPage, TextLink, ButtonLink } from "@/components/ops/kit";
import { DataTable, type Column } from "@/components/shared/DataTable";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { formatDate } from "@/lib/format";
import { api } from "@/lib/api-client";

export interface UiLessonPlanItem {
  id: string;
  name: string;
  customerId?: string;
  customerName: string;
  customerCode?: string;
  avatarUrl?: string | null;
  goal: string;
  weeks: number;
  totalExercises: number;
  updated: string;
  status: "active" | "draft" | "archived" | "completed";
  daysPerWeek?: number;
}

export function TrainerLessonPlans() {
  const [plans, setPlans] = useState<UiLessonPlanItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  useEffect(() => {
    let isMounted = true;

    async function fetchLessonPlans() {
      try {
        setLoading(true);
        const json = await api.get<any>("/api/workout-plans/my-plans");

        if (json?.data && Array.isArray(json.data)) {
          const mapped: UiLessonPlanItem[] = json.data.map((item: any) => ({
            id: item.id,
            name: item.planName || "Giáo án tập luyện",
            customerId: item.customer?.id || "",
            customerName: item.customer?.fullName || "Chưa gán học viên",
            customerCode: item.customer?.customerCode || "",
            avatarUrl: item.customer?.avatarUrl || null,
            goal: item.goal || "Chưa xác định",
            weeks: item.durationWeeks || 1,
            totalExercises: item.totalExercises ?? 0,
            version: item.version || 1,
            updated: item.updatedAt || new Date().toISOString(),
            status:
              item.status === "ACTIVE"
                ? "active"
                : item.status === "DRAFT"
                  ? "draft"
                  : "archived",
            daysPerWeek: item.daysPerWeek || 1,
          }));

          if (isMounted) {
            setPlans(mapped);
            setLoading(false);
            return;
          }
        } else if (isMounted) {
          setPlans([]);
          setLoading(false);
          return;
        }
      } catch (err) {
        console.error("Lỗi khi tải danh sách giáo án từ database:", err);
        if (isMounted) {
          setPlans([]);
          setLoading(false);
        }
      }
    }

    fetchLessonPlans();

    return () => {
      isMounted = false;
    };
  }, [refreshTrigger]);

  const cols = useMemo<Column<UiLessonPlanItem>[]>(
    () => [
      {
        key: "name",
        header: "Tên giáo án",
        sortable: true,
        value: (p) => p.name,
        cell: (p) => (
          <TextLink to="/trainer/lesson-plans/$id" params={{ id: p.id }}>
            <span className="font-semibold text-white hover:text-emerald-400 transition-colors">
              {p.name}
            </span>
          </TextLink>
        ),
      },
      {
        key: "target",
        header: "Áp dụng cho",
        cell: (p) =>
          p.customerId ? (
            <div className="flex flex-col">
              <span className="font-medium text-emerald-400 text-xs">
                {p.customerName}
              </span>
              {p.customerCode && (
                <span className="text-[11px] text-zinc-400">
                  {p.customerCode}
                </span>
              )}
            </div>
          ) : (
            <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              Giáo án mẫu
            </span>
          ),
      },
      {
        key: "exercisesCount",
        header: "Số bài tập",
        sortable: true,
        value: (p) => p.totalExercises,
        cell: (p) => (
          <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            {p.totalExercises} bài tập
          </span>
        ),
      },
      {
        key: "goal",
        header: "Mục tiêu rèn luyện",
        value: (p) => p.goal,
        cell: (p) => <span className="text-zinc-200 text-xs">{p.goal}</span>,
      },
      {
        key: "updated",
        header: "Cập nhật",
        sortable: true,
        value: (p) => p.updated,
        cell: (p) => (
          <span className="text-zinc-400 text-xs">
            {formatDate(p.updated)}
          </span>
        ),
      },
      {
        key: "status",
        header: "Trạng thái",
        cell: (p) => {
          let label = "Đang áp dụng";
          let badgeStatus: "active" | "draft" | "expired" = "active";
          if (p.status === "draft") {
            label = "Bản nháp";
            badgeStatus = "draft";
          } else if (p.status === "archived" || p.status === "completed") {
            label = "Lưu trữ";
            badgeStatus = "expired";
          }
          return (
            <StatusBadge
              status={badgeStatus}
              label={label}
              className="w-32 justify-center"
            />
          );
        },
      },
      {
        key: "actions",
        header: "Thao tác",
        className: "text-right w-28 min-w-[110px]",
        cell: (p) => (
          <div className="flex items-center justify-end gap-1.5">
            <TextLink to="/trainer/lesson-plans/$id" params={{ id: p.id }}>
              <span
                className="w-8 h-8 flex items-center justify-center rounded-lg border border-sky-500/30 bg-sky-500/10 text-sky-400 hover:bg-sky-500/20 transition-all cursor-pointer"
                title="Xem chi tiết giáo án"
              >
                <Eye className="w-4 h-4" />
              </span>
            </TextLink>
            {p.status !== "archived" ? (
              <TextLink
                to="/trainer/lesson-plans/$id/edit"
                params={{ id: p.id }}
              >
                <span
                  className="w-8 h-8 flex items-center justify-center rounded-lg border border-emerald-500/30 bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 transition-all cursor-pointer"
                  title="Chỉnh sửa giáo án"
                >
                  <Pencil className="w-4 h-4" />
                </span>
              </TextLink>
            ) : (
              <div className="w-8 h-8" />
            )}
          </div>
        ),
      },
    ],
    [],
  );

  return (
    <OPage
      area="trainer"
      title="Danh sách giáo án"
      actions={
        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setRefreshTrigger((prev) => prev + 1)}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-zinc-300 hover:text-white bg-zinc-800/80 hover:bg-zinc-700/80 border border-zinc-700/60 rounded-lg transition-colors disabled:opacity-50"
            title="Làm mới danh sách"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`}
            />
            <span>Làm mới</span>
          </button>
          <ButtonLink to="/trainer/lesson-plans/create">
            <Plus className="w-3.5 h-3.5 mr-1" />
            <span>Tạo giáo án</span>
          </ButtonLink>
        </div>
      }
    >
      <DataTable
        data={plans}
        columns={cols}
        loading={loading}
        searchPlaceholder="Tìm giáo án theo tên, mục tiêu..."
        filters={[
          {
            key: "status",
            label: "Trạng thái",
            options: [
              { label: "Đang áp dụng", value: "active" },
              { label: "Bản nháp", value: "draft" },
              { label: "Lưu trữ", value: "archived" },
            ],
            match: (p, v) => p.status === v,
          },
        ]}
      />
    </OPage>
  );
}
