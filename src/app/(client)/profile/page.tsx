import CustomerProfileView from "@/components/customer/profile/CustomerProfileView";

export const metadata = {
  title: "Thông tin cá nhân & Quản lý tài khoản | OmniGym",
  description: "Trang thông tin tài khoản hội viên, gói tập và lịch sử OmniGym",
};

export default function ProfilePage() {
  return <CustomerProfileView />;
}
