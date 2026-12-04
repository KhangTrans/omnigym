import FacilityManagement from "@/components/admin/facilities/FacilityManagement";

export const metadata = {
  title: "Facilities & Equipment | OmniGym Admin",
  description: "Manage gym facilities, equipment, and maintenance schedules",
};

export default function AdminFacilitiesPage() {
  return <FacilityManagement />;
}
