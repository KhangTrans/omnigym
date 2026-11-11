"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Utensils,
  Flame,
  Droplets,
  UtensilsCrossed,
  UserCheck,
  Calendar,
  History,
  UserPlus,
  ArrowRight,
  Sparkles,
  Clock,
  X,
  ChevronRight,
  Loader2,
  RefreshCw,
} from "lucide-react";
import { api } from "@/lib/api-client";
import { formatDate, formatNumber } from "@/lib/format";

// --- INTERFACES ---
interface MealItem {
  mealName?: string;
  name?: string;
  foods?: string;
  items?: string;
  calories?: number;
  notes?: string;
}

interface NutritionPlan {
  id: string;
  customerId: string;
  trainerId: string;
  planName: string;
  dailyCalories: number;
  meals?: MealItem[] | null;
  notes?: string | null;
  status: "ACTIVE" | "ARCHIVED";
  createdAt: string;
  trainer?: {
    id: string;
    fullName: string;
    specialization?: string | null;
    accounts?: {
      avatarUrl?: string | null;
      phone?: string | null;
    } | null;
  } | null;
}

export default function NutritionPlanPage() {
  const [activePlan, setActivePlan] = useState<NutritionPlan | null>(null);
  const [history, setHistory] = useState<NutritionPlan[]>([]);
  const [hasCompletedAssessment, setHasCompletedAssessment] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [selectedHistoryPlan, setSelectedHistoryPlan] = useState<NutritionPlan | null>(null);

  const loadAllData = async () => {
    const [activeRes, historyRes, assessRes] = await Promise.all([
      api
        .get<{ data?: NutritionPlan | null }>("/api/nutrition-plans/my-active-plan")
        .catch(() => ({ data: null })),
      api
        .get<{ data?: NutritionPlan[] }>("/api/nutrition-plans/my-history")
        .catch(() => ({ data: [] })),
      api
        .get<{ data?: { isCompleted?: boolean } }>("/api/customers/me/assessment")
        .catch(() => null),
    ]);

    if (activeRes && "data" in activeRes) {
      setActivePlan(activeRes.data || null);
    }
    if (historyRes && Array.isArray(historyRes.data)) {
      setHistory(historyRes.data);
    }
    setHasCompletedAssessment(Boolean(assessRes?.data?.isCompleted));
  };

  useEffect(() => {
    let isMounted = true;

    async function initialFetch() {
      try {
        await loadAllData();
      } catch (err) {
        console.warn("Unable to load nutrition data:", err);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    initialFetch();
    return () => {
      isMounted = false;
    };
  }, []);

  const handleRefresh = async () => {
    try {
      setIsRefreshing(true);
      await loadAllData();
    } catch (err) {
      console.warn("Refresh failed:", err);
    } finally {
      setIsRefreshing(false);
    }
  };

  const formatWater = (val?: number | string | null) => {
    const num = Number(val);
    return isFinite(num) && num > 0 ? `${num.toFixed(1)} L` : "2.5 L";
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6 pb-12">
      {/* Header trang */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-400">
            <Utensils className="h-4 w-4" />
            <span>Personalized Nutrition</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-zinc-100">
            Diet & Nutrition Regimen
          </h1>
          <p className="text-xs text-zinc-400 max-w-2xl">
            View your personalized meal schedule, caloric targets, and hydration goals customized by your Personal Trainer.
          </p>
        </div>

        <button
          type="button"
          onClick={handleRefresh}
          disabled={isLoading || isRefreshing}
          className="inline-flex items-center gap-2 self-start sm:self-auto rounded-xl border border-white/[0.08] bg-[#111622] px-3.5 py-2 text-xs font-medium text-zinc-300 transition hover:bg-white/[0.05] hover:text-white disabled:opacity-50 cursor-pointer"
        >
          <RefreshCw className={`h-3.5 w-3.5 text-emerald-400 ${isRefreshing ? "animate-spin" : ""}`} />
          <span>Refresh</span>
        </button>
      </div>

      {isLoading ? (
        <div className="flex min-h-[380px] flex-col items-center justify-center space-y-3 rounded-2xl border border-white/[0.07] bg-[#111622] p-8 text-center">
          <Loader2 className="h-8 w-8 animate-spin text-emerald-400" />
          <p className="text-xs text-zinc-400">Loading your nutrition plan...</p>
        </div>
      ) : !hasCompletedAssessment ? (
        /* TRƯỜNG HỢP 1: Chưa làm khảo sát (Chưa book PT) */
        <div className="rounded-2xl border border-white/[0.07] bg-[#111622] p-8 sm:p-10 text-center shadow-sm space-y-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-emerald-500/20 bg-emerald-500/10 text-emerald-400">
            <UserPlus className="h-6 w-6" />
          </div>
          <div className="mx-auto max-w-md space-y-1.5">
            <h3 className="text-lg font-bold text-zinc-100">
              Book a Personal Trainer to Receive Your Diet Plan
            </h3>
            <p className="text-xs text-zinc-400">
              Please book a Personal Trainer to receive your personalized diet and nutrition plan.
            </p>
          </div>
          <div className="pt-1">
            <Link
              href="/trainers"
              className="inline-flex items-center gap-2 rounded-xl bg-zinc-100 px-5 py-2.5 text-xs font-semibold text-zinc-950 transition hover:bg-white shadow-xs"
            >
              <UserPlus className="h-4 w-4 text-emerald-600" />
              <span>Book Personal Trainer</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      ) : (
        /* TRƯỜNG HỢP 2 & 3: Đã làm khảo sát thể trạng */
        <div className="space-y-6">
          {activePlan ? (
            /* TRƯỜNG HỢP 3: Đã có thực đơn ACTIVE do HLV ban hành */
            <>
              {/* Thẻ tổng quan thực đơn */}
              <div className="rounded-2xl border border-white/[0.07] bg-[#111622] p-6 shadow-sm space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/[0.06] pb-5">
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                      <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-400">
                        Active Plan
                      </span>
                      <span className="flex items-center gap-1 text-xs text-zinc-400">
                        <Calendar className="h-3.5 w-3.5" />
                        Published: {formatDate(activePlan.createdAt)}
                      </span>
                    </div>
                    <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-zinc-100">
                      {activePlan.planName}
                    </h2>
                  </div>

                  <button
                    type="button"
                    onClick={() => setIsHistoryOpen(true)}
                    className="inline-flex items-center gap-2 rounded-xl border border-white/[0.08] bg-[#090d14] px-4 py-2 text-xs font-medium text-zinc-300 hover:bg-white/[0.05] hover:text-white transition cursor-pointer"
                  >
                    <History className="h-4 w-4 text-emerald-400" />
                    <span>Plan History</span>
                  </button>
                </div>

                {/* HLV phụ trách */}
                {activePlan.trainer && (
                  <div className="flex items-center gap-3.5 rounded-xl border border-white/[0.06] bg-[#090d14] p-3.5">
                    <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-full border border-emerald-500/30 bg-emerald-500/10">
                      {activePlan.trainer.accounts?.avatarUrl ? (
                        <img
                          src={activePlan.trainer.accounts.avatarUrl}
                          alt={activePlan.trainer.fullName}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center font-bold text-emerald-400">
                          {activePlan.trainer.fullName.charAt(0).toUpperCase()}
                        </div>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-zinc-200">
                        <UserCheck className="h-3.5 w-3.5 text-emerald-400" />
                        <span>Prescribed by Personal Trainer</span>
                      </div>
                      <h4 className="truncate text-sm font-bold text-zinc-100">
                        {activePlan.trainer.fullName}
                      </h4>
                      {activePlan.trainer.specialization && (
                        <p className="truncate text-xs text-zinc-400">
                          {activePlan.trainer.specialization}
                        </p>
                      )}
                    </div>
                  </div>
                )}

                {/* 2 KPIs */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="flex items-center gap-3.5 rounded-xl border border-white/[0.06] bg-[#090d14] p-4">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-amber-500/20 bg-amber-500/10 text-amber-400">
                      <Flame className="h-5 w-5" />
                    </div>
                    <div>
                      <span className="text-xs text-zinc-400">Target Calories</span>
                      <div className="flex items-baseline gap-1">
                        <span className="text-xl font-bold text-zinc-100 tabular-nums">
                          {formatNumber(activePlan.dailyCalories)}
                        </span>
                        <span className="text-xs font-medium text-amber-400">kcal / day</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3.5 rounded-xl border border-white/[0.06] bg-[#090d14] p-4">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-emerald-500/20 bg-emerald-500/10 text-emerald-400">
                      <UtensilsCrossed className="h-5 w-5" />
                    </div>
                    <div>
                      <span className="text-xs text-zinc-400">Daily Meals</span>
                      <div className="flex items-baseline gap-1">
                        <span className="text-xl font-bold text-zinc-100 tabular-nums">
                          {activePlan.meals?.length || 0}
                        </span>
                        <span className="text-xs font-medium text-emerald-400">meals / day</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Dặn dò của HLV */}
                {activePlan.notes && (
                  <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-4 space-y-1.5">
                    <div className="flex items-center gap-2 text-xs font-semibold text-emerald-300">
                      <Sparkles className="h-4 w-4 text-emerald-400" />
                      <span>Trainer Guidelines & Instructions</span>
                    </div>
                    <p className="text-xs leading-relaxed text-zinc-300 whitespace-pre-line pl-6">
                      {activePlan.notes}
                    </p>
                  </div>
                )}
              </div>

              {/* Chi tiết từng bữa ăn */}
              <div className="rounded-2xl border border-white/[0.07] bg-[#111622] p-6 shadow-sm space-y-4">
                <div className="flex items-center justify-between border-b border-white/[0.06] pb-3">
                  <div className="flex items-center gap-2.5">
                    <Utensils className="h-4 w-4 text-emerald-400" />
                    <h3 className="text-base font-semibold text-zinc-100">
                      Daily Meal Breakdown & Portions
                    </h3>
                  </div>
                  <span className="text-xs text-zinc-400">
                    {activePlan.meals?.length ? `${activePlan.meals.length} Scheduled Meals` : "No breakdown"}
                  </span>
                </div>

                {activePlan.meals && activePlan.meals.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 pt-1">
                    {activePlan.meals.map((meal, index) => {
                      const mealName = meal.name || meal.mealName || `Meal ${index + 1}`;
                      const mealDetails = meal.items || meal.foods || "No meal ingredients specified";

                      return (
                        <div
                          key={index}
                          className="rounded-xl border border-white/[0.08] bg-[#090d14] p-4 transition hover:border-white/20 space-y-2.5"
                        >
                          <div className="flex items-center justify-between">
                            <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                              {mealName}
                            </span>
                            {meal.calories && (
                              <span className="flex items-center gap-1 text-xs font-semibold text-amber-300 tabular-nums">
                                <Flame className="h-3.5 w-3.5 text-amber-400" />
                                {formatNumber(meal.calories)} kcal
                              </span>
                            )}
                          </div>
                          <p className="text-xs leading-relaxed text-zinc-200 whitespace-pre-line">
                            {mealDetails}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-xs text-zinc-400 py-6 text-center">
                    No specific meal breakdown. Follow the target calories and guidelines above.
                  </p>
                )}
              </div>
            </>
          ) : (
            /* TRƯỜNG HỢP 2: Đã book PT nhưng PT đang soạn giáo án */
            <div className="rounded-2xl border border-white/[0.07] bg-[#111622] p-8 sm:p-10 text-center shadow-sm space-y-4">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-amber-500/20 bg-amber-500/10 text-amber-400">
                <Clock className="h-6 w-6 animate-pulse" />
              </div>
              <div className="mx-auto max-w-md space-y-1.5">
                <h3 className="text-lg font-bold text-zinc-100">
                  Your Nutrition Plan is Being Prepared
                </h3>
                <p className="text-xs text-zinc-400">
                  Your Personal Trainer is preparing your diet plan. Please check back shortly.
                </p>
              </div>

              {history.length > 0 && (
                <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsHistoryOpen(true)}
                    className="inline-flex items-center gap-2 rounded-xl border border-white/[0.08] bg-[#090d14] px-5 py-2.5 text-xs font-medium text-zinc-300 hover:bg-white/[0.05] hover:text-white transition cursor-pointer"
                  >
                    <History className="h-4 w-4 text-emerald-400" />
                    <span>View Past Plans</span>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Modal Lịch sử Thực đơn cũ */}
      {isHistoryOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs">
          <div className="relative w-full max-w-2xl max-h-[90vh] flex flex-col rounded-2xl border border-white/[0.08] bg-[#111622] shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between border-b border-white/[0.06] p-5">
              <div className="flex items-center gap-2.5">
                <History className="h-5 w-5 text-emerald-400" />
                <div>
                  <h3 className="text-base font-bold text-zinc-100">Nutrition Plan History</h3>
                  <p className="text-xs text-zinc-400">Review past archived diet plans</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsHistoryOpen(false);
                  setSelectedHistoryPlan(null);
                }}
                className="rounded-xl p-1.5 text-zinc-400 hover:bg-white/[0.05] hover:text-white transition cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {selectedHistoryPlan ? (
                <div className="space-y-4">
                  <button
                    type="button"
                    onClick={() => setSelectedHistoryPlan(null)}
                    className="text-xs text-emerald-400 hover:underline cursor-pointer"
                  >
                    ← Back to plan list
                  </button>
                  <div className="rounded-xl border border-white/[0.08] bg-[#090d14] p-4 space-y-3 text-xs">
                    <div className="space-y-1 border-b border-white/[0.06] pb-3">
                      <span className="text-zinc-400">{formatDate(selectedHistoryPlan.createdAt)}</span>
                      <h4 className="text-base font-bold text-zinc-100">{selectedHistoryPlan.planName}</h4>
                      <p className="text-amber-300 font-semibold">{formatNumber(selectedHistoryPlan.dailyCalories)} kcal / day</p>
                    </div>

                    {selectedHistoryPlan.meals && selectedHistoryPlan.meals.length > 0 && (
                      <div className="space-y-2">
                        <span className="font-semibold text-zinc-200">Scheduled Meals:</span>
                        <div className="space-y-2">
                          {selectedHistoryPlan.meals.map((m, idx) => (
                            <div key={idx} className="p-3 rounded-lg bg-white/[0.03] border border-white/[0.04] space-y-1">
                              <div className="flex items-center justify-between">
                                <span className="font-semibold text-emerald-400">{m.name || m.mealName || `Meal ${idx + 1}`}</span>
                                {m.calories && <span className="text-amber-400 font-mono font-medium">{formatNumber(m.calories)} kcal</span>}
                              </div>
                              <p className="text-zinc-300 whitespace-pre-line">{m.items || m.foods}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {selectedHistoryPlan.notes && (
                      <div className="pt-2 border-t border-white/[0.06]">
                        <span className="font-semibold text-zinc-200">Trainer Notes:</span>
                        <p className="text-zinc-300 pt-1 italic whitespace-pre-line">{selectedHistoryPlan.notes}</p>
                      </div>
                    )}
                  </div>
                </div>
              ) : history.length === 0 ? (
                <p className="text-xs text-zinc-400 text-center py-8">No historical diet plans found.</p>
              ) : (
                history.map((p) => (
                  <div
                    key={p.id}
                    onClick={() => setSelectedHistoryPlan(p)}
                    className="flex items-center justify-between p-3.5 rounded-xl border border-white/[0.06] bg-[#090d14] hover:border-emerald-500/40 cursor-pointer transition text-xs"
                  >
                    <div>
                      <span className="text-[10px] text-zinc-400">{formatDate(p.createdAt)}</span>
                      <h4 className="font-semibold text-zinc-100">{p.planName}</h4>
                      <span className="text-amber-400 font-medium">{formatNumber(p.dailyCalories)} kcal</span>
                    </div>
                    <ChevronRight className="h-4 w-4 text-emerald-400" />
                  </div>
                ))
              )}
            </div>

            <div className="border-t border-white/[0.06] p-4 flex justify-end">
              <button
                type="button"
                onClick={() => {
                  setIsHistoryOpen(false);
                  setSelectedHistoryPlan(null);
                }}
                className="rounded-xl border border-white/[0.08] bg-[#090d14] px-4 py-2 text-xs font-medium text-zinc-300 hover:bg-white/[0.05] hover:text-white transition cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
