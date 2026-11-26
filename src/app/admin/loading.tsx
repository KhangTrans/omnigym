import { GymLoader } from "@/components/ui/gym-loader";

export default function AdminLoading() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center py-16">
      <GymLoader size="lg" label="Loading Admin workspace..." />
    </div>
  );
}
