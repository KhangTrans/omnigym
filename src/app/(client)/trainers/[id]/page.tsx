import TrainerProfileDetail from "@/components/customer/trainers/TrainerProfileDetail";

export const metadata = {
  title: "Thông tin Huấn luyện viên | OmniGym",
};

export default function TrainerDetailPage(props: {
  params: Promise<{ id: string }>;
}) {
  return <TrainerProfileDetail {...props} />;
}
