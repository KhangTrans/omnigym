import { GoalOption, FitnessGoalCode } from "./types";

export const GOAL_OPTIONS: GoalOption[] = [
  {
    code: "FAT_LOSS",
    label: "Giảm mỡ & Giảm cân",
    desc: "Đốt mỡ toàn thân, siết cơ, cải thiện vóc dáng",
    iconName: "Flame",
  },
  {
    code: "MUSCLE_GAIN",
    label: "Tăng cơ & Thể hình",
    desc: "Phát triển khối lượng cơ bắp, tăng cân lành mạnh",
    iconName: "Dumbbell",
  },
  {
    code: "STRENGTH",
    label: "Tăng sức mạnh",
    desc: "Nâng cao mức tạ, sức mạnh cốt lõi và phát lực",
    iconName: "Zap",
  },
  {
    code: "ENDURANCE",
    label: "Sức bền & Thể lực",
    desc: "Tăng cường tim mạch, sức bền, dẻo dai và thể lực",
    iconName: "HeartPulse",
  },
  {
    code: "REHABILITATION",
    label: "Phục hồi chức năng",
    desc: "Cải thiện tư thế, giảm đau mỏi và hồi phục chấn thương",
    iconName: "ShieldPlus",
  },
];

export const BUDGET_PRESETS = [
  { label: "250.000 đ", value: 250000 },
  { label: "350.000 đ", value: 350000 },
  { label: "500.000 đ", value: 500000 },
  { label: "700.000 đ", value: 700000 },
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
