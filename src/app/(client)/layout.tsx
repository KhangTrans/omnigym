"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "../AuthProvider";
import {
  Home,
  Dumbbell,
  MapPin,
  Users,
  CreditCard,
  BookOpen,
  Bot,
  User,
  Search,
  Bell,
  ShoppingBag,
  LogOut,
  MessageSquare,
  Activity,
  QrCode,
} from "lucide-react";
import CheckInQrModal from "@/components/customer/CheckInQrModal";

export default function ClientLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isSignedIn, loading, logout } = useAuth();
  const [isQrModalOpen, setIsQrModalOpen] = useState(false);

  const role = (user?.role || "").toUpperCase();
  const roles = (user?.roles || []).map((r) => r.toUpperCase());
  const isAdminOrStaff =
    role === "ADMIN" ||
    role === "SYSTEM_ADMIN" ||
    role === "MANAGER" ||
    role === "STAFF" ||
    roles.includes("ADMIN") ||
    roles.includes("SYSTEM_ADMIN") ||
    roles.includes("MANAGER") ||
    roles.includes("STAFF");
  const isTrainer = role === "TRAINER" || roles.includes("TRAINER");

  // Điều hướng tự động: Tài khoản Huấn luyện viên hoặc Quản trị vào đúng không gian chuyên trách
  useEffect(() => {
    if (!loading && isSignedIn && user) {
      if (isTrainer) {
        const approvalStatus = (user.approvalStatus || "").toUpperCase();
        if (approvalStatus === "PENDING" || approvalStatus === "REJECTED") {
          router.replace("/trainer/profile");
        } else if (pathname === "/profile" || pathname.startsWith("/profile/")) {
          router.replace("/trainer/profile");
        } else {
          router.replace("/trainer/dashboard");
        }
      } else if (isAdminOrStaff) {
        router.replace("/admin/dashboard");
      }
    }
  }, [loading, isSignedIn, user, isTrainer, isAdminOrStaff, pathname, router]);

  // Ngăn chặn hiển thị nhầm giao diện Học viên cho Huấn luyện viên hoặc Quản trị
  if (loading || (isSignedIn && (isTrainer || isAdminOrStaff))) {
    return (
      <div className="min-h-screen bg-[#070b13] flex items-center justify-center text-zinc-400">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-xs font-semibold tracking-wider uppercase text-zinc-400">
            {isTrainer
              ? "Đang chuyển hướng tới Không gian Huấn luyện viên..."
              : isAdminOrStaff
              ? "Đang chuyển hướng tới Không gian Quản trị..."
              : "Đang tải dữ liệu..."}
          </p>
        </div>
      </div>
    );
  }

  const roleLabel = "Hội viên OmniGym";

  const menuGroups = [
    {
      title: "Học viên (Client)",
      items: [
        { name: "Trang chủ", href: "/", icon: <Home className="w-4 h-4" /> },
        {
          name: "Luyện tập",
          href: "/luyen-tap",
          icon: <Dumbbell className="w-4 h-4" />,
        },
        {
          name: "Thông tin phòng tập",
          href: "/phong-gym",
          icon: <MapPin className="w-4 h-4" />,
        },
        {
          name: "Huấn luyện viên",
          href: "/huan-luyen-vien",
          icon: <Users className="w-4 h-4" />,
        },
        {
          name: "Gói tập",
          href: "/goi-tap",
          icon: <ShoppingBag className="w-4 h-4" />,
        },
        {
          name: "Mã Check-in QR",
          href: "/check-in",
          icon: <QrCode className="w-4 h-4 text-emerald-400" />,
        },
        {
          name: "Kiến thức",
          href: "/kien-thuc",
          icon: <BookOpen className="w-4 h-4" />,
        },
        {
          name: "Tính chỉ số thể lực",
          href: "/tinh-chi-so",
          icon: <Activity className="w-4 h-4" />,
        },
        {
          name: "Omni AI Assistant",
          href: "/tro-ly-ai",
          icon: <Bot className="w-4 h-4" />,
        },
        {
          name: "Trò chuyện HLV",
          href: "/tin-nhan",
          icon: <MessageSquare className="w-4 h-4" />,
        },
        {
          name: "Hồ sơ & Cài đặt",
          href: "/profile",
          icon: <User className="w-4 h-4" />,
        },
      ],
    },
  ];

  const bottomNavItems = [
    { name: "Trang chủ", href: "/", icon: <Home className="w-4.5 h-4.5" /> },
    {
      name: "Luyện tập",
      href: "/luyen-tap",
      icon: <Dumbbell className="w-4.5 h-4.5" />,
    },
    {
      name: "Phòng tập",
      href: "/phong-gym",
      icon: <MapPin className="w-4.5 h-4.5" />,
    },
    {
      name: "Góc AI",
      href: "/tro-ly-ai",
      icon: <Bot className="w-5.5 h-5.5 text-zinc-950" />,
      isSpecial: true,
    },
    { name: "HLV", href: "/huan-luyen-vien", icon: <Users className="w-4.5 h-4.5" /> },
    {
      name: "Gói tập",
      href: "/goi-tap",
      icon: <ShoppingBag className="w-4.5 h-4.5" />,
    },
    {
      name: "Cá nhân",
      href: "/profile",
      icon: <User className="w-4.5 h-4.5" />,
    },
  ];

  return (
    <div className="flex min-h-screen bg-[#070b13] text-zinc-100 font-sans transition-colors duration-200">
      {/* Sidebar - Desktop */}
      <aside className="w-64 border-r border-[#17223b]/85 bg-[#060913] hidden lg:flex flex-col z-40 sticky top-0 h-screen">
        <div className="h-20 flex items-center px-6 border-b border-[#17223b]/85 gap-3">
          <div className="w-9 h-9 rounded-lg overflow-hidden flex items-center justify-center text-zinc-950 shadow-md shadow-emerald-500/25 bg-black">
            <img src="/logo.png" alt="OmniGym Logo" className="w-full h-full object-cover" />
          </div>
          <div>
            <h1 className="font-black text-base text-white tracking-wider">
              OMNIGYM
            </h1>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-6 overflow-y-auto">
          {menuGroups.map((group, idx) => (
            <div key={idx} className="space-y-1.5">
              {group.items.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center gap-3 px-3 py-2 text-sm font-semibold rounded-lg transition-all duration-200 group relative ${
                      isActive
                        ? "bg-emerald-500/10 text-emerald-400"
                        : "text-zinc-400 hover:bg-zinc-850/40 hover:text-white"
                    }`}
                  >
                    {isActive && (
                      <span className="absolute left-0 w-1 h-5 rounded-r bg-emerald-500" />
                    )}
                    <span
                      className={`${isActive ? "text-emerald-500" : "text-zinc-550 group-hover:text-zinc-300"}`}
                    >
                      {item.icon}
                    </span>
                    {item.name}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>

        {/* Sidebar Footer User Card */}
        {isSignedIn ? (
          <div className="p-4 border-t border-[#17223b]/85 flex flex-col gap-2.5 bg-[#0d1424]/40">
            <div className="flex items-center justify-between w-full group">
              <Link href="/profile" className="flex items-center gap-3 overflow-hidden flex-1">
                <div className="shrink-0 w-8 h-8 rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-xs font-black text-emerald-400">
                  {user?.fullName?.slice(0, 2).toUpperCase() || "OG"}
                </div>
                <div className="text-left overflow-hidden">
                  <p className="text-xs font-bold text-zinc-200 truncate group-hover:text-emerald-400 transition-colors">
                    {user?.fullName || "Học viên"}
                  </p>
                  <p className="text-[9px] text-emerald-500 font-extrabold tracking-wider uppercase truncate">
                    {roleLabel}
                  </p>
                </div>
              </Link>

              <button
                onClick={logout}
                className="p-1.5 text-zinc-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-all shrink-0 cursor-pointer"
                title="Đăng xuất"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        ) : (
          <div className="p-4 border-t border-[#17223b]/85 flex flex-col gap-2 bg-[#0d1424]/40">
            <Link href="/login" className="w-full py-2 bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs rounded-xl transition-all text-center shadow-sm shadow-emerald-500/20">
              Đăng Nhập
            </Link>
            <Link href="/register" className="w-full py-1.5 border border-[#1e2d4a] hover:border-emerald-500/40 bg-[#0c1220] hover:bg-[#111a2e] text-zinc-300 hover:text-white font-semibold text-xs rounded-xl transition-all text-center">
              Đăng Ký Hội Viên
            </Link>
          </div>
        )}
      </aside>

      {/* Main Content Container */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-20 border-b border-[#17223b]/85 bg-[#060913]/95 backdrop-blur-md flex items-center justify-between px-6 sticky top-0 z-30">
          <div className="flex items-center gap-4">
            <div>
              <h2 className="text-sm font-extrabold text-white flex items-center gap-1">
                Chào buổi sáng, {user?.fullName || "Bạn"}!{" "}
                <span className="text-amber-500">👋</span>
              </h2>
              <p className="text-[10px] text-zinc-450 font-bold uppercase tracking-wider mt-0.5">
                Hôm nay là ngày tập Chân & Mông. Sẵn sàng chưa?
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {/* Search Box */}
            <div className="hidden md:flex items-center gap-2 px-3 py-1.5 border border-[#17223b]/85 rounded-lg bg-zinc-900/50 text-xs text-zinc-400 w-48">
              <Search className="w-3.5 h-3.5" />
              <span>Tìm kiếm nhanh...</span>
            </div>

            {/* Notification Bell */}
            <button className="relative p-2 text-zinc-400 hover:text-zinc-200 bg-[#0e1422] border border-[#17223b]/85 rounded-xl flex items-center justify-center transition-colors">
              <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-red-500" />
              <Bell className="w-4 h-4" />
            </button>

            {/* Dynamic QR Check-in button (UC-21) */}
            {isSignedIn && (
              <button
                onClick={() => setIsQrModalOpen(true)}
                className="flex items-center gap-1.5 px-3.5 py-2 bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs rounded-xl shadow-md shadow-emerald-500/25 transition-all cursor-pointer border border-emerald-400/30"
                title="Mở mã QR Check-in vào phòng tập (UC-21)"
              >
                <QrCode className="w-3.5 h-3.5 text-white" />
                <span className="hidden sm:inline">MÃ CHECK-IN</span>
              </button>
            )}

            {/* Set schedule green button */}
            <Link
              href="/luyen-tap"
              className="hidden sm:flex items-center gap-1.5 px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs rounded-xl shadow-md shadow-emerald-500/20 transition-all"
            >
              <span>+</span> ĐẶT LỊCH TẬP
            </Link>

            {/* User Profile */}
            <div className="flex items-center gap-3 pl-3 border-l border-[#17223b]/85">
              {!isSignedIn ? (
                <div className="flex items-center gap-2">
                  <Link href="/login" className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs rounded-xl transition-all">
                    Đăng nhập
                  </Link>
                  <Link href="/register" className="px-3 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs rounded-xl shadow-md transition-all">
                    Đăng ký
                  </Link>
                </div>
              ) : (
                <div className="flex items-center gap-3">
                  <Link href="/profile" className="shrink-0 block">
                    <div className="w-9 h-9 rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-xs font-black text-emerald-400">
                      {user?.fullName?.slice(0, 2).toUpperCase() || "OG"}
                    </div>
                  </Link>
                  <Link href="/profile" className="hidden md:block text-left hover:opacity-80 transition-opacity">
                    <p className="text-xs font-semibold text-zinc-200">
                      {user?.fullName || "Khách"}
                    </p>
                    <p className="text-[10px] text-emerald-400 uppercase font-bold tracking-wider">
                      {roleLabel}
                    </p>
                  </Link>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 p-6 lg:p-8 overflow-y-scroll pb-24 lg:pb-8">
          {children}
        </main>
      </div>

      {/* Sticky Bottom Tab Bar - Mobile only */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 h-16 bg-[#070b13] border-t border-zinc-800/40 z-30 flex justify-around items-center px-2 pb-safe shadow-lg">
        {bottomNavItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center justify-center flex-1 h-full py-1 text-center transition-all ${
                item.isSpecial
                  ? "relative -top-3"
                  : isActive
                  ? "text-emerald-400 font-bold"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              {item.isSpecial ? (
                <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-emerald-400 to-cyan-400 flex items-center justify-center shadow-lg shadow-emerald-500/30 transform active:scale-95 transition-transform border-4 border-[#070b13]">
                  {item.icon}
                </div>
              ) : (
                <span
                  className={`${isActive ? "text-emerald-400 scale-110" : "text-zinc-555"} transition-transform`}
                >
                  {item.icon}
                </span>
              )}
              <span className={`text-[10px] mt-1 tracking-tight ${item.isSpecial ? "font-bold text-emerald-400" : "font-medium"}`}>
                {item.name}
              </span>
            </Link>
          );
        })}
      </div>

      {/* Dynamic QR Check-in Modal (UC-21, BR-031, BR-033) */}
      <CheckInQrModal
        isOpen={isQrModalOpen}
        onClose={() => setIsQrModalOpen(false)}
        onOpenHistory={() => router.push("/check-in")}
      />
    </div>
  );
}
