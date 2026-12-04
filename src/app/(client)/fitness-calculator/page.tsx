import FitnessCalculatorView from "@/components/customer/fitness-calculator/FitnessCalculatorView";

export const metadata = {
  title: "Fitness Calculator (BMI, BMR, TDEE) | OmniGym",
  description: "Scientific fitness metrics, daily calorie needs, and personalized macro calculator",
};

export default function FitnessCalculatorPage() {
  return <FitnessCalculatorView />;
}
