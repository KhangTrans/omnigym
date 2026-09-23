"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "../AuthProvider";
import {
  GraduationCap,
  Calendar,
  Users,
  FileText,
  MessageSquare,
  User,
  Menu,
  Search,
  Dumbbell,
  Settings,
  LogOut,
  Loader2,
} from "lucide-react";

export default function TrainerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isSignedIn, loading, logout } = useAuth();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Phân quyền bảo vệ trang Trainer: Chỉ cho phép HLV (hoặc Admin kiểm tra)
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

  const menuGroups = [
    {
      title: "Huấn luyện viên (PT)",
      items: [
        {
          name: "Trang chủ PT",
          href: "/trainer/dashboard",
          icon: <GraduationCap className="w-4 h-4" />,
        },
        {
          name: "Lịch dạy",
          href: "/trainer/schedule",
          icon: <Calendar className="w-4 h-4" />,
        },
        {
          name: "Quản lý Học viên",
          href: "/trainer/clients",
          icon: <Users className="w-4 h-4" />,
        },
        {
          name: "Thiết kế Giáo án",
          href: "/trainer/workout-builder",
          icon: <FileText className="w-4 h-4" />,
        },
        {
          name: "Tin nhắn HLV",
          href: "/trainer/messages",
          icon: <MessageSquare className="w-4 h-4" />,
        },
        {
          name: "Cá nhân HLV",
          href: "/trainer/profile",
          icon: <User className="w-4 h-4" />,
        },
      ],
    },
  ];

  const trainerBottomNavItems = [
    {
      name: "Lịch dạy",
      href: "/trainer/schedule",
      icon: <Calendar className="w-4.5 h-4.5" />,
    },
    {
      name: "Học viên",
      href: "/trainer/clients",
      icon: <Users className="w-4.5 h-4.5" />,
    },
    {
      name: "Giáo án",
      href: "/trainer/workout-builder",
      icon: <Dumbbell className="w-4.5 h-4.5" />,
    },
    {
      name: "Tin nhắn",
      href: "/trainer/messages",
      icon: <MessageSquare className="w-4.5 h-4.5" />,
    },
    {
      name: "Cá nhân",
      href: "/trainer/profile",
      icon: <Settings className="w-4.5 h-4.5" />,
    },
  ];

  if (loading || !isSignedIn) {
    return (
      <div className="min-h-screen bg-[#070b13] flex items-center justify-center text-zinc-400">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-xs font-semibold tracking-wider uppercase">Đang kiểm tra quyền truy cập Huấn luyện viên...</p>
        </div>
      </div>
    );
  }

  const displayName = user?.fullName || "Huấn luyện viên";
  const displayCode = user?.trainerCode || "HLV PT";
  const initials = displayName
    .split(" ")
    .filter(Boolean)
    .slice(-2)
    .map((w) => w[0])
    .join("")
    .toUpperCase() || "PT";

  return (
    <div className="flex min-h-screen bg-[#070b13] text-zinc-100 font-sans transition-colors duration-200">
      {/* Sidebar - Desktop */}
      <aside className="w-64 border-r border-[#17223b]/85 bg-[#060913] hidden lg:flex flex-col z-20 sticky top-0 h-screen">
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
                      className={`${isActive ? "text-emerald-500" : "text-zinc-550 dark:text-zinc-450 group-hover:text-zinc-300 dark:group-hover:text-zinc-150"}`}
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

        {/* Sidebar Footer Account Details */}
        <div className="p-4 border-t border-[#17223b]/85 bg-[#050811] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 overflow-hidden">
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-cyan-450 to-emerald-450 flex items-center justify-center text-xs font-extrabold text-white shrink-0">
              {initials}
            </div>
            <div className="text-left overflow-hidden">
              <p className="text-xs font-bold text-white truncate">{displayName}</p>
              <p className="text-[9px] text-emerald-400 font-bold uppercase tracking-wider">{displayCode}</p>
            </div>
          </div>
          <button
            onClick={logout}
            title="Đăng xuất"
            className="p-1.5 text-zinc-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-all shrink-0 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </aside>

      {/* Sidebar - Mobile Toggle drawer */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-black/40 backdrop-blur-sm z-30 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      <aside
        className={`fixed top-0 bottom-0 left-0 w-64 border-r border-[#17223b]/85 bg-[#060913] z-40 transform transition-transform duration-300 ease-in-out lg:hidden flex flex-col ${
          isSidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="h-16 flex items-center px-6 justify-between border-b border-zinc-850">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg overflow-hidden flex items-center justify-center text-zinc-950 shadow-md bg-black">
              <img src="/logo.png" alt="OmniGym Logo" className="w-full h-full object-cover" />
            </div>
            <span className="font-extrabold text-base text-white tracking-wider">
              OMNIGYM
            </span>
          </div>
          <button
            onClick={() => setIsSidebarOpen(false)}
            className="text-zinc-500 hover:text-zinc-700 text-xl p-1"
          >
            ✕
          </button>
        </div>
        <nav className="flex-1 p-4 space-y-6 overflow-y-auto">
          {menuGroups.map((group, idx) => (
            <div key={idx} className="space-y-1.5">
              <span className="px-3 text-[10px] font-bold text-zinc-500 uppercase tracking-widest block">
                {group.title}
              </span>
              {group.items.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setIsSidebarOpen(false)}
                    className={`flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-lg transition-all ${
                      isActive
                        ? "bg-emerald-500/10 text-emerald-400 font-semibold"
                        : "text-zinc-400 hover:bg-zinc-850 hover:text-white"
                    }`}
                  >
                    <span>{item.icon}</span>
                    {item.name}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>
      </aside>

      {/* Main Content Container */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-20 border-b border-[#17223b]/85 bg-[#060913]/95 backdrop-blur-md hidden lg:flex items-center justify-between px-6 sticky top-0 z-10">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setIsSidebarOpen(true)}
              className="p-2 -ml-2 rounded-lg text-zinc-500 hover:bg-zinc-850 lg:hidden flex items-center justify-center"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div>
              <h2 className="text-sm font-semibold text-white">Workspace</h2>
              <p className="text-xs text-zinc-500">
                Hệ thống quản lý phòng tập thông minh
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {/* Search Box */}
            <div className="hidden md:flex items-center gap-2 px-3 py-1.5 border border-[#17223b]/85 rounded-lg bg-zinc-900/50 text-xs text-zinc-400 w-48">
              <Search className="w-3.5 h-3.5" />
              <span>Tìm kiếm nhanh...</span>
            </div>

            {/* User Profile */}
            <div className="flex items-center gap-3 pl-3 border-l border-[#17223b]/85">
              <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-cyan-450 to-emerald-450 flex items-center justify-center font-bold text-sm text-white shadow-sm">
                {initials}
              </div>
              <div className="hidden md:block text-left">
                <p className="text-xs font-semibold text-zinc-200">
                  {displayName}
                </p>
                <p className="text-[10px] text-emerald-400 uppercase font-bold tracking-wider">
                  {displayCode}
                </p>
              </div>
            </div>
          </div>
        </header>

        {/* Mobile Header (since header is hidden on mobile in lg:flex) */}
        <header className="h-20 border-b border-[#17223b]/85 bg-[#060913]/95 backdrop-blur-md flex lg:hidden items-center justify-between px-6 sticky top-0 z-10">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setIsSidebarOpen(true)}
              className="p-2 -ml-2 rounded-lg text-zinc-500 hover:bg-zinc-850 flex items-center justify-center"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div>
              <h2 className="text-sm font-semibold text-white">Workspace</h2>
              <p className="text-xs text-zinc-500">{displayCode} - {displayName}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-cyan-450 to-emerald-450 flex items-center justify-center font-bold text-sm text-white shadow-sm">
              {initials}
            </div>
            <button
              onClick={logout}
              title="Đăng xuất"
              className="p-2 text-zinc-400 hover:text-red-400 rounded-lg"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </header>

        <main className="flex-1 p-6 lg:p-8 overflow-y-auto pb-24 lg:pb-8">
          {children}
        </main>
      </div>

      {/* Sticky Bottom Tab Bar - Mobile only */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 h-16 bg-[#070b13] border-t border-zinc-800/40 z-30 flex justify-around items-center px-2 pb-safe shadow-lg">
        {trainerBottomNavItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center justify-center flex-1 h-full py-1 text-center transition-all ${
                isActive
                  ? "text-orange-500 font-bold"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              <span
                className={`${isActive ? "text-orange-500 scale-110" : "text-zinc-555"} transition-transform`}
              >
                {item.icon}
              </span>
              <span className="text-[10px] mt-1 font-medium tracking-tight">
                {item.name}
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
