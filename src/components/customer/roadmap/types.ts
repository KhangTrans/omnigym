export interface RoadmapTrainer {
  id: string;
  fullName: string;
  avatarUrl?: string | null;
  specialization?: string | null;
  trainerTier?: string | null;
  phone?: string | null;
}

export interface RoadmapProgress {
  totalSessions: number;
  completedSessions: number;
  remainingSessions: number;
  completionPercentage: number;
  packageName?: string | null;
}

export interface RoadmapSetDetail {
  set: number;
  reps: string;
  weight?: number;
}

export interface RoadmapExercise {
  id: string;
  name: string;
  muscleGroup: string;
  equipment?: string | null;
  level?: string | null;
  videoUrl?: string | null;
  instruction?: string | null;
  targetSets: number;
  targetReps: string;
  targetWeightKg?: number | null;
  restSeconds?: number | null;
  setDetails?: RoadmapSetDetail[] | null;
}

export interface RoadmapDaySchedule {
  dayOfWeek: number;
  dayName: string;
  sessionDate?: string | null;
  sessionTime?: string | null;
  sessionStatus?: string | null;
  totalExercises: number;
  exercises: RoadmapExercise[];
}

export interface WorkoutRoadmap {
  id: string;
  planName: string;
  goal: string;
  durationWeeks: number;
  version: string;
  status: string;
  isAiGenerated: boolean;
  daysPerWeek: number;
  trainer: RoadmapTrainer;
  progress: RoadmapProgress;
  schedule: RoadmapDaySchedule[];
}

export interface RoadmapApiResponse {
  statusCode: number;
  message: string;
  data: WorkoutRoadmap | null;
}
