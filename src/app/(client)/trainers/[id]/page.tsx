import TrainerProfileDetail from "@/components/customer/trainers/TrainerProfileDetail";

export const metadata = {
  title: "Trainer Profile | OmniGym",
};

export default function TrainerDetailPage(props: {
  params: Promise<{ id: string }>;
}) {
  return <TrainerProfileDetail {...props} />;
}
