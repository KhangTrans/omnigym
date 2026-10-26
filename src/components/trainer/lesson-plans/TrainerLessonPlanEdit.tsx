"use client";

import React, { useEffect, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { ButtonLink, OPage } from "@/components/ops/kit";
import { EmptyState, LoadingState } from "@/components/shared/states";
import { api } from "@/lib/api-client";
import { useId } from "../useId";
import { PlanBuilder, type LessonPlanInitial } from "./TrainerLessonPlanBuilder";

const PLANS = { label: "Danh sách giáo án", to: "/trainer/lesson-plans" };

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

            // Danh sách các bài tập của giáo án (quy đổi restSeconds sang phút cho form và khôi phục các hiệp riêng biệt)
            const items = (plan.details || []).map((d: any) => {
              let restDisplay = "1";
              if (d.restSeconds !== undefined && d.restSeconds !== null) {
                const mins = d.restSeconds / 60;
                restDisplay = Number.isInteger(mins)
                  ? String(mins)
                  : String(Number(mins.toFixed(1)));
              }

              const setsNum = Math.max(1, Number(d.targetSets) || 3);
              const setDetails =
                Array.isArray(d.setDetails) && d.setDetails.length > 0
                  ? d.setDetails.map((s: any, idx: number) => ({
                      set: s.set || idx + 1,
                      reps: String(s.reps || d.targetReps || "10-12").trim(),
                      weight:
                        s.weight !== undefined && s.weight !== null
                          ? Number(s.weight)
                          : d.targetWeightKg !== null && d.targetWeightKg !== undefined
                          ? Number(d.targetWeightKg)
                          : undefined,
                    }))
                  : Array.from({ length: setsNum }).map((_, idx) => ({
                      set: idx + 1,
                      reps: String(d.targetReps || "10-12").trim(),
                      weight:
                        d.targetWeightKg !== null && d.targetWeightKg !== undefined
                          ? Number(d.targetWeightKg)
                          : undefined,
                    }));

              return {
                exerciseId: d.exercise?.id || d.ex_id,
                sets: setDetails.length,
                reps: d.targetReps,
                weight: d.targetWeightKg !== null ? d.targetWeightKg : undefined,
                rest: restDisplay,
                setDetails,
              };
            });

            setInitialData({
              id: plan.id,
              name: plan.planName,
              goal: plan.goal,
              items,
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
          <LoadingState />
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
      <PlanBuilder key={initialData.id} mode="edit" initial={initialData} />
    </OPage>
  );
}
