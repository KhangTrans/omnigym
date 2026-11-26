import { GymLoader } from "@/components/ui/gym-loader";

export default function PaymentLoading() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center py-16">
      <GymLoader size="lg" label="Connecting payment portal..." />
    </div>
  );
}
