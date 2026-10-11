import type { Metadata } from "next";
import { AuthProvider } from "./AuthProvider";
import { ToastProvider } from "@/components/ToastProvider";
import { SWRProvider } from "@/components/SWRProvider";
import "./globals.css";

export const metadata: Metadata = {
  title: "OmniGym - Hệ Thống Quản Lý & Luyện Tập Thông Minh",
  description: "OmniGym - Nền tảng kết nối Huấn luyện viên cá nhân và Hội viên phòng tập cao cấp, cung cấp giáo án luyện tập, thực đơn dinh dưỡng và quản lý chuyên nghiệp.",
  icons: {
    icon: "/logo.png",
    shortcut: "/logo.png",
    apple: "/logo.png",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi" className="h-full antialiased">
      <body className="min-h-full flex flex-col">
        <AuthProvider>
          <SWRProvider>
            <ToastProvider>
              {children}
            </ToastProvider>
          </SWRProvider>
        </AuthProvider>
      </body>
    </html>
  );
}