import TrainerManagement from "@/components/admin/trainers/TrainerManagement";

export const metadata = {
  title: "Trainer (PT) Management | OmniGym Admin",
  description: "Manage trainer profiles, certificate approvals, and performance",
};

export default function AdminTrainersPage() {
  return <TrainerManagement />;
}
