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
  Menu,
  X,
  ChevronRight,
  ShieldCheck,
  Receipt,
  Video,
} from "lucide-react";
import CheckInQrModal from "@/components/customer/CheckInQrModal";
import { useUnreadChatCount } from "@/hooks/useUnreadChatCount";

export default function ClientLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isSignedIn, loading, logout } = useAuth();
  const unreadChatCount = useUnreadChatCount();
  const [isQrModalOpen, setIsQrModalOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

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

  // Danh sách các trang yêu cầu đăng nhập tài khoản Hội viên (Customer-only)
  const CUSTOMER_ONLY_PATHS = [
    "/luyen-tap",
    "/lich-su-giao-dich",
    "/tro-ly-ai",
    "/tin-nhan",
    "/profile",
    "/check-in-history",
  ];
  const isCustomerOnlyRoute = CUSTOMER_ONLY_PATHS.some(
    (p) => pathname === p || pathname.startsWith(p + "/")
  );

  // Đóng mobile menu khi chuyển trang
  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [pathname]);

  // Điều hướng tự động: Huấn luyện viên, Quản trị hoặc Chuyển hướng khi Khách truy cập trang Hội viên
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
    } else if (!loading && !isSignedIn && isCustomerOnlyRoute) {
      router.replace(`/login?redirect=${encodeURIComponent(pathname)}`);
    }
  }, [loading, isSignedIn, user, isTrainer, isAdminOrStaff, isCustomerOnlyRoute, pathname, router]);

  // Ngăn chặn hiển thị nhầm giao diện Học viên cho Huấn luyện viên hoặc Quản trị, hoặc khách chưa đăng nhập truy cập trang hội viên
  if (loading || (isSignedIn && (isTrainer || isAdminOrStaff)) || (!isSignedIn && isCustomerOnlyRoute)) {
    return (
      <div className="min-h-screen bg-[#070b13] flex items-center justify-center text-zinc-400">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-xs font-semibold tracking-wider uppercase text-zinc-400">
            {isTrainer
              ? "Đang chuyển hướng tới Không gian Huấn luyện viên..."
              : isAdminOrStaff
              ? "Đang chuyển hướng tới Không gian Quản trị..."
              : !isSignedIn && isCustomerOnlyRoute
              ? "Đang chuyển hướng tới trang Đăng nhập..."
              : "Đang tải dữ liệu..."}
          </p>
        </div>
      </div>
    );
  }

  const roleLabel = "Hội viên OmniGym";

  // Menu dành riêng cho Hội viên (đã đăng nhập)
  const customerMenuGroups = [
    {
      title: "Hội Viên & Tập Luyện",
      items: [
        { name: "Trang chủ", href: "/", icon: <Home className="w-4 h-4" /> },
        {
          name: "Luyện tập & Lịch PT",
          href: "/luyen-tap",
          icon: <Dumbbell className="w-4 h-4" />,
        },
        {
          name: "Gói đã mua & Giao dịch",
          href: "/lich-su-giao-dich",
          icon: <Receipt className="w-4 h-4" />,
        },
        {
          name: "Trò chuyện HLV",
          href: "/tin-nhan",
          icon: <MessageSquare className="w-4 h-4" />,
        },
        {
          name: "Omni AI Assistant",
          href: "/tro-ly-ai",
          icon: <Bot className="w-4 h-4" />,
        },
        {
          name: "Khảo sát thể trạng",
          href: "/khao-sat-suc-khoe",
          icon: <Activity className="w-4 h-4" />,
        },
        {
          name: "Hồ sơ & Cài đặt",
          href: "/profile",
          icon: <User className="w-4 h-4" />,
        },
      ],
    },
    {
      title: "Khám Phá & Tiện Ích",
      items: [
        {
          name: "Kho bài tập",
          href: "/bai-tap",
          icon: <Video className="w-4 h-4" />,
        },
        {
          name: "Thông tin phòng gym",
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
          name: "Tính chỉ số thể lực",
          href: "/tinh-chi-so",
          icon: <Activity className="w-4 h-4" />,
        },
        {
          name: "Kiến thức",
          href: "/kien-thuc",
          icon: <BookOpen className="w-4 h-4" />,
        },
        {
          name: "Lịch sử Check-in",
          href: "/check-in-history",
          icon: <QrCode className="w-4 h-4" />,
        },
      ],
    },
  ];

  // Menu dành cho Khách vãng lai (Guest - chưa đăng nhập)
  const guestMenuGroups = [
    {
      title: "Khám Phá Dịch Vụ",
      items: [
        { name: "Trang chủ", href: "/", icon: <Home className="w-4 h-4" /> },
        {
          name: "Thông tin phòng gym",
          href: "/phong-gym",
          icon: <MapPin className="w-4 h-4" />,
        },
        {
          name: "Huấn luyện viên",
          href: "/huan-luyen-vien",
          icon: <Users className="w-4 h-4" />,
        },
        {
          name: "Gói tập & Bảng giá",
          href: "/goi-tap",
          icon: <ShoppingBag className="w-4 h-4" />,
        },
        {
          name: "Kho bài tập mẫu",
          href: "/bai-tap",
          icon: <Video className="w-4 h-4" />,
        },
        {
          name: "Tính chỉ số thể lực",
          href: "/tinh-chi-so",
          icon: <Activity className="w-4 h-4" />,
        },
        {
          name: "Kiến thức thể hình",
          href: "/kien-thuc",
          icon: <BookOpen className="w-4 h-4" />,
        },
        {
          name: "Đăng ký làm HLV",
          href: "/dang-ky-pt",
          icon: <ShieldCheck className="w-4 h-4" />,
        },
      ],
    },
  ];

  // Phân quyền hiển thị Menu: Guest vs Customer
  const menuGroups = isSignedIn ? customerMenuGroups : guestMenuGroups;

  // Thanh điều hướng đáy di động (phân tách theo trạng thái đăng nhập)
  const bottomNavItems = isSignedIn
    ? [
        { name: "Trang chủ", href: "/", icon: <Home className="w-4.5 h-4.5" /> },
        {
          name: "Luyện tập",
          href: "/luyen-tap",
          icon: <Dumbbell className="w-4.5 h-4.5" />,
        },
        {
          name: "Mã Check-in",
          href: "#checkin-modal",
          icon: <QrCode className="w-5.5 h-5.5 text-zinc-950" />,
          isSpecial: true,
          onClick: () => setIsQrModalOpen(true),
        },
        {
          name: "Gói tập",
          href: "/goi-tap",
          icon: <ShoppingBag className="w-4.5 h-4.5" />,
        },
        {
          name: "Hồ sơ",
          href: "/profile",
          icon: <User className="w-4.5 h-4.5" />,
        },
      ]
    : [
        { name: "Trang chủ", href: "/", icon: <Home className="w-4.5 h-4.5" /> },
        {
          name: "Phòng gym",
          href: "/phong-gym",
          icon: <MapPin className="w-4.5 h-4.5" />,
        },
        {
          name: "HLV",
          href: "/huan-luyen-vien",
          icon: <Users className="w-4.5 h-4.5" />,
        },
        {
          name: "Gói tập",
          href: "/goi-tap",
          icon: <ShoppingBag className="w-4.5 h-4.5" />,
        },
        {
          name: "Đăng nhập",
          href: "/login",
          icon: <User className="w-4.5 h-4.5" />,
        },
      ];

  return (
    <div className="flex min-h-screen bg-[#070b13] text-zinc-100 font-sans transition-colors duration-200">
      {/* Sidebar - Desktop (>= 1024px) */}
      <aside className="w-64 border-r border-[#17223b]/85 bg-[#060913] hidden lg:flex flex-col z-40 sticky top-0 h-screen">
        <div className="h-16 sm:h-20 flex items-center px-6 border-b border-[#17223b]/85 gap-3">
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
              <p className="px-3 text-[10px] font-black uppercase tracking-wider text-zinc-500">
                {group.title}
              </p>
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
                    <span className="flex-1 truncate">{item.name}</span>
                    {item.href === "/tin-nhan" && unreadChatCount > 0 && (
                      <span
                        title={`${unreadChatCount} tin nhắn chưa đọc`}
                        className="min-w-[20px] h-5 px-1.5 bg-red-500 text-white font-bold text-[10px] rounded-full flex items-center justify-center shrink-0 shadow-md shadow-red-500/40 ml-auto animate-pulse"
                      >
                        {unreadChatCount > 5 ? "5+" : unreadChatCount}
                      </span>
                    )}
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

      {/* Mobile & Tablet Drawer Menu */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-black/80 backdrop-blur-sm transition-opacity"
            onClick={() => setIsMobileMenuOpen(false)}
          />
          <div className="fixed inset-y-0 left-0 w-72 max-w-[80vw] bg-[#070b13] border-r border-[#17223b] p-4 flex flex-col z-50 shadow-2xl animate-fade-in">
            {/* Drawer Header */}
            <div className="flex items-center justify-between pb-4 border-b border-[#17223b]">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg overflow-hidden bg-black flex items-center justify-center">
                  <img src="/logo.png" alt="Logo" className="w-full h-full object-cover" />
                </div>
                <span className="font-black text-white text-base tracking-wider">OMNIGYM</span>
              </div>
              <button
                onClick={() => setIsMobileMenuOpen(false)}
                className="p-1.5 text-zinc-400 hover:text-white rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Drawer Navigation Links */}
            <nav className="flex-1 overflow-y-auto py-3 space-y-4">
              {menuGroups.map((group, gIdx) => (
                <div key={gIdx} className="space-y-1">
                  <p className="px-3 text-[10px] font-black uppercase tracking-wider text-zinc-500">
                    {group.title}
                  </p>
                  {group.items.map((item) => {
                    const isActive = pathname === item.href;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setIsMobileMenuOpen(false)}
                        className={`flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-bold transition-all ${
                          isActive
                            ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                            : "text-zinc-400 hover:bg-[#0e1628] hover:text-white"
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className={isActive ? "text-emerald-400" : "text-zinc-500"}>
                            {item.icon}
                          </span>
                          <span className="truncate">{item.name}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          {item.href === "/tin-nhan" && unreadChatCount > 0 && (
                            <span
                              title={`${unreadChatCount} tin nhắn chưa đọc`}
                              className="min-w-[18px] h-[18px] px-1 bg-red-500 text-white font-bold text-[9px] rounded-full flex items-center justify-center shadow-sm"
                            >
                              {unreadChatCount > 5 ? "5+" : unreadChatCount}
                            </span>
                          )}
                          {isActive && <ChevronRight className="w-3.5 h-3.5 text-emerald-400 shrink-0" />}
                        </div>
                      </Link>
                    );
                  })}
                </div>
              ))}
            </nav>

            {/* Drawer Footer */}
            {isSignedIn ? (
              <div className="pt-3 border-t border-[#17223b] flex items-center justify-between">
                <Link
                  href="/profile"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="flex items-center gap-2.5 min-w-0 flex-1"
                >
                  <div className="w-8 h-8 rounded-full bg-emerald-500/20 text-emerald-400 font-bold flex items-center justify-center text-xs shrink-0">
                    {user?.fullName?.slice(0, 2).toUpperCase() || "OG"}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-white truncate">{user?.fullName}</p>
                    <p className="text-[10px] text-zinc-400 font-mono truncate">{user?.customerCode || "CUS"}</p>
                  </div>
                </Link>
                <button
                  onClick={logout}
                  className="p-2 text-zinc-400 hover:text-rose-400 cursor-pointer"
                  title="Đăng xuất"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="pt-3 border-t border-[#17223b] flex flex-col gap-2">
                <Link
                  href="/login"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="w-full py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs rounded-xl text-center shadow-md transition-all"
                >
                  Đăng Nhập
                </Link>
                <Link
                  href="/register"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="w-full py-2 bg-[#0c1220] border border-[#1e2d4a] hover:border-emerald-500/40 text-zinc-300 font-semibold text-xs rounded-xl text-center transition-all"
                >
                  Đăng Ký Hội Viên
                </Link>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Main Content Container */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 sm:h-20 border-b border-[#17223b]/85 bg-[#060913]/95 backdrop-blur-md flex items-center justify-between px-3 sm:px-6 sticky top-0 z-30">
          <div className="flex items-center gap-2.5 sm:gap-4 min-w-0">
            {/* Hamburger Button for Mobile & Tablet */}
            <button
              onClick={() => setIsMobileMenuOpen(true)}
              className="lg:hidden p-2 text-zinc-400 hover:text-white bg-[#0e1422] border border-[#17223b] rounded-xl flex items-center justify-center shrink-0 cursor-pointer"
              title="Menu điều hướng"
            >
              <Menu className="w-4 h-4 sm:w-5 sm:h-5 text-zinc-300" />
            </button>

            <div className="min-w-0">
              {isSignedIn ? (
                <>
                  <h2 className="text-xs sm:text-sm font-extrabold text-white flex items-center gap-1 truncate">
                    <span>Chào {user?.fullName?.split(" ").slice(-1)[0] || "Hội viên"}!</span>{" "}
                    <span className="text-amber-500">👋</span>
                  </h2>
                  <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider mt-0.5 hidden sm:block truncate">
                    Hôm nay là ngày tập Chân & Mông. Sẵn sàng chưa?
                  </p>
                </>
              ) : (
                <>
                  <h2 className="text-xs sm:text-sm font-extrabold text-white flex items-center gap-1 truncate">
                    <span>Chào mừng bạn đến với OmniGym!</span>{" "}
                    <span className="text-amber-500">👋</span>
                  </h2>
                  <p className="text-[10px] text-emerald-400 font-semibold tracking-wide mt-0.5 hidden sm:block truncate">
                    Hệ thống phòng tập cao cấp & Đặt lịch HLV cá nhân
                  </p>
                </>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Search Box - Desktop only */}
            <div className="hidden xl:flex items-center gap-2 px-3 py-1.5 border border-[#17223b]/85 rounded-lg bg-zinc-900/50 text-xs text-zinc-400 w-44">
              <Search className="w-3.5 h-3.5" />
              <span>Tìm kiếm...</span>
            </div>

            {/* Notification Bell - chỉ hiện khi đã đăng nhập */}
            {isSignedIn && (
              <button className="relative p-2 text-zinc-400 hover:text-zinc-200 bg-[#0e1422] border border-[#17223b]/85 rounded-xl flex items-center justify-center transition-colors">
                <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-red-500" />
                <Bell className="w-4 h-4" />
              </button>
            )}

            {/* Dynamic QR Check-in button - Responsive (chỉ hiện khi đã đăng nhập) */}
            {isSignedIn && (
              <button
                onClick={() => setIsQrModalOpen(true)}
                className="flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3.5 py-1.5 sm:py-2 bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs rounded-xl shadow-md shadow-emerald-500/25 transition-all cursor-pointer border border-emerald-400/30"
                title="Mở mã QR Check-in vào phòng tập"
              >
                <QrCode className="w-3.5 h-3.5 text-white shrink-0" />
                <span className="text-[11px] sm:text-xs">MÃ QR</span>
              </button>
            )}

            {/* Quick Action Button - Tablet & Desktop */}
            {isSignedIn ? (
              <Link
                href="/luyen-tap"
                className="hidden md:flex items-center gap-1.5 px-3 py-1.5 sm:px-4 sm:py-2 bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs rounded-xl shadow-md shadow-emerald-500/20 transition-all shrink-0"
              >
                <span>+</span> <span className="hidden lg:inline">ĐẶT LỊCH TẬP</span><span className="lg:hidden">LỊCH TẬP</span>
              </Link>
            ) : (
              <Link
                href="/goi-tap"
                className="hidden md:flex items-center gap-1.5 px-3 py-1.5 sm:px-4 sm:py-2 bg-emerald-500/15 hover:bg-emerald-500 hover:text-zinc-950 text-emerald-400 border border-emerald-500/30 font-bold text-xs rounded-xl transition-all shrink-0"
              >
                <ShoppingBag className="w-3.5 h-3.5" />
                <span className="hidden lg:inline">KHÁM PHÁ GÓI TẬP</span><span className="lg:hidden">GÓI TẬP</span>
              </Link>
            )}

            {/* User Profile Avatar */}
            <div className="flex items-center pl-1 sm:pl-2 border-l border-[#17223b]/85">
              {!isSignedIn ? (
                <div className="flex items-center gap-1.5 sm:gap-2">
                  <Link href="/login" className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs rounded-xl transition-all">
                    Đăng nhập
                  </Link>
                  <Link href="/register" className="hidden sm:inline-block px-3 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs rounded-xl shadow-md transition-all">
                    Đăng ký
                  </Link>
                </div>
              ) : (
                <Link href="/profile" className="flex items-center gap-2 group">
                  <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-xs font-black text-emerald-400 shrink-0">
                    {user?.fullName?.slice(0, 2).toUpperCase() || "OG"}
                  </div>
                  <div className="hidden lg:block text-left">
                    <p className="text-xs font-semibold text-zinc-200 group-hover:text-emerald-400 transition-colors truncate max-w-[100px]">
                      {user?.fullName || "Khách"}
                    </p>
                    <p className="text-[9px] text-emerald-400 uppercase font-bold tracking-wider">
                      {roleLabel}
                    </p>
                  </div>
                </Link>
              )}
            </div>
          </div>
        </header>

        {/* Main Content Area - Thích ứng padding cho Mobile, Tablet & Desktop */}
        <main className="flex-1 p-3.5 sm:p-5 lg:p-8 overflow-y-auto pb-24 lg:pb-8 max-w-full">
          {children}
        </main>
      </div>

      {/* Sticky Bottom Tab Bar - Mobile only (Công thái học, QR ở chính giữa) */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 h-16 bg-[#070b13]/95 backdrop-blur-md border-t border-zinc-800/60 z-30 flex justify-around items-center px-1 pb-safe shadow-2xl">
        {bottomNavItems.map((item, idx) => {
          const isActive = pathname === item.href;
          if (item.isSpecial) {
            return (
              <button
                key={idx}
                onClick={item.onClick}
                className="flex flex-col items-center justify-center flex-1 h-full py-1 text-center relative -top-3 cursor-pointer"
                title="Mở mã QR check-in"
              >
                <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-emerald-400 to-teal-500 flex items-center justify-center shadow-lg shadow-emerald-500/40 transform active:scale-95 transition-transform border-4 border-[#070b13]">
                  {item.icon}
                </div>
                <span className="text-[10px] mt-0.5 tracking-tight font-black text-emerald-400">
                  {item.name}
                </span>
              </button>
            );
          }

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center justify-center flex-1 h-full py-1 text-center transition-all ${
                isActive
                  ? "text-emerald-400 font-bold"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              <span
                className={`${isActive ? "text-emerald-400 scale-110" : "text-zinc-500"} transition-transform`}
              >
                {item.icon}
              </span>
              <span className={`text-[10px] mt-1 tracking-tight ${isActive ? "font-bold text-emerald-400" : "font-medium"}`}>
                {item.name}
              </span>
            </Link>
          );
        })}
      </div>

      {/* Dynamic QR Check-in Modal */}
      <CheckInQrModal
        isOpen={isQrModalOpen}
        onClose={() => setIsQrModalOpen(false)}
        onOpenHistory={() => router.push("/check-in-history")}
      />
    </div>
  );
}
