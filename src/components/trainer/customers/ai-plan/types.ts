export interface SetDetailItem {
  setNumber: number;
  reps: number | string;
  weightKg: number;
  note?: string;
}

export interface ExerciseItem {
  exerciseId: string;
  exerciseName: string;
  muscleGroup: string;
  targetSets: number;
  targetReps: string;
  targetWeightKg?: number;
  restSeconds?: number;
  notes?: string;
  videoUrl?: string;
  instruction?: string;
  setDetails?: SetDetailItem[];
  // Trainer customization metadata
  isCustomized?: boolean;
  isCustomAdded?: boolean;
  isReplaced?: boolean;
  originalExerciseName?: string;
}

export interface DaySchedule {
  dayOfWeek: number;
  dayTitle: string;
  exercises: ExerciseItem[];
}

export interface AvailableDayItem {
  dayOfWeek: number;
  dayLabel: string;
  timeRange: string;
}

export interface ActivePackageItem {
  cpkgId: string;
  packageName: string;
  packageType: string;
  durationDays: number;
  totalSessions: number;
  remainingSessions: number;
  packageWeeks: number;
  status: string;
  startDate?: string;
  endDate?: string;
}

export interface CustomerProfile {
  customerId: string;
  fullName: string;
  gender: string;
  age: number;
  weightKg: number;
  heightCm: number;
  bmi: number;
  bodyFatPercentage?: number;
  healthNotes?: string;
  customerGoal?: string;
  customerGoalLabel?: string;
  rawGoalText?: string;
  targetWeightKg?: number;
  hasAssessment?: boolean;
  availableDays: AvailableDayItem[];
  activePackage?: ActivePackageItem;
  recommendedDurationWeeks?: number;
  recommendedDurationReason?: string;
  recommendedDaysPerWeek?: number;
}

export interface PlanStructure {
  planName: string;
  goal: string;
  durationWeeks: number;
  daysPerWeek: number;
  isAiGenerated: boolean;
  schedule: DaySchedule[];
}

export interface AiResponseData {
  success: boolean;
  message: string;
  customerSummary: {
    customerId: string;
    fullName: string;
    gender: string;
    age?: number;
    weightKg?: number;
    heightCm?: number;
    bmi?: number;
    bodyFatPercentage?: number;
    healthNotes?: string;
    availableDays?: AvailableDayItem[];
    activePackage?: ActivePackageItem;
    recommendedDurationWeeks?: number;
    recommendedDurationReason?: string;
    recommendedDaysPerWeek?: number;
  };
  aiInsights: {
    strategy: string;
    estimatedCaloriesBurnPerSession?: number;
    recoveryAdvice: string;
    safetyCautions: string[];
  };
  suggestedPlan: PlanStructure;
}

export interface LibraryExerciseItem {
  id: string;
  name: string;
  muscle_group: string;
  equipment?: string | null;
  level?: string | null;
  videoUrl?: string | null;
  instruction?: string | null;
  isCustom?: boolean;
}

export const FALLBACK_EXERCISES: LibraryExerciseItem[] = [
  { id: "fb-1", name: "Barbell Bench Press", muscle_group: "Chest", equipment: "Barbell", level: "Intermediate" },
  { id: "fb-2", name: "Incline Dumbbell Press", muscle_group: "Chest", equipment: "Dumbbell", level: "Intermediate" },
  { id: "fb-3", name: "Dumbbell Flyes", muscle_group: "Chest", equipment: "Dumbbell", level: "Beginner" },
  { id: "fb-4", name: "Push-ups", muscle_group: "Chest", equipment: "Bodyweight", level: "Beginner" },
  { id: "fb-5", name: "Barbell Back Squat", muscle_group: "Legs & Glutes", equipment: "Barbell", level: "Advanced" },
  { id: "fb-6", name: "Leg Press", muscle_group: "Legs & Glutes", equipment: "Machine", level: "Intermediate" },
  { id: "fb-7", name: "Romanian Deadlift", muscle_group: "Hamstrings & Glutes", equipment: "Barbell", level: "Intermediate" },
  { id: "fb-8", name: "Leg Extension", muscle_group: "Quadriceps", equipment: "Machine", level: "Beginner" },
  { id: "fb-9", name: "Lying Leg Curl", muscle_group: "Hamstrings", equipment: "Machine", level: "Beginner" },
  { id: "fb-10", name: "Lat Pulldown", muscle_group: "Back / Lats", equipment: "Cable", level: "Beginner" },
  { id: "fb-11", name: "Barbell Bent-Over Row", muscle_group: "Back / Lats", equipment: "Barbell", level: "Intermediate" },
  { id: "fb-12", name: "Seated Cable Row", muscle_group: "Back / Lats", equipment: "Cable", level: "Beginner" },
  { id: "fb-13", name: "Pull-ups", muscle_group: "Back / Lats", equipment: "Bodyweight", level: "Advanced" },
  { id: "fb-14", name: "Dumbbell Overhead Shoulder Press", muscle_group: "Shoulders", equipment: "Dumbbell", level: "Intermediate" },
  { id: "fb-15", name: "Dumbbell Lateral Raise", muscle_group: "Shoulders", equipment: "Dumbbell", level: "Beginner" },
  { id: "fb-16", name: "Face Pulls", muscle_group: "Rear Deltoids", equipment: "Cable", level: "Beginner" },
  { id: "fb-17", name: "Barbell Bicep Curl", muscle_group: "Biceps", equipment: "Barbell", level: "Beginner" },
  { id: "fb-18", name: "Dumbbell Hammer Curl", muscle_group: "Biceps", equipment: "Dumbbell", level: "Beginner" },
  { id: "fb-19", name: "Tricep Rope Pushdown", muscle_group: "Triceps", equipment: "Cable", level: "Beginner" },
  { id: "fb-20", name: "Skull Crushers (Tricep Extension)", muscle_group: "Triceps", equipment: "Barbell", level: "Intermediate" },
  { id: "fb-21", name: "Core Plank Hold", muscle_group: "Core & Abs", equipment: "Bodyweight", level: "Beginner" },
  { id: "fb-22", name: "Hanging Leg Raise", muscle_group: "Core & Abs", equipment: "Bodyweight", level: "Intermediate" },
  { id: "fb-23", name: "Cable Woodchoppers", muscle_group: "Core & Abs", equipment: "Cable", level: "Intermediate" },
  { id: "fb-24", name: "Treadmill Cardio HIIT", muscle_group: "Cardio", equipment: "Machine", level: "Beginner" },
  { id: "fb-25", name: "Stationary Bike Sprint", muscle_group: "Cardio", equipment: "Machine", level: "Beginner" },
];

/**
 * Standardize and enrich set notes with English descriptions
 */
export function getEnrichedSetNote(
  note?: string,
  isWarmup?: boolean,
  isMain?: boolean
): string {
  if (note && note.trim().length > 12) {
    return note.trim();
  }
  const clean = (note || "").toLowerCase().trim();
  if (isWarmup || clean.includes("khởi động") || clean.includes("warmup")) {
    return "Warm-up set: joint lubrication & movement preparation";
  }
  if (clean.includes("nặng") || clean.includes("top")) {
    return "Top working set: peak progressive overload, maximum focus";
  }
  if (isMain || clean.includes("chính") || clean.includes("main")) {
    return "Working set: full target load, clean contraction on each rep";
  }
  return "Feeder set: preparing nervous system for heavy working loads";
}

/**
 * Normalizes day titles to clean, professional English
 * e.g., "Monday (Buổi 1): Thân Trên Cường Độ Cao (Upper Body Power)" -> "Monday (Session 1): Upper Body Power"
 */
export function formatDayTitle(title: string, fallbackIndex = 0): string {
  if (!title) return `Session ${fallbackIndex + 1}`;

  let cleaned = title.trim();

  // 1. Replace Vietnamese day prefix
  const dayMap: Record<string, string> = {
    "thứ 2": "Monday",
    "thứ 3": "Tuesday",
    "thứ 4": "Wednesday",
    "thứ 5": "Thursday",
    "thứ 6": "Friday",
    "thứ 7": "Saturday",
    "chủ nhật": "Sunday",
    "t2": "Monday",
    "t3": "Tuesday",
    "t4": "Wednesday",
    "t5": "Thursday",
    "t6": "Friday",
    "t7": "Saturday",
    "cn": "Sunday",
  };

  for (const [vi, en] of Object.entries(dayMap)) {
    const reg = new RegExp(`^${vi}\\b`, "i");
    if (reg.test(cleaned)) {
      cleaned = cleaned.replace(reg, en);
      break;
    }
  }

  // 2. Normalize "(Buổi X)" or "Buổi X" -> "(Session X)"
  cleaned = cleaned.replace(/\(buổi\s+(\d+)\)/gi, "(Session $1)");
  cleaned = cleaned.replace(/^buổi\s+(\d+):?/gi, "Session $1:");

  // 3. Handle focus portion after colon
  if (cleaned.includes(":")) {
    const [prefix, ...rest] = cleaned.split(":");
    const focusPart = rest.join(":").trim();

    // Check if focus part contains English inside parentheses, e.g. "Thân Trên Cường Độ Cao (Upper Body Power)"
    const matchEnglishInParens = focusPart.match(/\(([^)]+)\)$/);
    if (matchEnglishInParens && /[a-zA-Z]{3,}/.test(matchEnglishInParens[1])) {
      let extracted = matchEnglishInParens[1].trim();
      extracted = extracted
        .replace(/Ngực\s*&\s*Vai\s*&\s*Tay sau/i, "Chest, Shoulders & Triceps")
        .replace(/Lưng\s*&\s*Tay trước/i, "Back & Biceps");
      return `${prefix.trim()}: ${extracted}`;
    }

    // Direct translations for common focus terms if no parenthesized English
    const focusTranslations: [RegExp, string][] = [
      [/Toàn Thân Sức Mạnh/i, "Full Body Strength"],
      [/Toàn Thân Sức Bền/i, "Full Body Endurance"],
      [/Toàn Thân/i, "Full Body"],
      [/Đẩy Thân Trên/i, "Upper Body Push"],
      [/Kéo Thân Trên/i, "Upper Body Pull"],
      [/Thân Trên Cường Độ Cao/i, "Upper Body Power"],
      [/Thân Trên Phì Đại Cơ/i, "Upper Body Hypertrophy"],
      [/Thân Trên/i, "Upper Body"],
      [/Thân Dưới & Cơ Đùi/i, "Lower Body Focus"],
      [/Thân Dưới & Sức Bền Cơ Lõi/i, "Lower Body & Core Endurance"],
      [/Thân Dưới & Cơ Lõi/i, "Lower Body & Core"],
      [/Thân Dưới/i, "Lower Body"],
      [/Cơ Lõi & Bụng|Cơ Lõi/i, "Core & Abs"],
      [/Bổ Trợ & Thể Lực Chức Năng/i, "Functional Conditioning"],
      [/Kéo Giãn Phục Hồi & Cơ Lõi/i, "Active Recovery & Mobility"],
      [/Kéo Giãn & Phục Hồi/i, "Active Recovery & Mobility"],
    ];

    let translatedFocus = focusPart;
    for (const [reg, en] of focusTranslations) {
      translatedFocus = translatedFocus.replace(reg, en);
    }

    return `${prefix.trim()}: ${translatedFocus}`;
  }

  return cleaned;
}

/**
 * Short tab label for Day navigation tabs
 * e.g., "Monday (Session 1): Upper Body Power" -> "Monday (Session 1)"
 */
export function formatDayTabLabel(title: string, fallbackIndex = 0): string {
  const full = formatDayTitle(title, fallbackIndex);
  return full.split(":")[0]?.trim() || `Session ${fallbackIndex + 1}`;
}

export const getApiUrl = (path: string) => {
  const base =
    process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000";
  const cleanBase = base.replace(/\/api\/?$/, "");
  return `${cleanBase}/api${path.startsWith("/") ? path : `/${path}`}`;
};
