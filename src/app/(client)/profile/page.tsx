import CustomerProfileView from "@/components/customer/profile/CustomerProfileView";

export const metadata = {
  title: "Profile & Account Management | OmniGym",
  description: "Manage your OmniGym member profile, active packages, and history",
};

export default function ProfilePage() {
  return <CustomerProfileView />;
}
