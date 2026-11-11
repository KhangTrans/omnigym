import TrainerManagement from "@/components/admin/trainers/TrainerManagement";

export const metadata = {
  title: "Quản lý Huấn luyện viên (PT) | OmniGym Admin",
  description: "Quản lý hồ sơ huấn luyện viên, kiểm duyệt chứng chỉ và hiệu suất",
};

export default function AdminTrainersPage() {
  return <TrainerManagement />;
}
