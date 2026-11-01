import FitnessCalculatorView from "@/components/customer/fitness-calculator/FitnessCalculatorView";

export const metadata = {
  title: "Tính chỉ số thể chất (BMI, BMR, TDEE) | OmniGym",
  description: "Công cụ tính toán chỉ số thể chất khoa học, nhu cầu calo và dinh dưỡng cá nhân hóa",
};

export default function FitnessCalculatorPage() {
  return <FitnessCalculatorView />;
}
