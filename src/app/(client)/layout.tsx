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
  Video,
  Utensils,
  TrendingUp,
  Sparkles,
} from "lucide-react";
import CheckInQrModal from "@/components/customer/CheckInQrModal";
import { useUnreadChatCount } from "@/hooks/useUnreadChatCount";
import { useUnreadNotificationCount } from "@/hooks/useUnreadNotificationCount";

export default function ClientLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isSignedIn, loading, logout } = useAuth();
  const unreadChatCount = useUnreadChatCount();
  const unreadNotificationCount = useUnreadNotificationCount();
  const [isQrModalOpen, setIsQrModalOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const role = (user?.role || "").toUpperCase();
  const roles = (user?.roles || []).map((r) => r.toUpperCase());
  const allRoles = Array.from(new Set([role, ...roles]));
  const isAdminOrManager =
    allRoles.includes("ADMIN") ||
    allRoles.includes("SYSTEM_ADMIN") ||
    allRoles.includes("MANAGER");
  const isStaffOnly = allRoles.includes("STAFF") && !isAdminOrManager;
  const isAdminOrStaff = isAdminOrManager || isStaffOnly;
  const isTrainer = role === "TRAINER" || roles.includes("TRAINER");

  // Danh sách các trang yêu cầu đăng nhập tài khoản Hội viên (Customer-only)
  const CUSTOMER_ONLY_PATHS = [
    "/workout",
    "/transaction-history",
    "/ai-assistant",
    "/messages",
    "/profile",
    "/check-in-history",
    "/body-metrics",
    "/trainer-recommendation",
  ];
  const isCustomerOnlyRoute = CUSTOMER_ONLY_PATHS.some(
    (p) => pathname === p || pathname.startsWith(p + "/"),
  );
  const isMessagesPage =
    pathname === "/messages" || pathname.startsWith("/messages/");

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
        } else if (
          pathname === "/profile" ||
          pathname.startsWith("/profile/")
        ) {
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
  }, [
    loading,
    isSignedIn,
    user,
    isTrainer,
    isAdminOrStaff,
    isStaffOnly,
    isCustomerOnlyRoute,
    pathname,
    router,
  ]);

  // Ngăn chặn hiển thị nhầm giao diện Học viên cho Huấn luyện viên hoặc Quản trị, hoặc khách chưa đăng nhập truy cập trang hội viên
  if (
    loading ||
    (isSignedIn && (isTrainer || isAdminOrStaff)) ||
    (!isSignedIn && isCustomerOnlyRoute)
  ) {
    return (
      <div className="min-h-screen bg-[#090d14] flex items-center justify-center text-zinc-400">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-xs font-semibold tracking-wider uppercase text-zinc-400">
            {isTrainer
              ? "Redirecting to Trainer Workspace..."
              : isStaffOnly
                ? "Redirecting to Front Desk Dashboard..."
                : isAdminOrStaff
                  ? "Redirecting to Admin Portal..."
                  : !isSignedIn && isCustomerOnlyRoute
                    ? "Redirecting to Sign In..."
                    : "Loading data..."}
          </p>
        </div>
      </div>
    );
  }

  const roleLabel = "OmniGym Member";

  // Customer Menu (signed in)
  const customerMenuGroups = [
    {
      title: "Member & Training",
      items: [
        { name: "Home", href: "/", icon: <Home className="w-4 h-4" /> },
        {
          name: "Workouts & PT Schedule",
          href: "/workout",
          icon: <Dumbbell className="w-4 h-4" />,
        },
        {
          name: "Gợi ý HLV phù hợp",
          href: "/trainer-recommendation",
          icon: <Sparkles className="w-4 h-4 text-emerald-400" />,
        },
        {
          name: "Notifications",
          href: "/notifications",
          icon: <Bell className="w-4 h-4" />,
        },
        {
          name: "Body Metrics & Progress",
          href: "/body-metrics",
          icon: <TrendingUp className="w-4 h-4" />,
        },
        {
          name: "Diet & Nutrition Plan",
          href: "/nutrition-plan",
          icon: <Utensils className="w-4 h-4" />,
        },
        {
          name: "Trainer Chat",
          href: "/messages",
          icon: <MessageSquare className="w-4 h-4" />,
        },
        {
          name: "Omni AI Assistant",
          href: "/ai-assistant",
          icon: <Bot className="w-4 h-4" />,
        },
        {
          name: "Health Assessment",
          href: "/health-assessment",
          icon: <Activity className="w-4 h-4" />,
        },
        {
          name: "Profile & Settings",
          href: "/profile",
          icon: <User className="w-4 h-4" />,
        },
      ],
    },
    {
      title: "Explore & Services",
      items: [
        {
          name: "Exercise Library",
          href: "/exercises",
          icon: <Video className="w-4 h-4" />,
        },
        {
          name: "Gym Info & Locations",
          href: "/gym-info",
          icon: <MapPin className="w-4 h-4" />,
        },
        {
          name: "Personal Trainers",
          href: "/trainers",
          icon: <Users className="w-4 h-4" />,
        },
        // {
        //   name: "Gợi ý HLV phù hợp",
        //   href: "/trainer-recommendation",
        //   icon: <Sparkles className="w-4 h-4 text-emerald-400" />,
        // },
        {
          name: "Packages & Pricing",
          href: "/packages",
          icon: <ShoppingBag className="w-4 h-4" />,
        },
        {
          name: "Fitness Calculator",
          href: "/fitness-calculator",
          icon: <Activity className="w-4 h-4" />,
        },
        {
          name: "Fitness Blog",
          href: "/knowledge",
          icon: <BookOpen className="w-4 h-4" />,
        },
      ],
    },
  ];

  // Guest Menu (not signed in)
  const guestMenuGroups = [
    {
      title: "Explore Services",
      items: [
        { name: "Home", href: "/", icon: <Home className="w-4 h-4" /> },
        {
          name: "Gym Info & Locations",
          href: "/gym-info",
          icon: <MapPin className="w-4 h-4" />,
        },
        {
          name: "Personal Trainers",
          href: "/trainers",
          icon: <Users className="w-4 h-4" />,
        },
        {
          name: "Packages & Pricing",
          href: "/packages",
          icon: <ShoppingBag className="w-4 h-4" />,
        },
        {
          name: "Exercise Library",
          href: "/exercises",
          icon: <Video className="w-4 h-4" />,
        },
        {
          name: "Fitness Calculator",
          href: "/fitness-calculator",
          icon: <Activity className="w-4 h-4" />,
        },
        {
          name: "Fitness Blog",
          href: "/knowledge",
          icon: <BookOpen className="w-4 h-4" />,
        },
        {
          name: "Become a Trainer",
          href: "/trainer-registration",
          icon: <ShieldCheck className="w-4 h-4" />,
        },
      ],
    },
  ];

  const menuGroups = isSignedIn ? customerMenuGroups : guestMenuGroups;

  // Mobile bottom navigation
  const bottomNavItems = isSignedIn
    ? [
        { name: "Home", href: "/", icon: <Home className="w-4.5 h-4.5" /> },
        {
          name: "Workouts",
          href: "/workout",
          icon: <Dumbbell className="w-4.5 h-4.5" />,
        },
        {
          name: "QR Check-in",
          href: "#checkin-modal",
          icon: <QrCode className="w-5.5 h-5.5 text-zinc-950" />,
          isSpecial: true,
          onClick: () => setIsQrModalOpen(true),
        },
        {
          name: "Packages",
          href: "/packages",
          icon: <ShoppingBag className="w-4.5 h-4.5" />,
        },
        {
          name: "Profile",
          href: "/profile",
          icon: <User className="w-4.5 h-4.5" />,
        },
      ]
    : [
        { name: "Home", href: "/", icon: <Home className="w-4.5 h-4.5" /> },
        {
          name: "Gym Info",
          href: "/gym-info",
          icon: <MapPin className="w-4.5 h-4.5" />,
        },
        {
          name: "Trainers",
          href: "/trainers",
          icon: <Users className="w-4.5 h-4.5" />,
        },
        {
          name: "Packages",
          href: "/packages",
          icon: <ShoppingBag className="w-4.5 h-4.5" />,
        },
        {
          name: "Sign In",
          href: "/login",
          icon: <User className="w-4.5 h-4.5" />,
        },
      ];

  return (
    <div
      className={`flex bg-[#0b0d11] text-zinc-100 font-sans transition-colors duration-200 ${
        isMessagesPage
          ? "h-screen max-h-screen overflow-hidden"
          : "min-h-screen"
      }`}
    >
      {/* Sidebar - Desktop (>= 1024px) */}
      <aside className="w-64 border-r border-[#1f232b] bg-[#0e1015] hidden lg:flex flex-col z-40 sticky top-0 h-screen">
        <div className="h-16 flex items-center px-6 border-b border-[#1f232b] gap-3">
          <div className="w-8 h-8 rounded-lg overflow-hidden flex items-center justify-center bg-black border border-[#1f232b]">
            <img
              src="/logo.png"
              alt="OmniGym Logo"
              className="w-full h-full object-cover"
            />
          </div>
          <div>
            <h1 className="font-bold text-sm text-white tracking-wider">
              OMNIGYM
            </h1>
          </div>
        </div>

        <nav className="flex-1 p-3.5 space-y-6 overflow-y-auto">
          {menuGroups.map((group, idx) => (
            <div key={idx} className="space-y-1">
              <p className="px-3 text-[11px] font-medium uppercase tracking-wider text-zinc-500">
                {group.title}
              </p>
              {group.items.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center gap-3 px-3 py-2 text-xs font-medium rounded-lg transition-colors group relative ${
                      isActive
                        ? "bg-emerald-500/10 text-emerald-400 font-semibold"
                        : "text-zinc-400 hover:bg-[#151820] hover:text-zinc-100"
                    }`}
                  >
                    {isActive && (
                      <span className="absolute left-0 w-0.5 h-4 rounded-r bg-emerald-500" />
                    )}
                    <span
                      className={`${isActive ? "text-emerald-400" : "text-zinc-500 group-hover:text-zinc-300"}`}
                    >
                      {item.icon}
                    </span>
                    <span className="flex-1 truncate">{item.name}</span>
                    {item.href === "/messages" && unreadChatCount > 0 && (
                      <span
                        title={`${unreadChatCount} tin nhắn chưa đọc`}
                        className="min-w-[18px] h-4.5 px-1 bg-rose-500 text-white font-semibold text-[9px] rounded-full flex items-center justify-center"
                      >
                        {unreadChatCount > 5 ? "5+" : unreadChatCount}
                      </span>
                    )}

                    {item.href === "/notifications" &&
                      unreadNotificationCount > 0 && (
                        <span
                          title={`${unreadNotificationCount} thông báo chưa đọc`}
                          className="min-w-[18px] h-4.5 px-1.5 bg-rose-500 text-white font-bold text-[10px] rounded-full flex items-center justify-center shrink-0 ml-auto shadow-sm"
                        >
                          {unreadNotificationCount > 99
                            ? "99+"
                            : unreadNotificationCount}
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
          <div className="p-3.5 border-t border-[#1f232b] flex flex-col gap-2 bg-[#12151b]/40">
            <div className="flex items-center justify-between w-full group">
              <Link
                href="/profile"
                className="flex items-center gap-2.5 overflow-hidden flex-1"
              >
                <div className="shrink-0 w-8 h-8 rounded-full bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-xs font-bold text-emerald-400">
                  {user?.fullName?.slice(0, 2).toUpperCase() || "OG"}
                </div>
                <div className="text-left overflow-hidden">
                  <p className="text-xs font-medium text-zinc-200 group-hover:text-emerald-400 transition-colors truncate">
                    {user?.fullName || "Member"}
                  </p>
                  <p className="text-[10px] text-zinc-500 font-medium truncate">
                    {roleLabel}
                  </p>
                </div>
              </Link>

              <button
                onClick={logout}
                className="p-1.5 text-zinc-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-md transition-colors shrink-0 cursor-pointer"
                title="Log Out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        ) : (
          <div className="p-3.5 border-t border-[#1f232b] flex flex-col gap-2 bg-[#12151b]/40">
            <Link
              href="/login"
              className="w-full py-2 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold text-xs rounded-lg transition-all text-center"
            >
              Sign In
            </Link>
            <Link
              href="/register"
              className="w-full py-1.5 border border-[#2a2f3a] hover:border-zinc-500 bg-[#151820] hover:bg-[#1a1e28] text-zinc-300 hover:text-white font-medium text-xs rounded-lg transition-all text-center"
            >
              Sign Up
            </Link>
          </div>
        )}
      </aside>

      {/* Mobile & Tablet Drawer Menu */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-xs transition-opacity"
            onClick={() => setIsMobileMenuOpen(false)}
          />
          <div className="fixed inset-y-0 left-0 w-72 max-w-[80vw] bg-[#0e1015] border-r border-[#1f232b] p-4 flex flex-col z-50 shadow-xl">
            {/* Drawer Header */}
            <div className="flex items-center justify-between pb-4 border-b border-[#1f232b]">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg overflow-hidden bg-black border border-[#1f232b] flex items-center justify-center">
                  <img
                    src="/logo.png"
                    alt="Logo"
                    className="w-full h-full object-cover"
                  />
                </div>
                <span className="font-bold text-white text-sm tracking-wider">
                  OMNIGYM
                </span>
              </div>
              <button
                onClick={() => setIsMobileMenuOpen(false)}
                className="p-1.5 text-zinc-400 hover:text-white rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Drawer Navigation Links */}
            <nav className="flex-1 overflow-y-auto py-3 space-y-4">
              {menuGroups.map((group, gIdx) => (
                <div key={gIdx} className="space-y-1">
                  <p className="px-3 text-[11px] font-medium uppercase tracking-wider text-zinc-500">
                    {group.title}
                  </p>
                  {group.items.map((item) => {
                    const isActive = pathname === item.href;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setIsMobileMenuOpen(false)}
                        className={`flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                          isActive
                            ? "bg-emerald-500/10 text-emerald-400 font-semibold"
                            : "text-zinc-400 hover:bg-[#151820] hover:text-white"
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span
                            className={
                              isActive ? "text-emerald-400" : "text-zinc-500"
                            }
                          >
                            {item.icon}
                          </span>
                          <span className="truncate">{item.name}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          {item.href === "/messages" && unreadChatCount > 0 && (
                            <span
                              title={`${unreadChatCount} unread messages`}
                              className="min-w-[18px] h-4.5 px-1 bg-rose-500 text-white font-semibold text-[9px] rounded-full flex items-center justify-center"
                            >
                              {unreadChatCount > 5 ? "5+" : unreadChatCount}
                            </span>
                          )}
                          {isActive && (
                            <ChevronRight className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                          )}
                        </div>
                      </Link>
                    );
                  })}
                </div>
              ))}
            </nav>

            {/* Drawer Footer */}
            {isSignedIn ? (
              <div className="pt-3 border-t border-[#1f232b] flex items-center justify-between">
                <Link
                  href="/profile"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="flex items-center gap-2.5 min-w-0 flex-1"
                >
                  <div className="w-8 h-8 rounded-full bg-emerald-500/15 text-emerald-400 font-bold flex items-center justify-center text-xs shrink-0 border border-emerald-500/30">
                    {user?.fullName?.slice(0, 2).toUpperCase() || "OG"}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium text-white truncate">
                      {user?.fullName}
                    </p>
                    <p className="text-[10px] text-zinc-500 truncate">
                      {user?.customerCode || "CUS"}
                    </p>
                  </div>
                </Link>
                <button
                  onClick={logout}
                  className="p-2 text-zinc-400 hover:text-rose-400 cursor-pointer"
                  title="Log Out"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="pt-3 border-t border-[#1f232b] flex flex-col gap-2">
                <Link
                  href="/login"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="w-full py-2 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold text-xs rounded-lg text-center transition-all"
                >
                  Sign In
                </Link>
                <Link
                  href="/register"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="w-full py-2 bg-[#151820] border border-[#2a2f3a] text-zinc-300 font-medium text-xs rounded-lg text-center transition-all"
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Main Content Container */}
      <div
        className={`flex-1 flex flex-col min-w-0 ${
          isMessagesPage ? "h-screen max-h-screen overflow-hidden" : ""
        }`}
      >
        <header className="h-16 shrink-0 border-b border-[#1f232b] bg-[#0e1015]/90 backdrop-blur-md flex items-center justify-between px-3 sm:px-6 sticky top-0 z-30">
          <div className="flex items-center gap-2.5 sm:gap-4 min-w-0">
            {/* Hamburger Button for Mobile & Tablet */}
            <button
              onClick={() => setIsMobileMenuOpen(true)}
              className="lg:hidden p-2 text-zinc-400 hover:text-white bg-[#151820] border border-[#1f232b] rounded-lg flex items-center justify-center shrink-0 cursor-pointer"
              title="Navigation Menu"
            >
              <Menu className="w-4 h-4 sm:w-5 sm:h-5 text-zinc-300" />
            </button>

            <div className="min-w-0">
              {isSignedIn ? (
                <>
                  <h2 className="text-xs sm:text-sm font-semibold text-white flex items-center gap-1 truncate">
                    <span>
                      Hi {user?.fullName?.split(" ").slice(-1)[0] || "Member"}
                    </span>
                  </h2>
                  <p className="text-[11px] text-zinc-400 mt-0.5 hidden sm:block truncate">
                    Today is Leg & Glutes day. Ready to crush it?
                  </p>
                </>
              ) : (
                <>
                  <h2 className="text-xs sm:text-sm font-semibold text-white flex items-center gap-1 truncate">
                    <span>OmniGym Fitness Center</span>
                  </h2>
                  <p className="text-[11px] text-zinc-400 mt-0.5 hidden sm:block truncate">
                    Modern workout facilities & 1-on-1 personal coaching
                  </p>
                </>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Notification Bell - Chuyển hướng trực tiếp sang tab /notifications */}
            {isSignedIn && (
              <Link
                href="/notifications"
                className="relative p-2 rounded-xl text-zinc-400 hover:text-white bg-zinc-900 border border-zinc-800 hover:border-zinc-700 transition-colors flex items-center justify-center cursor-pointer"
                title="Hòm thư thông báo"
              >
                <Bell className="w-4 h-4 text-zinc-300" />
                {unreadNotificationCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-500 text-white font-mono text-[10px] font-bold flex items-center justify-center shadow-md animate-pulse">
                    {unreadNotificationCount > 99
                      ? "99+"
                      : unreadNotificationCount}
                  </span>
                )}
              </Link>
            )}

            {/* Dynamic QR Check-in button */}
            {isSignedIn && (
              <button
                onClick={() => setIsQrModalOpen(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold text-xs rounded-lg active:scale-[0.98] transition-all cursor-pointer"
                title="Open QR check-in"
              >
                <QrCode className="w-3.5 h-3.5 text-zinc-950 shrink-0" />
                <span className="text-[11px] sm:text-xs">QR Code</span>
              </button>
            )}

            {/* Quick Action Button - Tablet & Desktop */}
            {isSignedIn ? (
              <Link
                href="/workout"
                className="hidden md:flex items-center gap-1.5 px-3.5 py-1.5 bg-[#171b22] hover:bg-[#1f242e] text-zinc-200 border border-[#2e3440] font-medium text-xs rounded-lg transition-colors shrink-0"
              >
                <span>Book Session</span>
              </Link>
            ) : (
              <Link
                href="/packages"
                className="hidden md:flex items-center gap-1.5 px-3.5 py-1.5 bg-[#171b22] hover:bg-[#1f242e] text-zinc-200 border border-[#2e3440] font-medium text-xs rounded-lg transition-colors shrink-0"
              >
                <ShoppingBag className="w-3.5 h-3.5 text-emerald-400" />
                <span className="hidden lg:inline">Explore Packages</span>
                <span className="lg:hidden">Packages</span>
              </Link>
            )}

            {/* User Profile Avatar */}
            <div className="flex items-center pl-1 sm:pl-2 border-l border-[#1f232b]">
              {!isSignedIn ? (
                <div className="flex items-center gap-1.5 sm:gap-2">
                  <Link
                    href="/login"
                    className="px-2.5 py-1.5 bg-[#171b22] hover:bg-[#202530] border border-[#2a2f3a] text-zinc-200 font-medium text-xs rounded-lg transition-colors"
                  >
                    Sign In
                  </Link>
                  <Link
                    href="/register"
                    className="hidden sm:inline-block px-3 py-1.5 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold text-xs rounded-lg transition-colors"
                  >
                    Sign Up
                  </Link>
                </div>
              ) : (
                <Link href="/profile" className="flex items-center gap-2 group">
                  <div className="w-8 h-8 rounded-full bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-xs font-bold text-emerald-400 shrink-0">
                    {user?.fullName?.slice(0, 2).toUpperCase() || "OG"}
                  </div>
                  <div className="hidden lg:block text-left">
                    <p className="text-xs font-medium text-zinc-200 group-hover:text-emerald-400 transition-colors truncate max-w-[100px]">
                      {user?.fullName || "Guest"}
                    </p>
                    <p className="text-[10px] text-zinc-500 font-medium truncate">
                      {roleLabel}
                    </p>
                  </div>
                </Link>
              )}
            </div>
          </div>
        </header>

        {/* Main Content Area */}
        <main
          className={`flex-1 w-full ${
            isMessagesPage
              ? "p-2 sm:p-3 lg:p-4 overflow-hidden flex flex-col justify-start"
              : "p-3.5 pb-32 sm:p-5 sm:pb-32 md:pb-32 lg:p-8 lg:pb-10 overflow-y-auto"
          }`}
        >
          <div className="max-w-7xl mx-auto w-full">{children}</div>
        </main>
      </div>

      {/* Sticky Bottom Tab Bar */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 h-16 bg-[#0e1015]/95 backdrop-blur-md border-t border-[#1f232b] z-30 flex justify-around items-center px-1 pb-safe shadow-lg">
        {bottomNavItems.map((item, idx) => {
          const isActive = pathname === item.href;
          if (item.isSpecial) {
            return (
              <button
                key={idx}
                onClick={item.onClick}
                className="flex flex-col items-center justify-center flex-1 h-full py-1 text-center relative -top-3 cursor-pointer"
                title="Open QR check-in"
              >
                <div className="w-12 h-12 rounded-full bg-emerald-500 text-zinc-950 flex items-center justify-center shadow-md active:scale-95 transition-transform border-4 border-[#0b0d11]">
                  {item.icon}
                </div>
                <span className="text-[10px] mt-0.5 tracking-tight font-semibold text-emerald-400">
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
              <span
                className={`text-[10px] mt-1 tracking-tight ${isActive ? "font-bold text-emerald-400" : "font-medium"}`}
              >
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
        onOpenHistory={() => router.push("/profile?tab=check-in-history")}
      />
    </div>
  );
}
