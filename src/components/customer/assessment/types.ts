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
  digestiveConditions: string[];
  digestiveDetails?: string;
}

export interface FitnessGoalsData {
  primaryGoal: string;
  targetWeightKg?: number;
}

export interface LifestyleHabitsData {
  activityLevel: ActivityLevelType;
  sleepHoursPerNight: number;
  dietaryHabit: string;
  dietaryNotes?: string;
  mealsPerDay: number;
  dailyBudget: string;
  allergies: string[];
  allergiesOther?: string;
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
    digestiveConditions: ['No digestive conditions'],
    digestiveDetails: '',
  },
  fitnessGoals: {
    primaryGoal: 'Fat Loss',
    targetWeightKg: undefined,
  },
  lifestyleHabits: {
    activityLevel: 'MODERATE',
    sleepHoursPerNight: 7,
    dietaryHabit: 'Standard / Balanced',
    dietaryNotes: '',
    mealsPerDay: 3,
    dailyBudget: '100,000 - 150,000 VND / day',
    allergies: ['No food allergies'],
    allergiesOther: '',
  },
  bodyMetrics: {
    heightCm: 170,
    weightKg: 65,
  },
};

export const ACTIVITY_LEVELS = [
  { id: 'SEDENTARY' as ActivityLevelType, title: 'Sedentary', subtitle: 'Sedentary', desc: 'Desk job, seated at computer all day, rarely engages in sports.' },
  { id: 'LIGHT' as ActivityLevelType, title: 'Light Activity', subtitle: 'Light Activity', desc: 'Gentle walking, house chores, or light exercise 1-2 sessions/week.' },
  { id: 'MODERATE' as ActivityLevelType, title: 'Moderate Activity', subtitle: 'Moderate Activity', desc: 'Regular workouts 3-5 sessions/week or job with substantial movement.' },
  { id: 'VERY_ACTIVE' as ActivityLevelType, title: 'Very Active', subtitle: 'Very Active', desc: 'Heavy physical labor or high-intensity training 6-7 sessions/week.' },
];

export const DIETARY_OPTIONS = [
  { id: 'Standard / Balanced', label: 'Standard / Balanced', desc: 'Balanced home cooking, no strict restrictions' },
  { id: 'Eat Clean', label: 'Eat Clean', desc: 'Fresh whole foods, steamed/boiled, minimal salt & oil' },
  { id: 'Vegetarian / Plant-based', label: 'Vegetarian / Plant-based', desc: 'No meat, focused on plant proteins and veggies' },
  { id: 'Low-Carb / Keto', label: 'Low-Carb / Keto', desc: 'Minimal carbohydrates, higher healthy fats' },
  { id: 'High-Protein', label: 'High-Protein', desc: 'Heavy meat, fish, eggs to stimulate muscle growth' },
  { id: 'Other', label: 'Other regimen', desc: 'Custom dietary preference or family routine' },
];

export const MEAL_OPTIONS = [
  { val: 2, label: '2 meals / day', desc: 'Intermittent fasting (IF) or skip breakfast' },
  { val: 3, label: '3 meals / day', desc: 'Breakfast, lunch, and dinner routine' },
  { val: 4, label: '4 - 5 meals / day', desc: 'Frequent small meals with snacks' },
];

export const BUDGET_OPTIONS = [
  { id: 'Under 100,000 VND / day', label: 'Under 100,000 VND / day', desc: 'Budget-friendly, home cooking, standard protein' },
  { id: '100,000 - 150,000 VND / day', label: '100,000 - 150,000 VND / day', desc: 'Standard, balanced lean meats, fish, fresh milk' },
  { id: '150,000 - 200,000 VND / day', label: '150,000 - 200,000 VND / day', desc: 'Comfortable, fresh beef, seafood, nuts' },
  { id: 'Above 200,000 VND / day', label: 'Above 200,000 VND / day', desc: 'Premium, salmon, imported beef, supplements' },
  { id: 'Other', label: 'Other budget', desc: 'Enter your custom budget' },
];

export const STANDARD_BUDGET_IDS = [
  'Under 100,000 VND / day',
  '100,000 - 150,000 VND / day',
  '150,000 - 200,000 VND / day',
  'Above 200,000 VND / day',
];

export const ALLERGY_OPTIONS = [
  { id: 'No food allergies', label: 'No food allergies (None)' },
  { id: 'Seafood', label: 'Seafood (Shrimp, crab, fish)' },
  { id: 'Cow Milk / Lactose', label: 'Cow milk / Lactose' },
  { id: 'Peanuts / Tree Nuts', label: 'Peanuts / Tree nuts' },
  { id: 'Eggs', label: 'Eggs' },
  { id: 'Gluten / Wheat', label: 'Gluten / Wheat flour' },
  { id: 'Soy / Soybeans', label: 'Soy / Soybeans' },
  { id: 'Other', label: 'Other allergy' },
];
