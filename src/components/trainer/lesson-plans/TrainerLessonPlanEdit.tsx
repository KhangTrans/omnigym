"use client";

import React, { useEffect, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { ButtonLink, OPage } from "@/components/ops/kit";
import { EmptyState, LoadingState } from "@/components/shared/states";
import { api } from "@/lib/api-client";
import { useId } from "../useId";
import { PlanBuilder, type LessonPlanInitial, type PlanDay } from "./TrainerLessonPlanBuilder";

const PLANS = { label: "Danh sách giáo án", to: "/trainer/lesson-plans" };

const DAY_NAMES: Record<number, string> = {
  2: "Thứ 2",
  3: "Thứ 3",
  4: "Thứ 4",
  5: "Thứ 5",
  6: "Thứ 6",
  7: "Thứ 7",
  8: "Chủ nhật",
};

export function TrainerLessonPlanEdit() {
  const id = useId();
  const [initialData, setInitialData] = useState<LessonPlanInitial | null>(null);
  const [planInfo, setPlanInfo] = useState<{
    name: string;
    version: number;
    status: string;
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function fetchPlan() {
      if (!id) {
        setErrorMsg("Không tìm thấy mã giáo án cần chỉnh sửa.");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setErrorMsg(null);
        const res = await api.get<any>(`/api/workout-plans/${id}`);

        if (isMounted) {
          if (res?.data) {
            const plan = res.data;
            setPlanInfo({
              name: plan.planName,
              version: plan.version || 1,
              status: plan.status,
            });

            // Nhóm các bài tập theo ngày trong tuần (dayOfWeek)
            const dayMap: Record<number, any[]> = {};
            (plan.details || []).forEach((d: any) => {
              if (!dayMap[d.dayOfWeek]) {
                dayMap[d.dayOfWeek] = [];
              }
              dayMap[d.dayOfWeek]!.push({
                exerciseId: d.exercise?.id || d.ex_id,
                sets: d.targetSets,
                reps: d.targetReps,
                weight: d.targetWeightKg !== null ? d.targetWeightKg : undefined,
                rest: d.restSeconds ? `${d.restSeconds}s` : "60 giây",
              });
            });

            const sortedDays: PlanDay[] = Object.keys(dayMap)
              .map(Number)
              .sort((a, b) => a - b)
              .map((dayNum, idx) => ({
                day: DAY_NAMES[dayNum] || `Thứ ${dayNum}`,
                title: `Buổi ${idx + 1}`,
                items: dayMap[dayNum] || [],
              }));

            setInitialData({
              id: plan.id,
              name: plan.planName,
              customerId: plan.customer?.id || "",
              goal: plan.goal,
              weeks: plan.durationWeeks,
              days:
                sortedDays.length > 0
                  ? sortedDays
                  : [{ day: "Thứ 2", title: "Buổi 1: Ngực & Tay sau", items: [] }],
            });
          } else {
            setErrorMsg("Không tìm thấy thông tin giáo án.");
          }
        }
      } catch (err: any) {
        console.error("Lỗi khi tải thông tin giáo án để chỉnh sửa:", err);
        if (isMounted) {
          setErrorMsg(
            err?.message ||
              "Không thể tải thông tin giáo án. Vui lòng kiểm tra lại quyền truy cập."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    fetchPlan();

    return () => {
      isMounted = false;
    };
  }, [id]);

  if (loading) {
    return (
      <OPage area="trainer" title="Chỉnh sửa giáo án" parent={PLANS}>
        <div className="py-20">
          <LoadingState message="Đang tải dữ liệu giáo án từ cơ sở dữ liệu..." />
        </div>
      </OPage>
    );
  }

  if (errorMsg || !initialData) {
    return (
      <OPage area="trainer" title="Chỉnh sửa giáo án" parent={PLANS}>
        <div className="py-12">
          <EmptyState
            title="Không tìm thấy giáo án"
            description={
              errorMsg ||
              "Giáo án này không tồn tại hoặc bạn không có quyền chỉnh sửa giáo án của HLV khác."
            }
            action={
              <ButtonLink variant="outline" to="/trainer/lesson-plans">
                <ArrowLeft className="w-4 h-4 mr-1.5" />
                <span>Quay lại danh sách giáo án</span>
              </ButtonLink>
            }
          />
        </div>
      </OPage>
    );
  }

  const isCurrentActive = planInfo?.status === "ACTIVE";

  return (
    <OPage
      area="trainer"
      title="Chỉnh sửa giáo án"
      parent={PLANS}
      description={
        isCurrentActive
          ? `${planInfo?.name} · Đang ở v${planInfo?.version} (ACTIVE). Khi lưu chỉnh sửa, hệ thống sẽ tự động tăng phiên bản lên v${(planInfo?.version || 1) + 1} và lưu trữ bản cũ (BR-046).`
          : `${planInfo?.name} · Đang ở trạng thái Bản nháp (DRAFT). Bạn có thể chỉnh sửa và cập nhật trực tiếp.`
      }
    >
      <PlanBuilder mode="edit" initial={initialData} />
    </OPage>
  );
}
