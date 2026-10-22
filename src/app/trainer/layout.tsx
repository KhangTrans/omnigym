"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "../AuthProvider";
import { useUnreadChatCount } from "@/hooks/useUnreadChatCount";
import {
  Activity,
  BadgeCheck,
  Bell,
  CalendarDays,
  ClipboardList,
  Dumbbell,
  History,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Search,
  Star,
  Users,
  X,
  Clock,
  User as UserIcon,
} from "lucide-react";

const TRAINER_NAV_GROUPS = [
  {
    title: "Tổng quan",
    items: [
      { label: "Tổng quan", to: "/trainer/dashboard", icon: LayoutDashboard },
      { label: "Lịch huấn luyện", to: "/trainer/calendar", icon: CalendarDays },
      { label: "Thông báo", to: "/trainer/notifications", icon: Bell },
      { label: "Trò chuyện", to: "/trainer/chat", icon: MessageSquare },
    ],
  },
  {
    title: "Học viên & giáo án",
    items: [
      { label: "Học viên", to: "/trainer/customers", icon: Users },
      { label: "Tiến độ học viên", to: "/trainer/progress", icon: Activity },
      { label: "Giáo án", to: "/trainer/lesson-plans", icon: ClipboardList },
      { label: "Bài tập", to: "/trainer/exercises", icon: Dumbbell },
      {
        label: "Yêu cầu đổi lịch",
        to: "/trainer/reschedule/requests",
        icon: History,
      },
      { label: "Ngày nghỉ", to: "/trainer/days-off", icon: CalendarDays },
    ],
  },
  {
    title: "Hồ sơ",
    items: [
      { label: "Hồ sơ của tôi", to: "/trainer/profile", icon: BadgeCheck },
      { label: "Đánh giá về tôi", to: "/trainer/reviews", icon: Star },
    ],
  },
];

const TRAINER_MOBILE_BOTTOM_NAV = [
  { label: "Tổng quan", to: "/trainer/dashboard", icon: LayoutDashboard },
  { label: "Lịch dạy", to: "/trainer/calendar", icon: CalendarDays },
  { label: "Học viên", to: "/trainer/customers", icon: Users },
  { label: "Giáo án", to: "/trainer/lesson-plans", icon: ClipboardList },
  { label: "Trò chuyện", to: "/trainer/chat", icon: MessageSquare },
];

export default function TrainerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isSignedIn, loading, logout } = useAuth();
  const unreadChatCount = useUnreadChatCount();
  const [mobileOpen, setMobileOpen] = useState(false);

  // Phân quyền bảo vệ trang Trainer: Chỉ cho phép HLV hoặc Quản lý/Admin
  useEffect(() => {
    if (!loading) {
      if (!isSignedIn) {
        if (typeof window !== "undefined" && !window.location.pathname.startsWith("/login")) {
          router.push("/login");
        }
      } else {
        const role = (user?.role || "").toUpperCase();
        const roles = (user?.roles || []).map((r) => r.toUpperCase());
        const isTrainer = role === "TRAINER" || roles.includes("TRAINER");
        const isAdmin =
          role === "ADMIN" ||
          role === "SYSTEM_ADMIN" ||
          role === "MANAGER" ||
          roles.includes("ADMIN") ||
          roles.includes("SYSTEM_ADMIN") ||
          roles.includes("MANAGER");

        if (!isTrainer && !isAdmin) {
          router.push("/");
          return;
        }

        // Nếu HLV đang chờ duyệt (PENDING) hoặc REJECTED:
        // Chỉ được xem hồ sơ của mình (/trainer/profile), KHÔNG được vào Dashboard hay các tính năng quản lý
        const approvalStatus = (user?.approvalStatus || "").toUpperCase();
        const isApproved = approvalStatus === "APPROVED";
        const isPendingTrainer = isTrainer && !isAdmin && !isApproved;

        if (isPendingTrainer) {
          const allowedPaths = ["/trainer/profile", "/trainer/profile/edit"];
          if (!allowedPaths.includes(pathname)) {
            router.replace("/trainer/profile");
            return;
          }
        }
      }
    }
  }, [loading, isSignedIn, user, router, pathname]);

  if (loading || !isSignedIn) {
    return (
      <div className="min-h-screen bg-[#070b13] flex items-center justify-center text-zinc-400">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-xs font-semibold tracking-wider uppercase text-zinc-400">
            Đang kiểm tra quyền truy cập Huấn luyện viên...
          </p>
        </div>
      </div>
    );
  }

  const role = (user?.role || "").toUpperCase();
  const roles = (user?.roles || []).map((r) => r.toUpperCase());
  const isTrainer = role === "TRAINER" || roles.includes("TRAINER");
  const isAdmin =
    role === "ADMIN" ||
    role === "SYSTEM_ADMIN" ||
    role === "MANAGER" ||
    roles.includes("ADMIN") ||
    roles.includes("SYSTEM_ADMIN") ||
    roles.includes("MANAGER");
  const approvalStatus = (user?.approvalStatus || "").toUpperCase();
  const isPendingTrainer = isTrainer && !isAdmin && approvalStatus !== "APPROVED";

  const navGroups = isPendingTrainer
    ? [
        {
          title: "Hồ sơ của tôi",
          items: [
            { label: "Hồ sơ huấn luyện viên", to: "/trainer/profile", icon: UserIcon },
          ],
        },
      ]
    : TRAINER_NAV_GROUPS;

  const mobileBottomNav = isPendingTrainer
    ? [{ label: "Hồ sơ", to: "/trainer/profile", icon: UserIcon }]
    : TRAINER_MOBILE_BOTTOM_NAV;

  const displayName = user?.fullName || "Huấn luyện viên";
  const displayRole = isPendingTrainer ? "Hồ Sơ Chờ Duyệt" : "Hồ Sơ Của Tôi";
  const initials =
    displayName
      .split(" ")
      .filter(Boolean)
      .slice(-2)
      .map((w) => w[0])
      .join("")
      .toUpperCase() || "PT";

  const isItemActive = (to: string) => {
    if (to === "/trainer/dashboard") {
      return pathname === "/trainer" || pathname === "/trainer/dashboard";
    }
    return pathname === to || pathname.startsWith(`${to}/`);
  };

  return (
    <div className="min-h-screen bg-[#070b13] text-zinc-100 font-sans antialiased">
      {/* Sidebar cố định trên màn hình lớn */}
      <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col border-r border-[#17223b]/85 bg-[#060913] lg:flex z-30">
        {/* Brand logo */}
        <div className="flex h-16 items-center border-b border-[#17223b]/85 px-6 gap-3">
          <Link href={isPendingTrainer ? "/trainer/profile" : "/trainer/dashboard"} className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg overflow-hidden flex items-center justify-center bg-black shadow-md shadow-emerald-500/20">
              <img
                src="/logo.png"
                alt="OmniGym Logo"
                className="w-full h-full object-cover"
              />
            </div>
            <span className="font-black text-base text-white tracking-wider">
              OMNIGYM
            </span>
          </Link>
        </div>

        {/* Sidebar Nav */}
        <div className="flex-1 overflow-y-auto px-4 py-6 space-y-6">
          {isPendingTrainer && (
            <div className="p-3 bg-amber-500/10 border border-amber-500/25 rounded-xl text-xs text-amber-300">
              <div className="font-bold flex items-center gap-1.5 text-amber-400 mb-1">
                <Clock size={14} className="shrink-0" />
                <span>Hồ sơ đang chờ duyệt</span>
              </div>
              <p className="text-[11px] text-zinc-400 leading-relaxed">
                Quản trị viên đang thẩm định hồ sơ của bạn. Các tính năng quản lý học viên và Dashboard sẽ tự động mở sau khi được duyệt.
              </p>
            </div>
          )}

          <nav className="flex flex-col gap-6">
            {navGroups.map((group) => (
              <div key={group.title}>
                <p className="px-3 pb-2 text-[11px] font-bold tracking-wider text-zinc-500 uppercase">
                  {group.title}
                </p>
                <ul className="space-y-1">
                  {group.items.map((item) => {
                    const active = isItemActive(item.to);
                    const Icon = item.icon;
                    return (
                      <li key={item.to}>
                        <Link
                          href={item.to}
                          className={`relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-semibold transition-all ${
                            active
                              ? "bg-emerald-500/12 font-bold text-emerald-400"
                              : "text-zinc-400 hover:bg-zinc-800/40 hover:text-white"
                          }`}
                        >
                          {active && (
                            <span className="absolute top-1/2 left-0 h-5 w-1 -translate-y-1/2 rounded-r bg-emerald-500" />
                          )}
                          <Icon
                            size={16}
                            className={
                              active ? "text-emerald-400" : "text-zinc-500"
                            }
                          />
                          <span className="flex-1 truncate">{item.label}</span>
                          {item.to === "/trainer/chat" && unreadChatCount > 0 && (
                            <span
                              title={`${unreadChatCount} tin nhắn chưa đọc`}
                              className="min-w-[20px] h-5 px-1.5 bg-red-500 text-white font-bold text-[10px] rounded-full flex items-center justify-center shrink-0 shadow-md shadow-red-500/40 ml-auto animate-pulse"
                            >
                              {unreadChatCount > 5 ? "5+" : unreadChatCount}
                            </span>
                          )}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </nav>
        </div>
      </aside>

      {/* Main Layout Area */}
      <div className="lg:pl-64 flex flex-col min-h-screen">
        {/* Top Navbar */}
        <header className="sticky top-0 z-20 flex h-16 items-center gap-4 border-b border-[#17223b]/85 bg-[#060913]/90 px-4 backdrop-blur-md md:px-6">
          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileOpen(true)}
            className="p-2 -ml-2 rounded-xl text-zinc-400 hover:bg-zinc-800 lg:hidden flex items-center justify-center cursor-pointer"
            aria-label="Mở menu"
          >
            <Menu size={18} />
          </button>

          <span className="hidden text-xs font-bold text-zinc-400 uppercase tracking-wider md:inline">
            Khu vực huấn luyện
          </span>

          {/* Spacer đẩy các action sang phải */}
          <div className="ml-auto" />

          {/* Notification Icon */}
          <Link
            href="/trainer/notifications"
            className="relative p-2 text-zinc-400 hover:text-white rounded-lg hover:bg-zinc-800/60 transition-colors"
            aria-label="Thông báo"
          >
            <Bell size={17} />
            <span className="absolute top-1.5 right-1.5 size-2 rounded-full bg-emerald-500" />
          </Link>

          {/* User profile dropdown info - Giữ ở góc phải trên */}
          <div className="flex items-center gap-2 pl-2 border-l border-zinc-800">
            <Link
              href="/trainer/profile"
              className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2 py-1.5 transition-colors hover:bg-zinc-800/60"
            >
              <div className="grid size-7 place-items-center rounded-full bg-emerald-500/15 text-emerald-400 text-xs font-bold">
                {initials}
              </div>
              <div className="hidden text-left text-xs leading-tight sm:block">
                <span className="block font-bold text-white">
                  {displayName}
                </span>
                <span className="block text-[10px] text-zinc-400">
                  {displayRole}
                </span>
              </div>
            </Link>
            <button
              onClick={logout}
              title="Đăng xuất"
              className="p-1.5 text-zinc-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors cursor-pointer"
            >
              <LogOut size={15} />
            </button>
          </div>
        </header>

        {/* Content View */}
        <main className="flex-1 p-4 pb-24 md:p-6 lg:p-8 lg:pb-8 overflow-y-auto">
          {children}
        </main>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 w-72 bg-[#060913] border-r border-[#17223b]/85 z-50 flex flex-col transform transition-transform duration-300 ease-in-out lg:hidden ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-[#17223b]/85 px-6">
          <Link
            href={isPendingTrainer ? "/trainer/profile" : "/trainer/dashboard"}
            onClick={() => setMobileOpen(false)}
            className="flex items-center gap-3"
          >
            <div className="w-8 h-8 rounded-lg overflow-hidden flex items-center justify-center bg-black">
              <img
                src="/logo.png"
                alt="OmniGym Logo"
                className="w-full h-full object-cover"
              />
            </div>
            <span className="font-black text-base text-white tracking-wider">
              OMNIGYM
            </span>
          </Link>
          <button
            onClick={() => setMobileOpen(false)}
            className="p-1 text-zinc-400 hover:text-white text-lg"
          >
            <X size={18} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-4 py-5 space-y-5">
          {isPendingTrainer && (
            <div className="p-3 bg-amber-500/10 border border-amber-500/25 rounded-xl text-xs text-amber-300">
              <div className="font-bold flex items-center gap-1.5 text-amber-400 mb-1">
                <Clock size={14} className="shrink-0" />
                <span>Hồ sơ đang chờ duyệt</span>
              </div>
              <p className="text-[11px] text-zinc-400 leading-relaxed">
                Quản trị viên đang thẩm định hồ sơ của bạn. Các tính năng quản lý học viên và Dashboard sẽ tự động mở sau khi được duyệt.
              </p>
            </div>
          )}

          {navGroups.map((group) => (
            <div key={group.title}>
              <p className="px-3 pb-2 text-[10px] font-bold tracking-wider text-zinc-500 uppercase">
                {group.title}
              </p>
              <ul className="space-y-1">
                {group.items.map((item) => {
                  const active = isItemActive(item.to);
                  const Icon = item.icon;
                  return (
                    <li key={item.to}>
                      <Link
                        href={item.to}
                        onClick={() => setMobileOpen(false)}
                        className={`flex items-center gap-3 rounded-xl px-3 py-2 text-xs font-semibold transition-all ${
                          active
                            ? "bg-emerald-500/12 font-bold text-emerald-400"
                            : "text-zinc-400 hover:bg-zinc-800 hover:text-white"
                        }`}
                      >
                        <Icon
                          size={16}
                          className={
                            active ? "text-emerald-400" : "text-zinc-500"
                          }
                        />
                        <span className="flex-1 truncate">{item.label}</span>
                        {item.to === "/trainer/chat" && unreadChatCount > 0 && (
                          <span
                            title={`${unreadChatCount} tin nhắn chưa đọc`}
                            className="min-w-[18px] h-[18px] px-1 bg-red-500 text-white font-bold text-[9px] rounded-full flex items-center justify-center shadow-sm"
                          >
                            {unreadChatCount > 5 ? "5+" : unreadChatCount}
                          </span>
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </aside>

      {/* Mobile Sticky Bottom Bar */}
      <nav className="fixed right-0 bottom-0 left-0 z-30 flex h-14 items-center justify-around border-t border-[#17223b]/85 bg-[#060913]/95 backdrop-blur-md lg:hidden">
        {mobileBottomNav.map((item) => {
          const active = isItemActive(item.to);
          const Icon = item.icon;
          return (
            <Link
              key={item.to}
              href={item.to}
              className={`relative flex flex-col items-center justify-center gap-0.5 py-1 text-[10px] font-medium transition-colors ${
                active
                  ? "font-bold text-emerald-400"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              <div className="relative">
                <Icon
                  size={18}
                  className={active ? "text-emerald-400" : "text-zinc-500"}
                />
                {item.to === "/trainer/chat" && unreadChatCount > 0 && (
                  <span className="absolute -top-1.5 -right-2.5 min-w-[15px] h-[15px] px-1 bg-red-500 text-white font-black text-[8px] rounded-full flex items-center justify-center shadow-sm animate-pulse">
                    {unreadChatCount > 5 ? "5+" : unreadChatCount}
                  </span>
                )}
              </div>
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
