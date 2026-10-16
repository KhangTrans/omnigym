export type BloodPressureType = 'NORMAL' | 'HIGH' | 'LOW';

export type ActivityLevelType =
  | 'SEDENTARY'
  | 'LIGHT'
  | 'MODERATE'
  | 'VERY_ACTIVE';

export interface MedicalHistoryData {
  hasCardiovascularIssues: boolean;
  hasAsthmaOrRespiratory: boolean;
  bloodPressure: BloodPressureType;
  hasSpineOrJointInjuries: boolean;
  injuryDetails?: string;
  hasSevereInjury: boolean;
}

export interface FitnessGoalsData {
  primaryGoal: string;
  targetWeightKg?: number;
}

export interface LifestyleHabitsData {
  activityLevel: ActivityLevelType;
  sleepHoursPerNight: number;
  dietaryHabit?: string;
}

export interface BodyMetricsData {
  heightCm: number;
  weightKg: number;
}

export interface AssessmentFormData {
  medicalHistory: MedicalHistoryData;
  fitnessGoals: FitnessGoalsData;
  lifestyleHabits: LifestyleHabitsData;
  bodyMetrics: BodyMetricsData;
}

export const defaultAssessmentFormData: AssessmentFormData = {
  medicalHistory: {
    hasCardiovascularIssues: false,
    hasAsthmaOrRespiratory: false,
    bloodPressure: 'NORMAL',
    hasSpineOrJointInjuries: false,
    injuryDetails: '',
    hasSevereInjury: false,
  },
  fitnessGoals: {
    primaryGoal: 'Fat Loss',
    targetWeightKg: undefined,
  },
  lifestyleHabits: {
    activityLevel: 'MODERATE',
    sleepHoursPerNight: 7,
    dietaryHabit: '',
  },
  bodyMetrics: {
    heightCm: 170,
    weightKg: 65,
  },
};
