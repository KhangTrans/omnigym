"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "../AuthProvider";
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
  User,
  UserRound,
  Users,
  X,
} from "lucide-react";

const TRAINER_NAV_GROUPS = [
  {
    title: "Tổng quan",
    items: [
      { label: "Tổng quan", to: "/trainer/dashboard", icon: LayoutDashboard },
      { label: "Lịch hướng dẫn", to: "/trainer/calendar", icon: CalendarDays },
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
      { label: "Yêu cầu đổi lịch", to: "/trainer/reschedule/requests", icon: History },
      { label: "Ngày nghỉ", to: "/trainer/days-off", icon: CalendarDays },
    ],
  },
  {
    title: "Hồ sơ",
    items: [
      { label: "Hồ sơ của tôi", to: "/trainer/profile", icon: UserRound },
      { label: "Chứng chỉ", to: "/trainer/certificates", icon: BadgeCheck },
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
  const [mobileOpen, setMobileOpen] = useState(false);

  // Phân quyền bảo vệ trang Trainer: Chỉ cho phép HLV hoặc Quản lý/Admin
  useEffect(() => {
    if (!loading) {
      if (!isSignedIn) {
        router.push("/login");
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
        }
      }
    }
  }, [loading, isSignedIn, user, router]);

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

  const displayName = user?.fullName || "Trần Minh Khang";
  const displayRole = "Huấn luyện viên";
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
          <Link href="/trainer/dashboard" className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg overflow-hidden flex items-center justify-center bg-black shadow-md shadow-emerald-500/20">
              <img src="/logo.png" alt="OmniGym Logo" className="w-full h-full object-cover" />
            </div>
            <span className="font-black text-base text-white tracking-wider">OMNIGYM</span>
          </Link>
        </div>

        {/* Sidebar Nav */}
        <div className="flex-1 overflow-y-auto px-4 py-6 space-y-6">
          <nav className="flex flex-col gap-6">
            {TRAINER_NAV_GROUPS.map((group) => (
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
                          <Icon size={16} className={active ? "text-emerald-400" : "text-zinc-500"} />
                          {item.label}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        {/* Sidebar User Footer */}
        <div className="border-t border-[#17223b]/85 p-4 bg-[#050811] flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-cyan-500 to-emerald-500 flex items-center justify-center text-xs font-bold text-zinc-950 shrink-0">
              {initials}
            </div>
            <div className="text-left overflow-hidden">
              <p className="text-xs font-bold text-white truncate">{displayName}</p>
              <p className="text-[10px] text-emerald-400 font-semibold">{displayRole}</p>
            </div>
          </div>
          <button
            onClick={logout}
            title="Đăng xuất"
            className="p-1.5 text-zinc-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-all shrink-0 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
          </button>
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

          {/* Quick Search */}
          <div className="relative ml-auto hidden w-full max-w-xs md:block">
            <Search
              size={14}
              className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-zinc-500"
            />
            <input
              type="text"
              placeholder="Tìm kiếm học viên, giáo án..."
              className="w-full h-8 pl-8 pr-3 text-xs bg-zinc-900/60 border border-zinc-800 rounded-lg text-zinc-200 placeholder:text-zinc-500 focus:outline-none focus:border-emerald-500/60 transition-colors"
            />
          </div>

          {/* Notification Icon */}
          <Link
            href="/trainer/notifications"
            className="relative p-2 text-zinc-400 hover:text-white rounded-lg hover:bg-zinc-800/60 transition-colors ml-auto md:ml-0"
            aria-label="Thông báo"
          >
            <Bell size={17} />
            <span className="absolute top-1.5 right-1.5 size-2 rounded-full bg-emerald-500" />
          </Link>

          {/* User profile dropdown info */}
          <div className="flex items-center gap-2 pl-2 border-l border-zinc-800">
            <Link
              href="/trainer/profile"
              className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2 py-1.5 transition-colors hover:bg-zinc-800/60"
            >
              <div className="grid size-7 place-items-center rounded-full bg-emerald-500/15 text-emerald-400 text-xs font-bold">
                {initials}
              </div>
              <div className="hidden text-left text-xs leading-tight sm:block">
                <span className="block font-bold text-white">{displayName}</span>
                <span className="block text-[10px] text-zinc-400">{displayRole}</span>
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
        <main className="flex-1 p-4 pb-24 md:p-6 lg:p-8 lg:pb-8 overflow-y-auto">{children}</main>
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
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg overflow-hidden flex items-center justify-center bg-black">
              <img src="/logo.png" alt="OmniGym Logo" className="w-full h-full object-cover" />
            </div>
            <span className="font-black text-base text-white tracking-wider">OMNIGYM</span>
          </div>
          <button
            onClick={() => setMobileOpen(false)}
            className="p-1 text-zinc-400 hover:text-white text-lg"
          >
            <X size={18} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-4 py-5 space-y-5">
          {TRAINER_NAV_GROUPS.map((group) => (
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
                        <Icon size={16} className={active ? "text-emerald-400" : "text-zinc-500"} />
                        {item.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
        <div className="border-t border-[#17223b]/85 p-4 bg-[#050811] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-cyan-500 to-emerald-500 flex items-center justify-center text-xs font-bold text-zinc-950">
              {initials}
            </div>
            <div className="text-left">
              <p className="text-xs font-bold text-white">{displayName}</p>
              <p className="text-[10px] text-emerald-400 font-semibold">{displayRole}</p>
            </div>
          </div>
          <button
            onClick={logout}
            className="p-1.5 text-zinc-400 hover:text-rose-400 rounded-lg"
          >
            <LogOut size={16} />
          </button>
        </div>
      </aside>

      {/* Điều hướng dưới cho thiết bị di động */}
      <nav className="fixed inset-x-0 bottom-0 z-30 flex border-t border-[#17223b]/85 bg-[#060913]/95 backdrop-blur-md lg:hidden">
        {TRAINER_MOBILE_BOTTOM_NAV.map((item) => {
          const active = isItemActive(item.to);
          const Icon = item.icon;
          return (
            <Link
              key={item.to}
              href={item.to}
              className={`flex flex-1 flex-col items-center gap-1 py-2 text-[10px] font-semibold transition-colors ${
                active ? "text-emerald-400 font-bold" : "text-zinc-400 hover:text-white"
              }`}
            >
              <Icon size={17} className={active ? "text-emerald-400 scale-110" : "text-zinc-500"} />
              <span className="max-w-full truncate px-1">{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
