import { MetricHistoryItem } from "./types";

export function kg(val: number | null | undefined): string {
  if (val === null || val === undefined || isNaN(val)) return "-";
  return `${Number(val.toFixed(1))} kg`;
}

export function cm(val: number | null | undefined): string {
  if (val === null || val === undefined || isNaN(val)) return "-";
  return `${Number(val.toFixed(1))} cm`;
}

export function pct(val: number | null | undefined): string {
  if (val === null || val === undefined || isNaN(val)) return "-";
  return `${Number(val.toFixed(1))}%`;
}

export function getBmiCategoryInfo(category: string | undefined): {
  label: string;
  badgeClass: string;
  dotColor: string;
} {
  const cat = (category || "").toLowerCase();
  switch (cat) {
    case "underweight":
      return {
        label: "Underweight",
        badgeClass: "bg-sky-500/10 text-sky-400 border-sky-500/20",
        dotColor: "bg-sky-400",
      };
    case "normal":
      return {
        label: "Normal (Ideal)",
        badgeClass: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
        dotColor: "bg-emerald-400",
      };
    case "overweight":
      return {
        label: "Overweight",
        badgeClass: "bg-amber-500/10 text-amber-400 border-amber-500/20",
        dotColor: "bg-amber-400",
      };
    case "obese":
      return {
        label: "Obese",
        badgeClass: "bg-rose-500/10 text-rose-400 border-rose-500/20",
        dotColor: "bg-rose-400",
      };
    default:
      return {
        label: "Normal",
        badgeClass: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
        dotColor: "bg-emerald-400",
      };
  }
}

export function transformChartData(history: MetricHistoryItem[]) {
  if (!Array.isArray(history) || history.length === 0) return [];

  return history.map((item) => {
    const weight = Number(item.weightKg);
    const bmi = item.bmi !== null && item.bmi !== undefined ? Number(item.bmi) : null;
    const bodyFat =
      item.bodyFatPercentage !== null && item.bodyFatPercentage !== undefined
        ? Number(item.bodyFatPercentage)
        : null;
    const muscle =
      item.muscleMassKg !== null && item.muscleMassKg !== undefined
        ? Number(item.muscleMassKg)
        : null;

    return {
      id: item.id,
      date: item.date,
      recordedDate: item.recordedDate,
      weight: Number.isFinite(weight) ? weight : undefined,
      bmi: Number.isFinite(bmi) ? bmi : undefined,
      bodyFat: Number.isFinite(bodyFat) ? bodyFat : undefined,
      muscle: Number.isFinite(muscle) ? muscle : undefined,
    };
  });
}
