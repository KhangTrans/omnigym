"use client";

import React, { useState, useEffect } from "react";
import useSWR, { mutate } from "swr";
import {
  Apple,
  Flame,
  Plus,
  Trash2,
  CheckCircle2,
  AlertCircle,
  FileText,
  History,
  ChevronDown,
  ChevronUp,
  Send,
  Loader2,
  HeartPulse,
  AlertTriangle,
  Activity,
  Target,
} from "lucide-react";
import { toast } from "@/lib/toast";

import { ButtonLink, Field, OPage, Panel } from "@/components/ops/kit";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useId } from "../useId";
import { cn } from "@/lib/utils";
import { api } from "@/lib/api-client";

interface MealItem {
  id: string;
  name: string;
  items: string;
  calories?: number;
  notes?: string;
}

const DEFAULT_MEAL_NAMES = [
  "Breakfast",
  "Lunch",
  "Pre-workout Snack",
  "Dinner",
  "Post-workout Snack",
];

export function TrainerNutritionPlan() {
  const customerId = useId();

  // 1. Fetch member profile from API
  const isUuid =
    customerId &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      customerId
    );

  const { data: customerApiResponse } = useSWR(
    isUuid ? `/api/trainers/me/customers/${customerId}` : null,
    { revalidateOnFocus: false }
  );

  const customerName =
    customerApiResponse?.profile?.fullName || "Member";

  // Member health and physical assessment data
  const profile = customerApiResponse?.profile;
  const metrics = customerApiResponse?.metrics;
  const assessment = profile?.assessment;

  const goalMap: Record<string, string> = {
    "Fat Loss": "Fat Loss & Toning",
    "Muscle Hypertrophy": "Muscle Hypertrophy",
    "Strength": "Strength Development",
    "Endurance": "Cardiovascular Endurance",
    "Rehabilitation": "Postural Rehabilitation",
  };
  const rawGoal = assessment?.fitnessGoals?.primaryGoal || profile?.goal;
  const displayGoal = rawGoal
    ? goalMap[rawGoal] || rawGoal
    : "Fat Loss & Toning";

  const currentWeight = metrics?.weight;
  const currentHeight = assessment?.bodyMetrics?.heightCm;
  const targetWeight = assessment?.fitnessGoals?.targetWeightKg;
  const bmi = (currentWeight && currentHeight)
    ? (Number(currentWeight) / ((Number(currentHeight) / 100) ** 2)).toFixed(1)
    : null;

  // Dietary habits and nutritional survey
  const lifestyle = assessment?.lifestyleHabits || assessment?.lifestyle;
  const medical = assessment?.medicalHistory || assessment?.medical;
  const rawDietaryHabit = lifestyle?.dietaryHabit;
  const dietaryNotes = lifestyle?.dietaryNotes;
  const displayDietary = (() => {
    if (!rawDietaryHabit) return "Standard Balanced Diet";
    if (rawDietaryHabit === "Other" || rawDietaryHabit === "Khác") {
      return dietaryNotes?.trim() || "Custom Diet";
    }
    return dietaryNotes?.trim() ? `${rawDietaryHabit} (${dietaryNotes.trim()})` : rawDietaryHabit;
  })();

  const rawAllergies = Array.isArray(lifestyle?.allergies) ? lifestyle.allergies : [];
  const cleanAllergies = rawAllergies.filter(
    (a: any) => a !== "No food allergies" && a !== "Không dị ứng thực phẩm" && a !== "Other" && a !== "Khác"
  );
  if (lifestyle?.allergiesOther?.trim()) cleanAllergies.push(lifestyle.allergiesOther.trim());
  const allergiesList = cleanAllergies;
  const displayAllergies = cleanAllergies.length > 0 ? cleanAllergies.join(", ") : "No food allergies reported";

  const rawDigestive = Array.isArray(medical?.digestiveConditions)
    ? medical.digestiveConditions
    : Array.isArray(lifestyle?.digestiveConditions)
    ? lifestyle.digestiveConditions
    : [];
  const cleanDigestive = rawDigestive.filter(
    (d: any) => d !== "No digestive conditions" && d !== "Không có bệnh lý tiêu hóa" && d !== "Other" && d !== "Khác"
  );
  if (medical?.digestiveDetails?.trim()) cleanDigestive.push(medical.digestiveDetails.trim());
  else if (lifestyle?.digestiveDetails?.trim()) cleanDigestive.push(lifestyle.digestiveDetails.trim());
  const digestiveList = cleanDigestive;
  const displayDigestive = cleanDigestive.length > 0 ? cleanDigestive.join(", ") : "Normal digestive health";

  const mealsPerDay = lifestyle?.mealsPerDay;
  const dailyBudget = lifestyle?.dailyBudget;

  // 2. Fetch active nutrition plan for member
  const activePlanUrl = isUuid
    ? `/api/nutrition-plans/customer/${customerId}/active`
    : null;
  const { data: activePlanRes } = useSWR(
    activePlanUrl,
    { revalidateOnFocus: false }
  );
  const activePlan = activePlanRes?.data;

  // 3. Fetch nutrition plan history (including ARCHIVED)
  const historyUrl = isUuid
    ? `/api/nutrition-plans/customer/${customerId}/history`
    : null;
  const { data: historyRes } = useSWR(historyUrl, { revalidateOnFocus: false });
  const planHistory = historyRes?.data || [];

  // 4. Form state management
  const [planName, setPlanName] = useState("");
  const [dailyCalories, setDailyCalories] = useState<number | "">("");
    const [meals, setMeals] = useState<MealItem[]>([]);
  const [notes, setNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [expandedHistoryId, setExpandedHistoryId] = useState<string | null>(null);
  const loadedPlanIdRef = React.useRef<string | null>(null);

  // Hydrate form when active plan exists in database
  useEffect(() => {
    if (activePlan && activePlan.id !== loadedPlanIdRef.current) {
      loadedPlanIdRef.current = activePlan.id;
      setPlanName(`${activePlan.planName} (Updated)`);
      setDailyCalories(activePlan.dailyCalories);
            if (activePlan.notes) {
        setNotes(activePlan.notes);
      }
      if (Array.isArray(activePlan.meals) && activePlan.meals.length > 0) {
        setMeals(
          activePlan.meals.map((m: any, idx: number) => ({
            id: `m-${idx}-${Date.now()}`,
            name: m.name || `Meal ${idx + 1}`,
            items: m.items || "",
            calories: m.calories || undefined,
            notes: m.notes || "",
          }))
        );
      }
    }
  }, [activePlan]);

  const kcalNumber = typeof dailyCalories === "number" ? dailyCalories : 0;

  // Compute cumulative actual calories from scheduled meals
  const totalMealsCalories = meals.reduce(
    (sum, m) =>
      sum +
      (typeof m.calories === "number" && !isNaN(m.calories) ? m.calories : 0),
    0
  );

  // Add a new meal item
  const handleAddMeal = () => {
    const nextIndex = meals.length + 1;
    const newMeal: MealItem = {
      id: `meal-${Date.now()}`,
      name: DEFAULT_MEAL_NAMES[meals.length] || `Meal ${nextIndex}`,
      items: "",
      calories: undefined,
      notes: "",
    };
    setMeals((prev) => [...prev, newMeal]);
  };

  // Remove meal item
  const handleRemoveMeal = (id: string) => {
    setMeals(meals.filter((m) => m.id !== id));
  };

  // Update meal field
  const handleUpdateMeal = (
    id: string,
    field: keyof MealItem,
    value: string | number
  ) => {
    setMeals(
      meals.map((m) => (m.id === id ? { ...m, [field]: value } : m))
    );
  };

  // Handle Save & Activation of nutrition plan
  const handleSubmit = async () => {
    if (!planName.trim()) {
      return toast.error("Please enter a name for the nutrition plan.");
    }

    if (
      dailyCalories === "" ||
      Number(dailyCalories) < 800 ||
      Number(dailyCalories) > 6000
    ) {
      return toast.error("Please enter target daily calories between 800 and 6,000 kcal.");
    }

    if (meals.length === 0) {
      return toast.error("Please add at least one meal to the nutrition plan.");
    }

    const emptyMeal = meals.find((m) => !m.name.trim() || !m.items.trim());
    if (emptyMeal) {
      return toast.error("Please provide meal names and food details for all scheduled meals.");
    }

    setIsSubmitting(true);
    try {
      const payload = {
        customerId,
        planName: planName.trim(),
        dailyCalories: Number(dailyCalories),
        meals: meals.map((m) => ({
          name: m.name.trim(),
          items: m.items.trim(),
          calories: m.calories ? Number(m.calories) : undefined,
        })),
        notes: notes.trim(),
        status: "ACTIVE",
      };

      await api.post("/api/nutrition-plans", payload);

      toast.success(
        "Nutrition plan saved and activated successfully! (Prior active plan archived)"
      );

      // Revalidate SWR cache
      if (activePlanUrl) mutate(activePlanUrl);
      if (historyUrl) mutate(historyUrl);
    } catch (err: any) {
      toast.error(err.message || "Failed to save nutrition plan.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const hasCompletedAssessment = profile
    ? (profile.hasCompletedAssessment ??
        Boolean(assessment?.medicalHistory && assessment?.fitnessGoals))
    : true;

  if (profile && !hasCompletedAssessment) {
    return (
      <OPage
        area="trainer"
        title="Diet & Nutrition Regimen Setup"
        parent={{
          label: customerName,
          to: `/trainer/customers/${customerId}`,
        }}
      >
        <div className="flex flex-col items-center justify-center py-16 px-4 text-center max-w-lg mx-auto">
          <div className="w-12 h-12 rounded-full bg-amber-500/10 border border-amber-500/25 flex items-center justify-center mb-4 text-amber-400">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <h2 className="text-lg font-semibold text-white mb-2">
            Health Assessment Pending
          </h2>
          <p className="text-sm text-zinc-400 mb-6 leading-relaxed">
            {customerName} has not completed their initial health assessment yet. Creating a nutrition plan is locked until they submit their medical history and dietary survey.
          </p>
          <ButtonLink
            to="/trainer/customers/$id"
            params={{ id: customerId || "" }}
            variant="outline"
            className="text-sm"
          >
            Back to Client Profile
          </ButtonLink>
        </div>
      </OPage>
    );
  }

  return (
    <OPage
      area="trainer"
      title="Diet & Nutrition Regimen Setup"
      parent={{
        label: customerName,
        to: `/trainer/customers/${customerId}`,
      }}
    >
      <div className="space-y-6">


        {/* Active Nutrition Plan Overview Panel */}
        {activePlan && (
          <Panel
            title="Member Active Nutrition Plan"
            className="border-emerald-500/20 bg-zinc-900/60"
          >
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-800 pb-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="size-2 rounded-full bg-emerald-400 animate-pulse" />
                    <h3 className="font-bold text-white text-base">
                      {activePlan.planName}
                    </h3>
                    <span className="rounded-full bg-emerald-500/10 border border-emerald-500/30 px-2 py-0.5 text-[10px] font-semibold text-emerald-400">
                      ACTIVE
                    </span>
                  </div>
                  <p className="text-xs text-zinc-400 mt-0.5">
                    Personal Trainer: {activePlan.trainer?.fullName} • Updated:{" "}
                    {new Date(activePlan.updatedAt).toLocaleDateString("en-US")}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <span className="text-xs text-zinc-400">Daily Target</span>
                    <p className="text-lg font-black text-amber-400 font-mono">
                      {activePlan.dailyCalories}{" "}
                      <span className="text-xs font-normal text-zinc-400">kcal / day</span>
                    </p>
                  </div>
                </div>
              </div>

              {/* Active plan key metrics summary */}
              <div className="grid grid-cols-2 gap-3 text-center text-xs">
                <div className="rounded-lg bg-amber-500/10 p-2.5 border border-amber-500/20">
                  <p className="font-bold text-amber-400 text-sm font-mono">
                    {activePlan.dailyCalories} kcal
                  </p>
                  <p className="text-[10px] text-zinc-400 font-semibold uppercase">
                    Daily Calories
                  </p>
                </div>
                <div className="rounded-lg bg-emerald-500/10 p-2.5 border border-emerald-500/20">
                  <p className="font-bold text-emerald-400 text-sm font-mono">
                    {Array.isArray(activePlan.meals) ? activePlan.meals.length : 0} meals
                  </p>
                  <p className="text-[10px] text-zinc-400 font-semibold uppercase">
                    Scheduled Meals
                  </p>
                </div>
              </div>
            </div>
          </Panel>
        )}

        {/* Member Dietary & Physical Assessment Panel (Relevant fields only) */}
        <Panel
          title={
            <div className="flex items-center gap-2">
              <Apple className="size-4 text-emerald-400" />
              <span>Member Dietary & Physical Assessment</span>
            </div>
          }
          className="border-emerald-500/20 bg-zinc-900/60"
        >
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5 text-xs">
            {/* 1. Fitness Goal & Target Weight */}
            <div className="rounded-xl bg-zinc-800/60 p-3 border border-zinc-800 space-y-1">
              <div className="flex items-center gap-1.5 text-zinc-400 font-semibold uppercase text-[10px]">
                <Target className="size-3 text-emerald-400" />
                <span>Fitness Goal</span>
              </div>
              <p className="font-bold text-emerald-300 text-sm line-clamp-1" title={displayGoal}>
                {displayGoal}
              </p>
              <p className="text-[11px] text-zinc-400">
                {targetWeight ? `Target: ${targetWeight} kg` : "Maintain physique"}
              </p>
            </div>

            {/* 2. Physical Metrics for Caloric Estimation */}
            <div className="rounded-xl bg-zinc-800/60 p-3 border border-zinc-800 space-y-1">
              <div className="flex items-center gap-1.5 text-zinc-400 font-semibold uppercase text-[10px]">
                <Activity className="size-3 text-cyan-400" />
                <span>Current Metrics</span>
              </div>
              <p className="font-bold text-cyan-300 text-sm">
                {currentWeight ? `${currentWeight} kg` : "No weight recorded"}
              </p>
              <p className="text-[11px] text-zinc-400">
                {currentHeight ? `Cao ${currentHeight} cm` : ""} {bmi ? `• BMI ${bmi}` : ""}
              </p>
            </div>

            {/* 3. Dietary Pattern & Meal Frequency */}
            <div className="rounded-xl bg-zinc-800/60 p-3 border border-zinc-800 space-y-1">
              <div className="flex items-center gap-1.5 text-zinc-400 font-semibold uppercase text-[10px]">
                <Apple className="size-3 text-emerald-400" />
                <span>Diet & Meal Frequency</span>
              </div>
              <p className="font-bold text-zinc-200 text-sm line-clamp-1" title={displayDietary}>
                {displayDietary}
              </p>
              <p className="text-[11px] text-zinc-400">
                {mealsPerDay ? `${mealsPerDay} meals / day` : "Flexible"} {dailyBudget ? `• ${dailyBudget}` : ""}
              </p>
            </div>

            {/* 4. Food Allergen Alerts */}
            <div className="rounded-xl bg-zinc-800/60 p-3 border border-zinc-800 space-y-1">
              <div className="flex items-center gap-1.5 text-zinc-400 font-semibold uppercase text-[10px]">
                <AlertCircle className="size-3 text-rose-400" />
                <span>Food Allergies</span>
              </div>
              <p className={cn("font-bold text-sm line-clamp-1", allergiesList.length > 0 ? "text-rose-400" : "text-zinc-300")} title={displayAllergies}>
                {displayAllergies}
              </p>
              <p className="text-[11px] text-zinc-400">
                {allergiesList.length > 0 ? "Strictly avoid allergen ingredients" : "No reported food allergies"}
              </p>
            </div>

            {/* 5. Digestive Conditions */}
            <div className="rounded-xl bg-zinc-800/60 p-3 border border-zinc-800 space-y-1">
              <div className="flex items-center gap-1.5 text-zinc-400 font-semibold uppercase text-[10px]">
                <HeartPulse className="size-3 text-amber-400" />
                <span>Digestive Health</span>
              </div>
              <p className={cn("font-bold text-sm line-clamp-1", digestiveList.length > 0 ? "text-amber-300" : "text-zinc-300")} title={displayDigestive}>
                {displayDigestive}
              </p>
              <p className="text-[11px] text-zinc-400">
                {digestiveList.length > 0 ? "Watch spices, acidity & meal timing" : "Normal digestive health"}
              </p>
            </div>
          </div>
        </Panel>

        {/* Nutrition Plan Configuration Form */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSubmit();
          }}
          className="grid gap-6 lg:grid-cols-3"
        >
          {/* Column 1: Targets & Hydration */}
          <div className="space-y-6">
            <Panel title="Nutritional Targets">
              <div className="space-y-4">
                <Field label="Nutrition Plan Name">
                  <Input
                    type="text"
                    value={planName}
                    onChange={(e) => setPlanName(e.target.value)}
                    placeholder="e.g., Lean Muscle Building Phase 1"
                    className="font-medium"
                    required
                  />
                </Field>

                <Field label="Daily Target Calories (kcal)">
                  <div className="relative">
                    <Input
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      value={dailyCalories}
                      onFocus={(e) => e.target.select()}
                      onKeyDown={(e) => {
                        if (
                          !/[\d]/.test(e.key) &&
                          ![
                            "Backspace",
                            "Delete",
                            "Tab",
                            "ArrowLeft",
                            "ArrowRight",
                            "Enter",
                          ].includes(e.key) &&
                          !e.ctrlKey &&
                          !e.metaKey
                        ) {
                          e.preventDefault();
                        }
                      }}
                      onChange={(e) => {
                        const digits = e.target.value.replace(/\D/g, "");
                        setDailyCalories(digits === "" ? "" : Number(digits));
                      }}
                      placeholder="e.g., 2000"
                      className="font-mono pr-12 font-bold text-amber-300"
                    />
                    <span className="absolute right-3 top-2.5 text-xs text-zinc-400 font-mono">
                      kcal
                    </span>
                  </div>
                  {totalMealsCalories > 0 && (
                    <p className="text-[11px] text-zinc-400 mt-1 flex items-center justify-between">
                      <span>Combined meals calories:</span>
                      <span className="font-bold text-amber-400 font-mono">
                        {totalMealsCalories} kcal
                      </span>
                    </p>
                  )}
                </Field>


              </div>
            </Panel>
          </div>

          {/* Column 2 & 3: Meals Breakdown & Guidelines */}
          <div className="lg:col-span-2 space-y-6">
            <Panel
              title={
                <div className="flex items-center gap-2">
                  <Apple className="size-4 text-emerald-400" />
                  <span>Daily Meal Breakdown & Portions</span>
                </div>
              }
              action={
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleAddMeal}
                  className="gap-1.5 text-xs border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/10 cursor-pointer"
                >
                  <Plus className="size-3.5" />
                  <span>Add Meal</span>
                </Button>
              }
            >
              <div className="space-y-4">
                {/* Real-time Caloric Matching Bar */}
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-800 bg-zinc-900/90 p-3.5 shadow-sm">
                  <div className="flex items-center gap-3">
                    <div className="flex size-9 items-center justify-center rounded-lg bg-amber-500/10 text-amber-400 shrink-0">
                      <Flame className="size-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-zinc-400">
                          Scheduled Meals Calories:
                        </span>
                        <span className="text-sm font-black text-amber-400 font-mono">
                          {totalMealsCalories} kcal
                        </span>
                        {kcalNumber > 0 ? (
                          <span className="text-xs text-zinc-500 font-mono">
                            / {kcalNumber} kcal target
                          </span>
                        ) : (
                          <span className="text-xs text-zinc-500 italic">
                            (Enter daily target calories on the left)
                          </span>
                        )}
                      </div>
                      {kcalNumber > 0 ? (
                        <div className="flex items-center gap-1.5 mt-0.5">
                          {totalMealsCalories === 0 ? (
                            <span className="text-[11px] text-zinc-400">
                              No scheduled meals yet • Click &quot;+ Add Meal&quot; at the top right to begin
                            </span>
                          ) : totalMealsCalories === kcalNumber ? (
                            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-400">
                              <CheckCircle2 className="size-3" />
                              100% matched with daily caloric target
                            </span>
                          ) : totalMealsCalories < kcalNumber ? (
                            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-cyan-400">
                              {kcalNumber - totalMealsCalories} kcal remaining to reach target
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-amber-400">
                              {totalMealsCalories - kcalNumber} kcal exceeding daily target
                            </span>
                          )}
                        </div>
                      ) : (
                        <p className="text-[11px] text-zinc-500 mt-0.5">
                          Set daily caloric target to enable real-time tracking
                        </p>
                      )}
                    </div>
                  </div>

                  {kcalNumber > 0 && (
                    <div className="flex items-center gap-3 min-w-[140px] justify-end">
                      <div className="text-right">
                        <span className="text-xs font-bold font-mono text-zinc-300">
                          {Math.round((totalMealsCalories / kcalNumber) * 100)}%
                        </span>
                        <div className="w-24 h-1.5 rounded-full bg-zinc-800 overflow-hidden mt-1">
                          <div
                            className={`h-full transition-all duration-300 ${
                              totalMealsCalories > kcalNumber
                                ? "bg-amber-500"
                                : totalMealsCalories >= kcalNumber * 0.9
                                ? "bg-emerald-500"
                                : "bg-cyan-500"
                            }`}
                            style={{
                              width: `${Math.min(
                                100,
                                Math.round((totalMealsCalories / kcalNumber) * 100)
                              )}%`,
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {meals.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-zinc-800 bg-zinc-900/30 p-8 text-center space-y-2">
                    <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-400">
                      <Apple className="size-6" />
                    </div>
                    <div className="space-y-1">
                      <p className="font-semibold text-zinc-200 text-sm">
                        No Meals Configured Yet
                      </p>
                      <p className="text-xs text-zinc-400">
                        Click <strong>&quot;+ Add Meal&quot;</strong> at the top right to start crafting meal portions for this member.
                      </p>
                    </div>
                  </div>
                ) : (
                  meals.map((meal, idx) => (
                    <div
                      key={meal.id}
                      className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-4 space-y-3 transition hover:border-zinc-700"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-800 pb-2.5">
                        <div className="flex items-center gap-2">
                          <span className="flex size-6 items-center justify-center rounded-full bg-zinc-800 text-[11px] font-bold text-zinc-300">
                            {idx + 1}
                          </span>
                          <input
                            type="text"
                            value={meal.name}
                            onChange={(e) =>
                              handleUpdateMeal(meal.id, "name", e.target.value)
                            }
                            className="font-bold text-zinc-100 bg-transparent text-sm border-b border-transparent hover:border-zinc-700 focus:border-emerald-500 focus:outline-none px-1"
                            placeholder="Meal name (e.g., Breakfast, Pre-workout Snack...)"
                          />
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="flex items-center gap-1.5 rounded-lg bg-amber-500/10 border border-amber-500/25 px-2.5 py-1 text-xs transition hover:border-amber-500/40 focus-within:border-amber-400">
                            <Flame className="size-3.5 text-amber-400 shrink-0" />
                            <div className="flex items-baseline gap-1">
                              <input
                                type="text"
                                inputMode="numeric"
                                pattern="[0-9]*"
                                value={meal.calories ?? ""}
                                onFocus={(e) => e.target.select()}
                                onKeyDown={(e) => {
                                  if (
                                    !/[\d]/.test(e.key) &&
                                    ![
                                      "Backspace",
                                      "Delete",
                                      "Tab",
                                      "ArrowLeft",
                                      "ArrowRight",
                                      "Enter",
                                    ].includes(e.key) &&
                                    !e.ctrlKey &&
                                    !e.metaKey
                                  ) {
                                    e.preventDefault();
                                  }
                                }}
                                onChange={(e) => {
                                  const clean = e.target.value.replace(/\D/g, "");
                                  handleUpdateMeal(
                                    meal.id,
                                    "calories",
                                    clean === "" ? "" : Number(clean)
                                  );
                                }}
                                placeholder="0"
                                className="w-14 bg-transparent text-right font-mono text-xs font-bold text-amber-400 placeholder:text-amber-400/40 border-b-2 border-amber-400/60 hover:border-amber-400 focus:border-amber-300 focus:outline-none transition-colors"
                              />
                              <span className="text-[11px] font-semibold text-amber-400/90">kcal</span>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleRemoveMeal(meal.id)}
                            className="p-1 rounded-md text-zinc-500 hover:text-red-400 hover:bg-red-500/10 transition"
                            title="Delete this meal"
                          >
                            <Trash2 className="size-4" />
                          </button>
                        </div>
                      </div>

                      <Field label="Food Ingredients & Portion Quantities">
                        <Textarea
                          rows={3}
                          value={meal.items}
                          onChange={(e) =>
                            handleUpdateMeal(meal.id, "items", e.target.value)
                          }
                          placeholder="e.g., 150g grilled chicken breast, 100g steamed broccoli, 150g brown rice..."
                          className="text-xs font-medium"
                          required
                        />
                      </Field>

                    </div>
                  ))
                )}
              </div>

              {/* Trainer Guidelines & Submit Button */}
              {meals.length > 0 && (
                <>
                  <div className="pt-4 border-t border-zinc-800">
                    <Field label="Trainer Guidelines & Nutritional Advice">
                      <Textarea
                        rows={3}
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="Enter trainer advice, hydration habits, supplements, alcohol avoidance, sleep recommendations..."
                        className="text-xs"
                      />
                    </Field>
                  </div>

                  <div className="mt-6 flex items-center justify-end pt-3 border-t border-zinc-800">
                    <Button
                      type="submit"
                      disabled={isSubmitting}
                      className="gap-2 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs px-5 py-2.5 h-auto shadow-md"
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 className="size-4 animate-spin" />
                          <span>Saving Plan...</span>
                        </>
                      ) : (
                        <>
                          <Send className="size-4" />
                          <span>Save & Activate Nutrition Plan</span>
                        </>
                      )}
                    </Button>
                  </div>
                </>
              )}
            </Panel>

            {/* Archived Nutrition Plans History Panel */}
            {planHistory.length > 0 && (
              <Panel
                title={
                  <div className="flex items-center gap-2">
                    <History className="size-4 text-cyan-400" />
                    <span>Nutrition Plan History ({planHistory.length})</span>
                  </div>
                }
              >
                <div className="space-y-3">
                  {planHistory.map((hist: any) => {
                    const isExpanded = expandedHistoryId === hist.id;
                    const isCurrent = hist.status === "ACTIVE";

                    return (
                      <div
                        key={hist.id}
                        className={cn(
                          "rounded-xl border p-3 text-xs transition",
                          isCurrent
                            ? "border-emerald-500/30 bg-emerald-500/5"
                            : "border-zinc-800 bg-zinc-900/40"
                        )}
                      >
                        <div
                          className="flex items-center justify-between cursor-pointer"
                          onClick={() =>
                            setExpandedHistoryId(isExpanded ? null : hist.id)
                          }
                        >
                          <div className="flex items-center gap-2">
                            <span
                              className={cn(
                                "size-2 rounded-full",
                                isCurrent ? "bg-emerald-400" : "bg-zinc-600"
                              )}
                            />
                            <span className="font-bold text-zinc-100">
                              {hist.planName}
                            </span>
                            <span
                              className={cn(
                                "rounded px-1.5 py-0.5 text-[9px] font-semibold border",
                                isCurrent
                                  ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30"
                                  : "bg-zinc-800 text-zinc-400 border-zinc-700"
                              )}
                            >
                              {isCurrent ? "Active" : "Archived"}
                            </span>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className="font-mono text-zinc-400">
                              {hist.dailyCalories} kcal •{" "}
                              {Array.isArray(hist.meals) ? hist.meals.length : 0} meals
                            </span>
                            {isExpanded ? (
                              <ChevronUp className="size-4 text-zinc-400" />
                            ) : (
                              <ChevronDown className="size-4 text-zinc-400" />
                            )}
                          </div>
                        </div>

                        {isExpanded && (
                          <div className="mt-3 pt-3 border-t border-zinc-800/80 space-y-2 text-zinc-300">
                            <p className="text-[11px] text-zinc-400">
                              Created by: {hist.trainer?.fullName} on{" "}
                              {new Date(hist.createdAt).toLocaleDateString("en-US")}
                            </p>
                            {Array.isArray(hist.meals) && hist.meals.length > 0 && (
                              <div className="space-y-1.5 pt-1">
                                <span className="font-semibold text-zinc-200">
                                  Scheduled Meals:
                                </span>
                                <ul className="list-disc pl-4 space-y-1 text-zinc-400">
                                  {hist.meals.map((m: any, idx: number) => (
                                    <li key={idx}>
                                      <strong className="text-zinc-200">
                                        {m.name}:
                                      </strong>{" "}
                                      {m.items}
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            )}
                            {hist.notes && (
                              <p className="italic text-zinc-400 pt-1">
                                Trainer Notes: &quot;{hist.notes}&quot;
                              </p>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </Panel>
            )}
          </div>
        </form>
      </div>
    </OPage>
  );
}
