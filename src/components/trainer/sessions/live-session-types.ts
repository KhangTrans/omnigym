export interface LiveExerciseItem {
  pldId: string;
  exerciseId: string;
  exerciseName: string;
  muscleGroup: string;
  equipment?: string | null;
  level?: string | null;
  videoUrl?: string | null;
  instruction?: string | null;
  targetSets: number;
  targetReps: string;
  targetWeightKg: number;
  restSeconds: number;
  setDetails?: any;
}

export interface LiveSessionData {
  sessionId: string;
  isLive: boolean;
  status: string;
  trainerId: string;
  trainerName: string;
  customerId: string;
  customerName: string;
  customerAvatarUrl?: string | null;
  planId?: string | null;
  planName: string;
  startedAt?: string | null;
  isPaused: boolean;
  isRunning: boolean;
  elapsedSeconds: number;
  exercises: LiveExerciseItem[];
}

export interface SetRow {
  pldId: string;
  setNumber: number;
  reps: number;
  weight: number;
  done: boolean;
}

export interface SavedWorkoutLogItem {
  wlogId: string;
  sessionId: string;
  pldId: string;
  exerciseId?: string;
  exerciseName?: string;
  muscleGroup?: string;
  targetWeightKg?: number;
  targetReps?: string;
  setNumber: number;
  actualWeightKg: number;
  actualReps: number;
  isCompleted: boolean;
}

export interface WorkoutSessionLogsResponse {
  sessionId: string;
  status: string;
  totalVolumeKg: number;
  estimatedCalories: number;
  sessionNotes?: string | null;
  completedSetsCount: number;
  totalSetsCount: number;
  logs: SavedWorkoutLogItem[];
  prescribedExercises?: LiveExerciseItem[];
}
