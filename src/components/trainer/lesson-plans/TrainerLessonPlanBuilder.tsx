"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowUp, Plus, Trash2, Loader2, Dumbbell, CheckCircle2, FileText, UserCheck } from "lucide-react";
import { toast } from "@/lib/toast";

import { ButtonLink, Field, Panel } from "@/components/ops/kit";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { api } from "@/lib/api-client";

export interface PlanDay {
  day: string;
  title: string;
  items: Array<{
    exerciseId: string;
    sets: number;
    reps: string;
    rest: string;
    weight?: number;
  }>;
}

export interface LessonPlanInitial {
  id?: string;
  name?: string;
  customerId?: string;
  goal?: string;
  weeks?: number;
  days?: PlanDay[];
}

interface ExerciseOption {
  id: string;
  name: string;
  muscle: string;
  equipment?: string | null;
  videoUrl?: string | null;
}

interface CustomerOption {
  id: string;
  name: string;
  code?: string;
  avatarUrl?: string | null;
  hasActivePlan?: boolean;
  currentPlanName?: string | null;
}

export function PlanBuilder({
  initial,
  mode,
}: {
  initial?: LessonPlanInitial;
  mode: "create" | "edit";
}) {
  const router = useRouter();

  // Form states
  const [planName, setPlanName] = useState(initial?.name || "");
  const [customerId, setCustomerId] = useState(initial?.customerId || "");
  const [creationType, setCreationType] = useState<"template" | "customer">(
    initial?.customerId ? "customer" : "template"
  );
  const [goal, setGoal] = useState(initial?.goal || "");
  const [durationWeeks, setDurationWeeks] = useState(initial?.weeks || 4);

  // Danh sách buổi và bài tập
  const [days, setDays] = useState<PlanDay[]>(
    initial?.days ?? [{ day: "Thứ 2", title: "Buổi 1: Ngực & Tay sau", items: [] }]
  );
  const [active, setActive] = useState(0);
  const [q, setQ] = useState("");

  // Dữ liệu từ API
  const [exercisesList, setExercisesList] = useState<ExerciseOption[]>([]);
  const [customersList, setCustomersList] = useState<CustomerOption[]>([]);
  const [loadingData, setLoadingData] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<{
    planName?: string;
    goal?: string;
    durationWeeks?: string;
    customerId?: string;
  }>({});

  // Đồng bộ dữ liệu ban đầu khi ở chế độ chỉnh sửa (mode === "edit")
  useEffect(() => {
    if (initial) {
      if (initial.name !== undefined) setPlanName(initial.name);
      if (initial.customerId !== undefined) setCustomerId(initial.customerId);
      if (initial.goal !== undefined) setGoal(initial.goal);
      if (initial.weeks !== undefined) setDurationWeeks(initial.weeks);
      if (initial.days && initial.days.length > 0) setDays(initial.days);
    }
  }, [initial]);

  // Tải danh mục bài tập và học viên từ API
  useEffect(() => {
    let isMounted = true;

    async function loadData() {
      try {
        setLoadingData(true);

        // 1. Tải danh mục bài tập từ database
        const exRes = await api.get<any>("/api/exercises?limit=100");
        if (isMounted && exRes?.data && Array.isArray(exRes.data)) {
          const mappedEx: ExerciseOption[] = exRes.data.map((e: any) => ({
            id: e.id,
            name: e.name,
            muscle: e.muscle_group || e.muscleGroup || "Toàn thân",
            equipment: e.equipment,
            videoUrl: e.videoUrl,
          }));
          setExercisesList(mappedEx);
        }

        // 2. Tải danh sách học viên trực tiếp của HLV từ database
        try {
          const cusRes = await api.get<any>("/api/workout-plans/my-customers");
          if (isMounted && Array.isArray(cusRes)) {
            const mappedCus: CustomerOption[] = cusRes.map((c: any) => ({
              id: c.id,
              name: c.fullName || c.name,
              code: c.customerCode,
              avatarUrl: c.avatarUrl,
              hasActivePlan: c.hasActivePlan,
              currentPlanName: c.currentPlanName,
            }));
            setCustomersList(mappedCus);
          }
        } catch (cusErr) {
          console.error("Lỗi khi tải danh sách học viên từ database:", cusErr);
        }
      } catch (err) {
        console.error("Lỗi khi tải danh mục bài tập từ database:", err);
      } finally {
        if (isMounted) {
          setLoadingData(false);
        }
      }
    }

    loadData();

    return () => {
      isMounted = false;
    };
  }, []);

  const update = (fn: (d: PlanDay) => PlanDay) =>
    setDays((ds) => ds.map((d, i) => (i === active ? fn(d) : d)));

  const day = days[active] || days[0] || { day: "Buổi 1", title: "", items: [] };

  const move = (i: number, dir: -1 | 1) =>
    update((d) => {
      const items = [...d.items];
      const j = i + dir;
      if (j < 0 || j >= items.length) return d;
      [items[i], items[j]] = [items[j]!, items[i]!];
      return { ...d, items };
    });

  // Tìm thông tin bài tập theo ID
  const getExerciseInfo = (id: string) => {
    const found = exercisesList.find((e) => e.id === id);
    if (found) return found;
    return { id, name: "Bài tập thể hình", muscle: "Chung" };
  };

  // Ánh xạ ngày trong tuần sang dayOfWeek số nguyên từ 2 (Thứ 2) đến 8 (Chủ nhật)
  // Khớp 100% với ràng buộc Database: CHECK (day_of_week >= 2 AND day_of_week <= 8)
  const parseDayOfWeek = (dayStr: string, index: number): number => {
    const lower = (dayStr || "").toLowerCase();
    if (lower.includes("thứ 2") || lower.includes("t2")) return 2;
    if (lower.includes("thứ 3") || lower.includes("t3")) return 3;
    if (lower.includes("thứ 4") || lower.includes("t4")) return 4;
    if (lower.includes("thứ 5") || lower.includes("t5")) return 5;
    if (lower.includes("thứ 6") || lower.includes("t6")) return 6;
    if (lower.includes("thứ 7") || lower.includes("t7")) return 7;
    if (lower.includes("chủ nhật") || lower.includes("cn") || lower.includes("t8")) return 8;
    // Mặc định tính từ Thứ 2 (2) trở đi
    return Math.min(2 + (index % 7), 8);
  };

  // Xử lý gửi biểu mẫu tạo giáo án (UC-41.3)
  const handleSubmitPlan = async (targetStatus: "DRAFT" | "ACTIVE") => {
    const newErrors: {
      planName?: string;
      goal?: string;
      durationWeeks?: string;
      customerId?: string;
    } = {};

    // 1. Kiểm tra tên giáo án
    if (!planName || !planName.trim()) {
      newErrors.planName = "Vui lòng nhập tên giáo án.";
    }

    // 2. Kiểm tra mục tiêu rèn luyện
    if (!goal || !goal.trim()) {
      newErrors.goal = "Vui lòng nhập mục tiêu rèn luyện của giáo án.";
    }

    // 3. Kiểm tra thời lượng số tuần
    const weeks = Number(durationWeeks);
    if (!weeks || isNaN(weeks) || weeks < 1 || weeks > 52) {
      newErrors.durationWeeks = "Thời lượng giáo án phải từ 1 đến 52 tuần.";
    }

    // 4. Nếu chọn tạo cho học viên, bắt buộc phải chọn học viên
    if (mode === "create" && creationType === "customer" && (!customerId || !customerId.trim())) {
      newErrors.customerId = "Vui lòng chọn học viên cần gán giáo án.";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      const firstError =
        newErrors.planName ||
        newErrors.customerId ||
        newErrors.goal ||
        newErrors.durationWeeks;
      toast.error(firstError || "Vui lòng kiểm tra lại các trường thông tin bắt buộc.");
      return;
    }

    setErrors({});

    // 4. Thu thập và kiểm tra chi tiết các bài tập trong từng buổi
    const allDetails: Array<{
      dayOfWeek: number;
      exerciseId: string;
      targetSets: number;
      targetReps: string;
      targetWeightKg?: number;
      restSeconds?: number;
    }> = [];

    for (let dayIndex = 0; dayIndex < days.length; dayIndex++) {
      const d = days[dayIndex]!;
      const dOfWeek = parseDayOfWeek(d.day, dayIndex);

      for (let itemIndex = 0; itemIndex < d.items.length; itemIndex++) {
        const it: any = d.items[itemIndex]!;

        if (!it.exerciseId) {
          toast.error(`Bài tập thứ ${itemIndex + 1} trong "${d.day}" thiếu mã bài tập.`);
          return;
        }

        const setsNum = Number(it.sets);
        if (!setsNum || isNaN(setsNum) || setsNum < 1) {
          toast.error(
            `Vui lòng nhập số hiệp tập (Sets >= 1) cho bài tập thứ ${itemIndex + 1} trong "${d.day}".`
          );
          return;
        }

        const repsStr = String(it.reps || "").trim();
        if (!repsStr) {
          toast.error(
            `Vui lòng nhập số lần lặp (Reps) cho bài tập thứ ${itemIndex + 1} trong "${d.day}".`
          );
          return;
        }

        let restSec = 60;
        if (typeof it.rest === "number") {
          restSec = it.rest;
        } else if (typeof it.rest === "string") {
          const match = it.rest.match(/\d+/);
          if (match) restSec = parseInt(match[0], 10);
        }

        const detailItem: any = {
          dayOfWeek: dOfWeek,
          exerciseId: it.exerciseId,
          targetSets: setsNum,
          targetReps: repsStr,
          restSeconds: isNaN(restSec) || restSec < 0 ? 60 : restSec,
        };

        if (
          it.weight !== undefined &&
          it.weight !== null &&
          it.weight !== "" &&
          !isNaN(Number(it.weight)) &&
          Number(it.weight) >= 0
        ) {
          detailItem.targetWeightKg = Number(it.weight);
        }

        allDetails.push(detailItem);
      }
    }

    if (allDetails.length === 0) {
      toast.error(
        "Giáo án cần ít nhất một bài tập. Vui lòng chọn bài tập từ Thư viện bài tập ở cột bên phải."
      );
      return;
    }

    try {
      setIsSubmitting(true);

      const payload: any = {
        planName: planName.trim(),
        goal: goal.trim(),
        durationWeeks: weeks,
        status: targetStatus,
        details: allDetails,
      };

      if (customerId && customerId.trim() !== "") {
        payload.customerId = customerId.trim();
      }

      if (mode === "edit" && initial?.id) {
        // UC-41.5: Cập nhật giáo án
        const updateRes = await api.put<any>(`/api/workout-plans/${initial.id}`, payload);
        toast.success(
          updateRes?.message ||
            "Cập nhật giáo án rèn luyện thành công!"
        );
      } else {
        // UC-41.3: Tạo giáo án (Khung mẫu hoặc Gán trực tiếp cho học viên)
        if (initial?.id) {
          payload.parentPlanId = initial.id;
        }

        const createRes = await api.post<any>("/api/workout-plans", payload);

        if (createRes?.message) {
          toast.success(createRes.message);
        } else if (customerId) {
          toast.success(
            targetStatus === "ACTIVE"
              ? "Kích hoạt giáo án thành công cho học viên!"
              : "Lưu bản nháp giáo án cho học viên thành công!"
          );
        } else {
          toast.success(
            targetStatus === "ACTIVE"
              ? "Tạo giáo án mẫu thành công!"
              : "Đã lưu giáo án mẫu vào kho tài liệu của bạn."
          );
        }
      }

      router.push("/trainer/lesson-plans");
    } catch (err: any) {
      console.error("Lỗi khi lưu giáo án:", err);
      let msg = "Không thể lưu giáo án. Vui lòng kiểm tra lại thông tin.";
      if (err?.data?.message) {
        msg = Array.isArray(err.data.message)
          ? err.data.message.join(", ")
          : err.data.message;
      } else if (err?.message) {
        msg = err.message;
      }
      toast.error(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Cụm tùy chọn hình thức tạo giáo án (Chỉ hiển thị khi Tạo mới) */}
      {mode === "create" && (
        <div className="grid gap-3 sm:grid-cols-2">
          <div
            onClick={() => {
              setCreationType("template");
              setCustomerId("");
              if (errors.customerId) {
                setErrors((prev) => ({ ...prev, customerId: undefined }));
              }
            }}
            className={cn(
              "flex cursor-pointer items-start gap-3.5 rounded-xl border p-4 transition-all duration-200",
              creationType === "template"
                ? "border-emerald-500/60 bg-emerald-500/10 shadow-sm shadow-emerald-950/30"
                : "border-zinc-800 bg-zinc-900/40 hover:border-zinc-700 hover:bg-zinc-900/60"
            )}
          >
            <div
              className={cn(
                "flex size-10 shrink-0 items-center justify-center rounded-lg border",
                creationType === "template"
                  ? "border-emerald-500/40 bg-emerald-500/20 text-emerald-400"
                  : "border-zinc-800 bg-zinc-800/60 text-zinc-400"
              )}
            >
              <FileText className="size-5" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-white">
                  Tạo giáo án mẫu
                </span>
                {creationType === "template" && (
                  <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-medium text-emerald-400 border border-emerald-500/30">
                    Đang chọn
                  </span>
                )}
              </div>
              <p className="mt-1 text-xs text-zinc-400 leading-relaxed">
                Lưu vào kho giáo án mẫu của Trainer để dùng chung hoặc áp dụng cho học viên sau.
              </p>
            </div>
          </div>

          <div
            onClick={() => {
              setCreationType("customer");
              if (errors.customerId) {
                setErrors((prev) => ({ ...prev, customerId: undefined }));
              }
            }}
            className={cn(
              "flex cursor-pointer items-start gap-3.5 rounded-xl border p-4 transition-all duration-200",
              creationType === "customer"
                ? "border-emerald-500/60 bg-emerald-500/10 shadow-sm shadow-emerald-950/30"
                : "border-zinc-800 bg-zinc-900/40 hover:border-zinc-700 hover:bg-zinc-900/60"
            )}
          >
            <div
              className={cn(
                "flex size-10 shrink-0 items-center justify-center rounded-lg border",
                creationType === "customer"
                  ? "border-emerald-500/40 bg-emerald-500/20 text-emerald-400"
                  : "border-zinc-800 bg-zinc-800/60 text-zinc-400"
              )}
            >
              <UserCheck className="size-5" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-white">
                  Tạo cho học viên
                </span>
                {creationType === "customer" && (
                  <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-medium text-emerald-400 border border-emerald-500/30">
                    Đang chọn
                  </span>
                )}
              </div>
              <p className="mt-1 text-xs text-zinc-400 leading-relaxed">
                Chỉ định học viên cụ thể và kích hoạt áp dụng ngay vào chương trình tập luyện.
              </p>
            </div>
          </div>
        </div>
      )}

      <Panel
        title={
          mode === "create"
            ? creationType === "template"
              ? "Thông tin giáo án mẫu (Dùng chung)"
              : "Thông tin giáo án cho học viên"
            : "Thông tin chung giáo án"
        }
      >
        <div
          className={cn(
            "grid gap-4",
            mode === "create"
              ? creationType === "customer"
                ? "md:grid-cols-4"
                : "md:grid-cols-3"
              : "md:grid-cols-4"
          )}
        >
          <Field label="Tên giáo án *">
            <Input
              value={planName}
              onChange={(e) => {
                setPlanName(e.target.value);
                if (errors.planName) {
                  setErrors((prev) => ({ ...prev, planName: undefined }));
                }
              }}
              placeholder="VD: Tăng cơ bắp & Giảm mỡ 8 tuần"
              className={cn(
                errors.planName &&
                  "border-rose-500 focus-visible:ring-rose-500 bg-rose-500/5"
              )}
            />
            {errors.planName && (
              <p className="text-[11px] text-rose-400 font-medium mt-1">
                {errors.planName}
              </p>
            )}
          </Field>

          {/* Ô chọn học viên khi mode === "create" và chọn option "Tạo cho học viên" */}
          {mode === "create" && creationType === "customer" && (
            <Field label="Chọn học viên *">
              <select
                value={customerId}
                onChange={(e) => {
                  setCustomerId(e.target.value);
                  if (errors.customerId) {
                    setErrors((prev) => ({ ...prev, customerId: undefined }));
                  }
                }}
                className={cn(
                  "h-9 w-full rounded-md border border-zinc-800 bg-[#070b13] px-3 text-xs text-zinc-200 outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500",
                  errors.customerId &&
                    "border-rose-500 bg-rose-500/5 text-rose-300"
                )}
              >
                <option value="" className="bg-[#0c1424] text-zinc-400">
                  -- Chọn học viên áp dụng --
                </option>
                {customersList.map((c) => (
                  <option key={c.id} value={c.id} className="bg-[#0c1424]">
                    {c.name} {c.code ? `(${c.code})` : ""}{" "}
                    {c.hasActivePlan ? `[Đang tập: ${c.currentPlanName || "Có giáo án"}]` : "[Chưa có giáo án]"}
                  </option>
                ))}
              </select>
              {errors.customerId && (
                <p className="text-[11px] text-rose-400 font-medium mt-1">
                  {errors.customerId}
                </p>
              )}
            </Field>
          )}

          {mode === "edit" && (
            <Field label="Học viên áp dụng">
              <select
                value={customerId}
                disabled
                className="h-9 w-full rounded-md border border-zinc-800 bg-[#070b13] px-3 text-xs text-zinc-400 cursor-not-allowed opacity-80"
              >
                <option value="" className="bg-[#0c1424]">
                  -- Giáo án mẫu (Dùng chung) --
                </option>
                {customersList.map((c) => (
                  <option key={c.id} value={c.id} className="bg-[#0c1424]">
                    {c.name} {c.code ? `(${c.code})` : ""}
                  </option>
                ))}
              </select>
            </Field>
          )}
          <Field label="Mục tiêu thể hình *">
            <Input
              value={goal}
              onChange={(e) => {
                setGoal(e.target.value);
                if (errors.goal) {
                  setErrors((prev) => ({ ...prev, goal: undefined }));
                }
              }}
              placeholder="VD: Tăng 2kg cơ, giảm 3% mỡ"
              className={cn(
                errors.goal &&
                  "border-rose-500 focus-visible:ring-rose-500 bg-rose-500/5"
              )}
            />
            {errors.goal && (
              <p className="text-[11px] text-rose-400 font-medium mt-1">
                {errors.goal}
              </p>
            )}
          </Field>
          <Field label="Thời lượng (số tuần)">
            <Input
              type="number"
              min={1}
              max={52}
              value={durationWeeks}
              onChange={(e) => {
                setDurationWeeks(Number(e.target.value));
                if (errors.durationWeeks) {
                  setErrors((prev) => ({ ...prev, durationWeeks: undefined }));
                }
              }}
              className={cn(
                errors.durationWeeks &&
                  "border-rose-500 focus-visible:ring-rose-500 bg-rose-500/5"
              )}
            />
            {errors.durationWeeks && (
              <p className="text-[11px] text-rose-400 font-medium mt-1">
                {errors.durationWeeks}
              </p>
            )}
          </Field>
        </div>
      </Panel>

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        {/* Cột trái: Thiết lập các buổi tập và bài tập */}
        <Panel
          title="Thiết lập các buổi tập trong tuần"
          action={
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => {
                const nextNum = days.length + 1;
                setDays((d) => [
                  ...d,
                  {
                    day: `Thứ ${Math.min(nextNum + 1, 7)}`,
                    title: `Buổi ${nextNum}: Nhóm cơ chính`,
                    items: [],
                  },
                ]);
                setActive(days.length);
              }}
            >
              <Plus className="size-4 mr-1" /> Thêm buổi tập
            </Button>
          }
        >
          {/* Tabs chọn buổi */}
          <div className="mb-4 flex flex-wrap gap-2">
            {days.map((d, i) => (
              <button
                type="button"
                key={i}
                onClick={() => setActive(i)}
                className={cn(
                  "rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer flex items-center gap-1.5",
                  i === active
                    ? "border-emerald-500 bg-emerald-500/10 text-emerald-400"
                    : "border-zinc-800 text-zinc-400 hover:border-zinc-700"
                )}
              >
                <span>{d.day}</span>
                <span className="text-[10px] px-1 rounded bg-zinc-800/80 text-zinc-400">
                  {d.items.length} bài
                </span>
              </button>
            ))}
          </div>

          <div className="mb-4 grid gap-3 sm:grid-cols-2">
            <Field label="Thứ / Tên buổi">
              <Input
                value={day.day}
                onChange={(e) =>
                  update((d) => ({ ...d, day: e.target.value }))
                }
                placeholder="VD: Thứ 2, Thứ 4..."
              />
            </Field>
            <Field label="Chủ đề buổi tập">
              <Input
                value={day.title}
                onChange={(e) =>
                  update((d) => ({ ...d, title: e.target.value }))
                }
                placeholder="VD: Tập Ngực & Tay sau"
              />
            </Field>
          </div>

          {day.items.length === 0 ? (
            <div className="rounded-xl border border-dashed border-zinc-800 p-8 text-center text-xs text-zinc-400 flex flex-col items-center justify-center gap-2">
              <Dumbbell className="size-6 text-zinc-600" />
              <p>Chưa có bài tập nào trong buổi này.</p>
              <p className="text-[11px] text-zinc-500">
                Hãy chọn các bài tập từ Thư viện bài tập ở cột bên phải để thêm vào buổi tập.
              </p>
            </div>
          ) : (
            <ul className="space-y-2.5">
              {day.items.map((it: any, i) => {
                const exInfo = getExerciseInfo(it.exerciseId);
                return (
                  <li
                    key={i}
                    className="grid grid-cols-2 items-end gap-2 rounded-xl border border-zinc-800/80 bg-zinc-900/40 p-3 sm:grid-cols-[1fr_65px_75px_75px_75px_auto]"
                  >
                    <div className="col-span-2 sm:col-span-1">
                      <p className="text-xs font-bold text-white">
                        {exInfo.name}
                      </p>
                      <span className="text-[10px] text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded">
                        {exInfo.muscle}
                      </span>
                    </div>

                    <Field label="Hiệp">
                      <Input
                        type="number"
                        min={1}
                        max={20}
                        value={it.sets}
                        onChange={(e) =>
                          update((d) => ({
                            ...d,
                            items: d.items.map((x, j) =>
                              j === i
                                ? { ...x, sets: Number(e.target.value) }
                                : x
                            ),
                          }))
                        }
                      />
                    </Field>

                    <Field label="Lần (Reps)">
                      <Input
                        value={it.reps}
                        placeholder="10-12"
                        onChange={(e) =>
                          update((d) => ({
                            ...d,
                            items: d.items.map((x, j) =>
                              j === i ? { ...x, reps: e.target.value } : x
                            ),
                          }))
                        }
                      />
                    </Field>

                    <Field label="Mức tạ (kg)">
                      <Input
                        type="number"
                        min={0}
                        step={0.5}
                        placeholder="Tự do"
                        value={it.weight ?? ""}
                        onChange={(e) =>
                          update((d) => ({
                            ...d,
                            items: d.items.map((x, j) =>
                              j === i
                                ? {
                                    ...x,
                                    weight:
                                      e.target.value === ""
                                        ? undefined
                                        : Number(e.target.value),
                                  }
                                : x
                            ),
                          }))
                        }
                      />
                    </Field>

                    <Field label="Nghỉ (s)">
                      <Input
                        value={it.rest}
                        placeholder="60s"
                        onChange={(e) =>
                          update((d) => ({
                            ...d,
                            items: d.items.map((x, j) =>
                              j === i ? { ...x, rest: e.target.value } : x
                            ),
                          }))
                        }
                      />
                    </Field>

                    <div className="flex gap-1 pb-0.5">
                      <Button
                        type="button"
                        size="icon"
                        variant="ghost"
                        className="h-8 w-8 text-zinc-400 hover:text-white"
                        aria-label="Lên"
                        onClick={() => move(i, -1)}
                        title="Di chuyển lên"
                      >
                        <ArrowUp className="size-3.5" />
                      </Button>
                      <Button
                        type="button"
                        size="icon"
                        variant="ghost"
                        className="h-8 w-8 text-zinc-400 hover:text-white"
                        aria-label="Xuống"
                        onClick={() => move(i, 1)}
                        title="Di chuyển xuống"
                      >
                        <ArrowDown className="size-3.5" />
                      </Button>
                      <Button
                        type="button"
                        size="icon"
                        variant="ghost"
                        className="h-8 w-8 text-rose-400 hover:bg-rose-500/10"
                        aria-label="Xoá"
                        onClick={() =>
                          update((d) => ({
                            ...d,
                            items: d.items.filter((_, j) => j !== i),
                          }))
                        }
                        title="Xoá bài tập"
                      >
                        <Trash2 className="size-3.5" />
                      </Button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </Panel>

        {/* Cột phải: Thư viện bài tập để chọn */}
        <Panel title="Thư viện bài tập hệ thống">
          <Input
            placeholder="Tìm theo tên bài tập, nhóm cơ..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
            className="mb-3"
          />

          {loadingData ? (
            <div className="py-12 text-center text-xs text-zinc-500 flex items-center justify-center gap-2">
              <Loader2 className="size-4 animate-spin text-emerald-400" />
              <span>Đang tải danh mục bài tập...</span>
            </div>
          ) : (
            <ul className="max-h-[460px] space-y-2 overflow-y-auto pr-1">
              {exercisesList
                .filter((e) =>
                  (e.name + " " + e.muscle)
                    .toLowerCase()
                    .includes(q.toLowerCase())
                )
                .map((e) => (
                  <li
                    key={e.id}
                    className="flex items-center justify-between gap-2 rounded-xl border border-zinc-800/80 bg-zinc-900/40 p-2.5 hover:border-zinc-700 transition-colors"
                  >
                    <div className="min-w-0 pr-2">
                      <p className="truncate text-xs font-bold text-white">
                        {e.name}
                      </p>
                      <p className="text-[10px] text-zinc-400">{e.muscle}</p>
                    </div>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      className="h-7 px-2 text-xs border-zinc-700 hover:border-emerald-500 hover:text-emerald-400"
                      onClick={() =>
                        update((d) => ({
                          ...d,
                          items: [
                            ...d.items,
                            {
                              exerciseId: e.id,
                              sets: 3,
                              reps: "10-12",
                              weight: 20,
                              rest: "60 giây",
                            },
                          ],
                        }))
                      }
                      title="Thêm bài tập vào buổi này"
                    >
                      <Plus className="size-3.5 mr-1" /> Thêm
                    </Button>
                  </li>
                ))}
            </ul>
          )}
        </Panel>
      </div>

      {/* Nút hành động */}
      <div className="flex items-center justify-between border-t border-zinc-800/80 pt-4">
        <ButtonLink variant="outline" to="/trainer/lesson-plans">
          Quay lại danh sách
        </ButtonLink>

        <div className="flex items-center gap-3">
          {mode === "create" ? (
            creationType === "template" ? (
              <Button
                type="button"
                disabled={isSubmitting}
                onClick={() => handleSubmitPlan("DRAFT")}
                className="bg-emerald-600 hover:bg-emerald-500 text-white font-medium shadow-lg shadow-emerald-900/20"
              >
                {isSubmitting ? (
                  <Loader2 className="size-4 animate-spin mr-1.5" />
                ) : (
                  <FileText className="size-4 mr-1.5" />
                )}
                <span>Lưu giáo án mẫu</span>
              </Button>
            ) : (
              <Button
                type="button"
                disabled={isSubmitting}
                onClick={() => handleSubmitPlan("ACTIVE")}
                className="bg-emerald-600 hover:bg-emerald-500 text-white font-medium shadow-lg shadow-emerald-900/20"
              >
                {isSubmitting ? (
                  <Loader2 className="size-4 animate-spin mr-1.5" />
                ) : (
                  <UserCheck className="size-4 mr-1.5" />
                )}
                <span>Tạo giáo án cho học viên</span>
              </Button>
            )
          ) : (
            // Chế độ chỉnh sửa (mode === "edit"): Cho phép lưu nháp hoặc cập nhật áp dụng
            <>
              <Button
                type="button"
                variant="outline"
                disabled={isSubmitting}
                onClick={() => handleSubmitPlan("DRAFT")}
                className="border-zinc-700 hover:bg-zinc-800"
              >
                {isSubmitting ? (
                  <Loader2 className="size-4 animate-spin mr-1.5" />
                ) : null}
                <span>Lưu bản nháp</span>
              </Button>

              <Button
                type="button"
                disabled={isSubmitting}
                onClick={() => handleSubmitPlan("ACTIVE")}
                className="bg-emerald-600 hover:bg-emerald-500 text-white font-medium shadow-lg shadow-emerald-900/20"
              >
                {isSubmitting ? (
                  <Loader2 className="size-4 animate-spin mr-1.5" />
                ) : (
                  <CheckCircle2 className="size-4 mr-1.5" />
                )}
                <span>Cập nhật giáo án</span>
              </Button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
