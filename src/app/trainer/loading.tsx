import { GymLoader } from "@/components/ui/gym-loader";

export default function TrainerLoading() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center py-16">
      <GymLoader size="lg" label="Loading Trainer workspace..." />
    </div>
  );
}
