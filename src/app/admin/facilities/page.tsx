import FacilityManagement from "@/components/admin/facilities/FacilityManagement";

export const metadata = {
  title: "Cơ sở vật chất & Thiết bị | OmniGym Admin",
  description: "Quản lý cơ sở vật chất, trang thiết bị và bảo trì phòng tập OmniGym",
};

export default function AdminFacilitiesPage() {
  return <FacilityManagement />;
}
