"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  Dumbbell,
  MapPin,
  Users,
  BookOpen,
  Bot,
  Zap,
  User,
  Search,
  Menu,
  Bell,
  GraduationCap,
  Calendar,
  FileText,
  ShieldAlert,
  CircleDollarSign,
  ShoppingBag,
  MessageSquare,
  Settings,
} from "lucide-react";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const isClient =
    pathname.startsWith("/client") ||
    (!pathname.startsWith("/trainer") && !pathname.startsWith("/admin"));
  const isTrainer = pathname.startsWith("/trainer");
  const isAdmin = pathname.startsWith("/admin");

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
          name: "Chi nhánh",
          href: "/chi-nhanh",
          icon: <MapPin className="w-4 h-4" />,
        },
        {
          name: "Huấn luyện viên",
          href: "/huan-luyen-vien",
          icon: <Users className="w-4 h-4" />,
        },
        {
          name: "Cửa hàng",
          href: "/cua-hang",
          icon: <ShoppingBag className="w-4 h-4" />,
        },
        {
          name: "Kiến thức",
          href: "/kien-thuc",
          icon: <BookOpen className="w-4 h-4" />,
        },
        {
          name: "Omni AI Assistant",
          href: "/tro-ly-ai",
          icon: <Bot className="w-4 h-4" />,
        },
      ],
    },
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
    {
      title: "Quản trị viên (Admin)",
      items: [
        {
          name: "Trang quản trị",
          href: "/admin/dashboard",
          icon: <ShieldAlert className="w-4 h-4" />,
        },
        {
          name: "Duyệt PT & User",
          href: "/admin/users",
          icon: <User className="w-4 h-4" />,
        },
        {
          name: "Doanh thu & Hoa hồng",
          href: "/admin/billing",
          icon: <CircleDollarSign className="w-4 h-4" />,
        },
      ],
    },
  ];

  // Filter menuGroups based on the current sub-route/user role
  const activeMenuGroups = menuGroups.filter((group) => {
    if (isClient) return group.title.includes("Client");
    if (isTrainer) return group.title.includes("PT");
    if (isAdmin) return group.title.includes("Admin");
    return true;
  });

  const bottomNavItems = [
    { name: "Trang chủ", href: "/", icon: <Home className="w-4.5 h-4.5" /> },
    {
      name: "Luyện tập",
      href: "/luyen-tap",
      icon: <Dumbbell className="w-4.5 h-4.5" />,
    },
    {
      name: "Chi nhánh",
      href: "/chi-nhanh",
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
      name: "Cửa hàng",
      href: "/cua-hang",
      icon: <ShoppingBag className="w-4.5 h-4.5" />,
    },
    {
      name: "Cá nhân",
      href: "/theo-doi-co-the",
      icon: <User className="w-4.5 h-4.5" />,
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
          {activeMenuGroups.map((group, idx) => (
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

        {/* Sidebar Footer User Card */}
        {isClient && (
          <div className="p-4 border-t border-[#17223b]/85 flex items-center gap-3 bg-[#0d1424]/40">
            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-emerald-500 to-cyan-500 flex items-center justify-center font-bold text-sm text-white shadow-sm ring-2 ring-emerald-500/20">
              MQ
            </div>
            <div className="text-left overflow-hidden">
              <p className="text-xs font-bold text-zinc-200 truncate">
                Lê Minh Quân
              </p>
              <p className="text-[9px] text-emerald-500 dark:text-emerald-400 font-extrabold tracking-wider uppercase truncate animate-pulse-slow">
                Hội viên Platinum
              </p>
            </div>
          </div>
        )}
      </aside>

      {/* Sidebar - Mobile Toggle drawer (Only for non-clients) */}
      {!isClient && isSidebarOpen && (
        <div
          className="fixed inset-0 bg-black/40 backdrop-blur-sm z-30 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {!isClient && (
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
            {activeMenuGroups.map((group, idx) => (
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
      )}

      {/* Main Content Container */}
      <div className="flex-1 flex flex-col min-w-0">
        <header
          className={`h-20 border-b border-[#17223b]/85 bg-[#060913]/95 backdrop-blur-md flex items-center justify-between px-6 sticky top-0 z-10 ${isTrainer ? "hidden lg:flex" : "flex"}`}
        >
          <div className="flex items-center gap-4">
            {!isClient && (
              <button
                onClick={() => setIsSidebarOpen(true)}
                className="p-2 -ml-2 rounded-lg text-zinc-500 hover:bg-zinc-850 lg:hidden flex items-center justify-center"
              >
                <Menu className="w-5 h-5" />
              </button>
            )}
            <div>
              {isClient ? (
                <div>
                  <h2 className="text-sm font-extrabold text-white flex items-center gap-1">
                    Chào buổi sáng, Quân!{" "}
                    <span className="text-amber-500">👋</span>
                  </h2>
                  <p className="text-[10px] text-zinc-450 font-bold uppercase tracking-wider mt-0.5">
                    Hôm nay là ngày tập Chân & Mông. Sẵn sàng chưa?
                  </p>
                </div>
              ) : (
                <div>
                  <h2 className="text-sm font-semibold text-white">
                    Workspace
                  </h2>
                  <p className="text-xs text-zinc-500">
                    Hệ thống quản lý phòng tập thông minh
                  </p>
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-4">
            {/* Search Box */}
            <div className="hidden md:flex items-center gap-2 px-3 py-1.5 border border-[#17223b]/85 rounded-lg bg-zinc-900/50 text-xs text-zinc-400 w-48">
              <Search className="w-3.5 h-3.5" />
              <span>Tìm kiếm nhanh...</span>
            </div>

            {/* Notification Bell on mobile/desktop for Client */}
            {isClient && (
              <button className="relative p-2 text-zinc-400 hover:text-zinc-200 bg-[#0e1422] border border-[#17223b]/85 rounded-xl flex items-center justify-center transition-colors">
                <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-red-500" />
                <Bell className="w-4 h-4" />
              </button>
            )}

            {/* Set schedule green button for client */}
            {isClient && (
              <Link
                href="/luyen-tap"
                className="hidden sm:flex items-center gap-1.5 px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs rounded-xl shadow-md shadow-emerald-500/20 transition-all"
              >
                <span>+</span> ĐẶT LỊCH TẬP
              </Link>
            )}

            {/* User Profile */}
            <div className="flex items-center gap-3 pl-3 border-l border-[#17223b]/85">
              <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-cyan-450 to-emerald-450 flex items-center justify-center font-bold text-sm text-white shadow-sm">
                MQ
              </div>
              <div className="hidden md:block text-left">
                <p className="text-xs font-semibold text-zinc-200">
                  Lê Minh Quân
                </p>
                <p className="text-[10px] text-emerald-400 uppercase font-bold tracking-wider">
                  Hội viên Platinum
                </p>
              </div>
            </div>
          </div>
        </header>

        <main
          className={`flex-1 p-6 lg:p-8 overflow-y-auto ${isClient || isTrainer ? "pb-24 lg:pb-8" : "pb-6 lg:p-8"}`}
        >
          {children}
        </main>
      </div>

      {/* Sticky Bottom Tab Bar - Mobile only for client */}
      {isClient && (
        <div className="lg:hidden fixed bottom-0 left-0 right-0 h-16 bg-[#070b13] border-t border-zinc-800/40 z-30 flex justify-around items-center px-2 pb-safe shadow-lg">
          {bottomNavItems.map((item) => {
            const isActive = pathname === item.href;
            if (item.isSpecial) {
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="flex flex-col items-center -translate-y-4"
                >
                  <div className="w-12 h-12 rounded-full bg-emerald-500 hover:bg-emerald-600 flex items-center justify-center shadow-[0_0_15px_rgba(16,185,129,0.5)] transition-all duration-300">
                    {item.icon}
                  </div>
                  <span className="text-[10px] font-bold text-emerald-400 mt-1">
                    {item.name}
                  </span>
                </Link>
              );
            }

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center justify-center flex-1 h-full py-1 text-center transition-all ${
                  isActive
                    ? "text-emerald-500 font-bold"
                    : "text-zinc-400 hover:text-white"
                }`}
              >
                <span
                  className={`${isActive ? "text-emerald-500 scale-110" : "text-zinc-500"} transition-transform`}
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
      )}

      {/* Sticky Bottom Tab Bar - Mobile only for trainer */}
      {isTrainer && (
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
                  className={`${isActive ? "text-orange-500 scale-110" : "text-zinc-550"} transition-transform`}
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
      )}
    </div>
  );
}
