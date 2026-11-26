import { GoalOption, FitnessGoalCode } from "./types";

export const GOAL_OPTIONS: GoalOption[] = [
  {
    code: "FAT_LOSS",
    label: "Fat Loss & Weight Control",
    desc: "Burn body fat, tone waistline, and enhance body composition",
    iconName: "Flame",
  },
  {
    code: "MUSCLE_GAIN",
    label: "Muscle Gain & Hypertrophy",
    desc: "Build lean muscle mass, sculpt physique, and gain healthy weight",
    iconName: "Dumbbell",
  },
  {
    code: "STRENGTH",
    label: "Strength & Power",
    desc: "Improve maximal lift capacity, core stability, and athletic power",
    iconName: "Zap",
  },
  {
    code: "ENDURANCE",
    label: "Endurance & Stamina",
    desc: "Boost cardiovascular fitness, aerobic capacity, and stamina",
    iconName: "HeartPulse",
  },
  {
    code: "REHABILITATION",
    label: "Rehabilitation & Posture",
    desc: "Correct posture, reduce muscle pain, and restore mobility safely",
    iconName: "ShieldPlus",
  },
];

export const BUDGET_PRESETS = [
  { label: "250,000 VND", value: 250000 },
  { label: "350,000 VND", value: 350000 },
  { label: "500,000 VND", value: 500000 },
  { label: "700,000 VND", value: 700000 },
];

export function getTierBadgeClass(tier: string): string {
  switch (tier?.toUpperCase()) {
    case "MASTER":
      return "border-amber-500/30 bg-amber-500/10 text-amber-400";
    case "SENIOR":
      return "border-purple-500/30 bg-purple-500/10 text-purple-400";
    case "JUNIOR":
    default:
      return "border-emerald-500/30 bg-emerald-500/10 text-emerald-400";
  }
}

export function getTomorrowDateString(): string {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const y = tomorrow.getFullYear();
  const m = String(tomorrow.getMonth() + 1).padStart(2, "0");
  const d = String(tomorrow.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}
