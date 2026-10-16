"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "../AuthProvider";
import { api, ApiError } from "@/lib/api-client";
import {
  LayoutDashboard,
  Users2,
  User,
  CreditCard,
  CalendarRange,
  CircleDollarSign,
  BookOpen,
  Settings,
  Menu,
  Search,
  Bell,
  Plus,
  X,
  CheckCircle2,
  AlertTriangle,
  QrCode,
  LogOut,
  Loader2,
  Dumbbell,
  UserCheck,
  ShieldCheck,
  Flame,
  Award,
  ChevronLeft,
  ChevronRight,
  Receipt,
  TrendingUp,
  BarChart3,
} from "lucide-react";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isSignedIn, loading, logout } = useAuth();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Sidebar Collapse state (Desktop)
  const [isCollapsed, setIsCollapsed] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("omnigym_admin_sidebar_collapsed");
      if (saved === "true") {
        setIsCollapsed(true);
      }
    } catch {
      // ignore
    }
  }, []);

  const toggleSidebarCollapse = () => {
    setIsCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem("omnigym_admin_sidebar_collapsed", String(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  // Kiểm tra phân quyền truy cập Admin & Staff
  useEffect(() => {
    if (!loading) {
      if (!isSignedIn) {
        if (typeof window !== "undefined" && !window.location.pathname.startsWith("/login")) {
          router.push("/login");
        }
      } else {
        const role = (user?.role || "").toUpperCase();
        const roles = (user?.roles || []).map((r) => r.toUpperCase());
        const isAllowed =
          role === "ADMIN" ||
          role === "SYSTEM_ADMIN" ||
          role === "MANAGER" ||
          role === "STAFF" ||
          roles.includes("ADMIN") ||
          roles.includes("SYSTEM_ADMIN") ||
          roles.includes("MANAGER") ||
          roles.includes("STAFF");

        if (!isAllowed) {
          if (role === "TRAINER" || roles.includes("TRAINER")) {
            router.push("/trainer/dashboard");
          } else {
            router.push("/");
          }
        }
      }
    }
  }, [loading, isSignedIn, user, router]);

  // Quick Check-in Modal state
  const [isCheckinOpen, setIsCheckinOpen] = useState(false);
  const [checkinInput, setCheckinInput] = useState("");
  const [checkinResult, setCheckinResult] = useState<{
    status: "success" | "error";
    message: string;
    memberName?: string;
    membershipTier?: string;
  } | null>(null);

  interface MenuItem {
    name: string;
    href: string;
    icon: React.ReactNode;
    roles?: string[];
  }

  interface MenuGroup {
    title: string;
    items: MenuItem[];
  }

  const menuGroups: MenuGroup[] = [
    {
      title: "Tổng quan & Hội viên",
      items: [
        {
          name: "Trang Quản Trị",
          href: "/admin/dashboard",
          icon: <LayoutDashboard className="w-4 h-4" />,
        },
        {
          name: "Quét Mã Check-in",
          href: "/admin/check-in",
          icon: <QrCode className="w-4 h-4 text-emerald-400" />,
        },
        {
          name: "Mật Độ Check-in",
          href: "/admin/check-in/statistics",
          icon: <TrendingUp className="w-4 h-4 text-rose-400" />,
          roles: ["STAFF", "MANAGER", "ADMIN", "SYSTEM_ADMIN"],
        },
        {
          name: "Quản Lý Khách Hàng",
          href: "/admin/customers",
          icon: <Users2 className="w-4 h-4" />,
        },
        {
          name: "Gói Tập & Dịch Vụ",
          href: "/admin/packages",
          icon: <CreditCard className="w-4 h-4" />,
        },
      ],
    },
    {
      title: "Huấn luyện viên (PT)",
      items: [
        {
          name: "Quản Lý Huấn Luyện Viên",
          href: "/admin/trainers",
          icon: <Award className="w-4 h-4" />,
          roles: ["MANAGER", "ADMIN", "SYSTEM_ADMIN"],
        },
        {
          name: "Lịch Dạy Huấn Luyện Viên",
          href: "/admin/schedule",
          icon: <CalendarRange className="w-4 h-4" />,
          roles: ["MANAGER", "ADMIN", "SYSTEM_ADMIN"],
        },
        {
          name: "Kho Bài Tập Hệ Thống",
          href: "/admin/exercises",
          icon: <Flame className="w-4 h-4" />,
          roles: ["MANAGER", "ADMIN", "SYSTEM_ADMIN"],
        },
      ],
    },
    {
      title: "Tài chính & Vận hành",
      items: [
        {
          name: "Tổng Doanh Thu Phòng Tập",
          href: "/admin/payments/revenue",
          icon: <BarChart3 className="w-4 h-4 text-emerald-400" />,
          roles: ["MANAGER", "ADMIN", "SYSTEM_ADMIN"],
        },
        {
          name: "Danh Sách Thanh Toán",
          href: "/admin/payments",
          icon: <Receipt className="w-4 h-4" />,
          roles: ["STAFF", "MANAGER", "ADMIN", "SYSTEM_ADMIN"],
        },
        {
          name: "Thống Kê Cơ Cấu & Dòng Tiền",
          href: "/admin/payments/statistics",
          icon: <TrendingUp className="w-4 h-4 text-emerald-400" />,
          roles: ["MANAGER", "ADMIN", "SYSTEM_ADMIN"],
        },
        {
          name: "Doanh Thu & Hoa Hồng",
          href: "/admin/billing",
          icon: <CircleDollarSign className="w-4 h-4" />,
          roles: ["MANAGER", "ADMIN", "SYSTEM_ADMIN"],
        },
        {
          name: "Cơ Sở Vật Chất & Thiết Bị",
          href: "/admin/facilities",
          icon: <Dumbbell className="w-4 h-4" />,
        },
        {
          name: "Kiểm Duyệt Blog & Đánh Giá",
          href: "/admin/blog-reviews",
          icon: <BookOpen className="w-4 h-4" />,
        },
      ],
    },
    {
      title: "Quản trị & Hệ thống",
      items: [
        {
          name: "Quản Lý Nhân Viên",
          href: "/admin/staff",
          icon: <UserCheck className="w-4 h-4" />,
          roles: ["MANAGER", "ADMIN", "SYSTEM_ADMIN"],
        },
        {
          name: "Danh Sách Quản Lý",
          href: "/admin/managers",
          icon: <ShieldCheck className="w-4 h-4" />,
          roles: ["ADMIN", "SYSTEM_ADMIN"],
        },
        {
          name: "Cài Đặt Hệ Thống",
          href: "/admin/settings",
          icon: <Settings className="w-4 h-4" />,
          roles: ["ADMIN", "SYSTEM_ADMIN"],
        },
      ],
    },
  ];

  const userRole = (user?.role || "").toUpperCase();
  const userRoles = (user?.roles || []).map((r) => r.toUpperCase());
  const allUserRoles = Array.from(new Set([userRole, ...userRoles]));

  const filteredMenuGroups = menuGroups
    .map((group) => ({
      ...group,
      items: group.items.filter((item) => {
        if (!item.roles || item.roles.length === 0) return true;
        return item.roles.some((r) => allUserRoles.includes(r));
      }),
    }))
    .filter((group) => group.items.length > 0);

  const menuItems = filteredMenuGroups.flatMap((g) => g.items);

  const [isCheckinSubmitting, setIsCheckinSubmitting] = useState(false);

  const handleQuickCheckinSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!checkinInput.trim() || isCheckinSubmitting) return;

    try {
      setIsCheckinSubmitting(true);
      const res = await api.post<any>("/api/check-in/verify", {
        qrPayload: checkinInput.trim(),
      });

      setCheckinResult({
        status: "success",
        message: res.message || "Điểm danh vào cổng thành công!",
        memberName: res.customer?.fullName,
        membershipTier: res.packageInfo
          ? `${res.packageInfo.packageName} (Còn ${res.packageInfo.remainingDays} ngày)`
          : "Hội viên có gói tập hợp lệ",
      });
    } catch (err: unknown) {
      let msg = "Không tìm thấy thông tin hoặc từ chối điểm danh.";
      if (err instanceof ApiError) {
        msg = err.message;
      } else if (err instanceof Error) {
        msg = err.message;
      }
      setCheckinResult({
        status: "error",
        message: msg,
      });
    } finally {
      setIsCheckinSubmitting(false);
    }
  };

  const resetCheckin = () => {
    setCheckinInput("");
    setCheckinResult(null);
  };

  if (loading || !isSignedIn) {
    return (
      <div className="min-h-screen bg-[#0f172a] flex items-center justify-center text-zinc-400">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-xs font-semibold tracking-wider uppercase">Đang kiểm tra quyền truy cập Admin...</p>
        </div>
      </div>
    );
  }

  const displayName = user?.fullName || "Quản trị viên";
  const isStaff = user?.role === "STAFF" || user?.roles?.includes("STAFF");
  const isManager = user?.role === "MANAGER" || user?.roles?.includes("MANAGER");
  const displayRole = isStaff ? "Staff Lễ tân" : isManager ? "Quản lý Cơ sở" : "Admin";
  const initials = displayName
    .split(" ")
    .filter(Boolean)
    .slice(-2)
    .map((w) => w[0])
    .join("")
    .toUpperCase() || "AD";

  return (
    <div className="flex min-h-screen bg-[#0f172a] text-zinc-100 font-sans selection:bg-emerald-500/20 selection:text-emerald-400">

      {/* SIDEBAR CONTAINER (Desktop) */}
      <aside
        className={`border-r border-zinc-800/40 bg-[#0b1120] hidden lg:flex flex-col z-20 sticky top-0 h-screen transition-all duration-300 ease-in-out ${
          isCollapsed ? "w-20" : "w-64"
        }`}
      >
        {/* Brand Header */}
        <div
          className={`h-[72px] flex items-center border-b border-zinc-800/40 transition-all ${
            isCollapsed ? "justify-center px-2" : "justify-between px-5"
          }`}
        >
          <Link
            href="/admin/dashboard"
            className="flex items-center gap-3 overflow-hidden group cursor-pointer"
            title="OMNIGYM Admin"
          >
            <div className="w-9 h-9 rounded-lg overflow-hidden flex items-center justify-center text-zinc-950 shadow-md shadow-emerald-500/25 bg-black shrink-0">
              <img src="/logo.png" alt="OmniGym Logo" className="w-full h-full object-cover" />
            </div>
            {!isCollapsed && (
              <h1 className="font-black text-base text-white tracking-widest flex items-center gap-1">
                OMNIGYM
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              </h1>
            )}
          </Link>

          {!isCollapsed && (
            <button
              onClick={toggleSidebarCollapse}
              title="Thu gọn thanh menu"
              className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800/60 transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Quick expand button when collapsed */}
        {isCollapsed && (
          <div className="pt-2 px-2 flex justify-center">
            <button
              onClick={toggleSidebarCollapse}
              title="Mở rộng thanh menu"
              className="w-full py-1.5 flex items-center justify-center rounded-lg bg-zinc-900/60 hover:bg-zinc-800 text-zinc-400 hover:text-emerald-400 transition-colors cursor-pointer border border-zinc-800/60"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Sidebar Nav Items */}
        <nav className={`flex-1 overflow-y-auto ${isCollapsed ? "p-2 space-y-3" : "p-3.5 space-y-4"}`}>
          {filteredMenuGroups.map((group, gIdx) => (
            <div key={group.title} className="space-y-1">
              {!isCollapsed ? (
                <span className="px-3 text-[9.5px] font-black text-zinc-500 uppercase tracking-wider block">
                  {group.title}
                </span>
              ) : (
                gIdx > 0 && <div className="border-t border-zinc-800/60 my-2 mx-1" />
              )}
              {group.items.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    title={isCollapsed ? item.name : undefined}
                    className={`flex items-center text-xs font-bold rounded-xl transition-all duration-200 group relative ${
                      isCollapsed ? "justify-center p-2.5" : "gap-3 px-3 py-2"
                    } ${
                      isActive
                        ? isCollapsed
                          ? "bg-emerald-500/20 text-emerald-400 ring-1 ring-emerald-500/40 shadow-sm"
                          : "bg-emerald-500/10 text-emerald-400 border-l-4 border-emerald-500"
                        : "text-zinc-400 hover:bg-zinc-800/25 hover:text-white"
                    }`}
                  >
                    <span
                      className={`${
                        isActive
                          ? "text-emerald-400"
                          : "text-zinc-500 group-hover:text-zinc-300"
                      }`}
                    >
                      {item.icon}
                    </span>
                    {!isCollapsed && <span className="truncate">{item.name}</span>}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>

        {/* Sidebar Footer Account Details */}
        <div
          className={`border-t border-zinc-850 bg-[#070b14]/50 flex items-center transition-all ${
            isCollapsed
              ? "flex-col p-2.5 gap-2 justify-center"
              : "p-4 justify-between gap-3"
          }`}
        >
          <Link
            href="/admin/profile"
            title={`${displayName} (${displayRole})`}
            className="flex items-center gap-2.5 overflow-hidden group hover:opacity-90 transition-opacity"
          >
            <div className="w-8 h-8 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-xs font-extrabold text-emerald-400 shrink-0 group-hover:border-emerald-500/50">
              {initials}
            </div>
            {!isCollapsed && (
              <div className="text-left overflow-hidden">
                <p className="text-xs font-black text-white truncate group-hover:text-emerald-400 transition-colors">
                  {displayName}
                </p>
                <p className="text-[9px] text-zinc-500 font-bold uppercase tracking-wider">
                  {displayRole}
                </p>
              </div>
            )}
          </Link>
          <button
            onClick={logout}
            title="Đăng xuất"
            className="p-1.5 text-zinc-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-all shrink-0 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </aside>

      {/* MOBILE DRAWER SIDEBAR */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-30 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      <aside
        className={`fixed top-0 bottom-0 left-0 w-64 border-r border-zinc-800 bg-[#0b1120] z-40 transform transition-transform duration-300 ease-in-out lg:hidden flex flex-col ${
          isSidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="h-[72px] flex items-center px-6 justify-between border-b border-zinc-855">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg overflow-hidden flex items-center justify-center text-zinc-950 shadow-md shadow-emerald-500/25 bg-black shrink-0">
              <img src="/logo.png" alt="OmniGym Logo" className="w-full h-full object-cover" />
            </div>
            <span className="font-extrabold text-sm text-white tracking-widest">OMNIGYM</span>
          </div>
          <button
            onClick={() => setIsSidebarOpen(false)}
            className="text-zinc-500 hover:text-zinc-300 text-lg p-1.5 hover:bg-zinc-800/30 rounded-lg"
          >
            ✕
          </button>
        </div>
        <nav className="flex-1 p-4 space-y-4 overflow-y-auto">
          {filteredMenuGroups.map((group) => (
            <div key={group.title} className="space-y-1">
              <span className="px-3 text-[9.5px] font-black text-zinc-500 uppercase tracking-wider block">
                {group.title}
              </span>
              {group.items.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setIsSidebarOpen(false)}
                    className={`flex items-center gap-3 px-3.5 py-2.5 text-xs font-bold rounded-xl transition-all ${
                      isActive
                        ? "bg-emerald-500/10 text-emerald-400 border-l-4 border-emerald-500"
                        : "text-zinc-400 hover:bg-zinc-850 hover:text-white"
                    }`}
                  >
                    <span
                      className={`${
                        isActive
                          ? "text-emerald-400"
                          : "text-zinc-500"
                      }`}
                    >
                      {item.icon}
                    </span>
                    <span className="truncate">{item.name}</span>
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>
      </aside>

      {/* MAIN CONTAINER */}
      <div className="flex-1 flex flex-col min-w-0">

        {/* TOP HEADER (Height 72px) */}
        <header className="h-[72px] border-b border-zinc-800/40 bg-[#0b1120]/95 backdrop-blur-md flex items-center justify-between px-6 sticky top-0 z-10">
          <div className="flex items-center gap-4">
            {/* Mobile menu trigger */}
            <button
              onClick={() => setIsSidebarOpen(true)}
              className="p-2 -ml-2 rounded-lg text-zinc-400 hover:bg-zinc-800/30 lg:hidden flex items-center justify-center cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>

            {/* Desktop Collapse Toggle */}
            <button
              onClick={toggleSidebarCollapse}
              title={isCollapsed ? "Mở rộng thanh menu (Expand)" : "Thu gọn thanh menu (Collapse)"}
              className="p-2 -ml-2 rounded-xl text-zinc-400 hover:text-white hover:bg-zinc-800/50 hidden lg:flex items-center justify-center cursor-pointer transition-colors"
            >
              <Menu className="w-4 h-4" />
            </button>

            {/* Title & Branch Dropdown */}
            <div className="flex items-center gap-3">
              <div className="hidden md:block">
                <h2 className="text-xs font-black tracking-wider text-white uppercase">OmniGym Management</h2>
              </div>
              <div className="h-4 w-px bg-zinc-800 hidden md:block" />

              {/* Gym center badge */}
              <div className="flex items-center gap-1.5 px-3 py-1.5 bg-[#0f172a] border border-zinc-800 rounded-xl text-[10px] font-bold text-emerald-400">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <span>📍 OmniGym Fitness Center</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {/* Search Box */}
            <div className="hidden md:flex items-center gap-2 px-3.5 py-2 border border-zinc-800 rounded-xl bg-[#0f172a] text-xs text-zinc-500 w-56 group focus-within:border-zinc-700/80 transition-colors">
              <Search className="w-3.5 h-3.5 text-zinc-500 group-focus-within:text-emerald-500" />
              <input
                type="text"
                placeholder="Tìm nhanh (Ctrl+K)..."
                className="bg-transparent border-none text-[10px] text-white focus:outline-none placeholder-zinc-500 w-full font-bold"
              />
            </div>

            {/* Quick Check-in Button */}
            <button
              onClick={() => setIsCheckinOpen(true)}
              className="px-3.5 py-2 bg-emerald-500 hover:bg-emerald-600 text-zinc-950 font-black text-[10px] rounded-xl flex items-center gap-1 shadow-md shadow-emerald-500/10 cursor-pointer uppercase tracking-wider"
            >
              <Plus className="w-3.5 h-3.5 shrink-0" /> Điểm Danh Nhanh
            </button>

            {/* Notifications Trigger */}
            <button className="p-2 text-zinc-500 hover:text-zinc-300 rounded-xl hover:bg-zinc-800/30 transition-colors relative">
              <Bell className="w-4 h-4" />
              <span className="absolute top-1 right-1.5 w-1.5 h-1.5 rounded-full bg-orange-500" />
            </button>

            {/* User Profile Avatar Details */}
            <Link href="/admin/profile" className="flex items-center gap-2.5 pl-3 border-l border-zinc-800/40 group hover:opacity-90 transition-opacity">
              <div className="w-8 h-8 rounded-full bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center font-extrabold text-[10px] text-emerald-400 shadow-sm group-hover:border-emerald-500">
                {initials}
              </div>
              <div className="hidden lg:block text-left leading-none">
                <p className="text-[10px] font-black text-white group-hover:text-emerald-400 transition-colors">{displayName}</p>
                <p className="text-[8px] text-emerald-400 font-bold uppercase tracking-wider mt-0.5">{displayRole}</p>
              </div>
            </Link>
          </div>
        </header>

        {/* PAGE CONTENT ROUTER */}
        <main className="flex-1 p-6 lg:p-8 overflow-y-auto bg-[#0f172a]">
          {children}
        </main>
      </div>

      {/* CHECKIN_MODAL */}
      {isCheckinOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm animate-fade-in">
          <div className="bg-[#1e293b] border border-zinc-800 rounded-2xl w-full max-w-[460px] overflow-hidden shadow-2xl animate-scale-up text-left text-zinc-100">
            <div className="p-5 border-b border-zinc-850 flex items-center justify-between">
              <h3 className="text-sm font-extrabold uppercase text-white tracking-widest flex items-center gap-2">
                <QrCode className="w-5 h-5 text-emerald-400" />
                Điểm Danh Quét Thẻ / Vào Cổng
              </h3>
              <button
                type="button"
                onClick={() => { setIsCheckinOpen(false); resetCheckin(); }}
                className="p-1 hover:bg-zinc-800 rounded-lg text-zinc-400 hover:text-white transition-colors"
              >
                <X className="w-4.5 h-4.5" />
              </button>
            </div>

            <div className="p-6 space-y-5">
              {!checkinResult ? (
                <form onSubmit={handleQuickCheckinSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-widest">
                      Quét mã vạch thẻ từ / Nhập số điện thoại
                    </label>
                    <input
                      type="text"
                      required
                      autoFocus
                      placeholder="VD: CUS-2026-001 hoặc 0901234571"
                      value={checkinInput}
                      onChange={(e) => setCheckinInput(e.target.value)}
                      disabled={isCheckinSubmitting}
                      className="w-full px-4 py-3 bg-[#0c101d] border border-zinc-800 focus:border-emerald-500/50 rounded-xl text-xs text-white focus:outline-none focus:ring-0 transition-colors"
                    />
                  </div>

                  <div className="p-4 bg-[#0c101d] rounded-xl border border-zinc-800/80 text-[10px] text-zinc-400 leading-relaxed space-y-1.5">
                    <p className="font-bold text-zinc-300">💡 Gợi ý thử nghiệm nhanh:</p>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      <button
                        type="button"
                        onClick={() => setCheckinInput("CUS-231781")}
                        className="px-2 py-0.5 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 font-mono rounded border border-emerald-500/30"
                        title="Khang CT: Có gói thành viên hợp lệ"
                      >
                        CUS-231781 (Có gói Hội Viên)
                      </button>
                      <button
                        type="button"
                        onClick={() => setCheckinInput("CUS-924169")}
                        className="px-2 py-0.5 bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 font-mono rounded border border-amber-500/30"
                        title="Trần Dũy Khang: Chỉ có gói PT, chưa có gói Hội Viên"
                      >
                        CUS-924169 (Chỉ có gói PT)
                      </button>
                      <button
                        type="button"
                        onClick={() => setCheckinInput("CUS-779706")}
                        className="px-2 py-0.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 font-mono rounded border border-red-500/30"
                        title="BeoMin: Tài khoản bị khóa"
                      >
                        CUS-779706 (Tài khoản khóa)
                      </button>
                    </div>
                  </div>

                  <div className="pt-2 text-center">
                    <Link
                      href="/admin/check-in"
                      onClick={() => setIsCheckinOpen(false)}
                      className="text-[11px] font-bold text-emerald-400 hover:text-emerald-300 hover:underline flex items-center justify-center gap-1"
                    >
                      <QrCode className="w-3.5 h-3.5" />
                      Mở màn hình Quầy Lễ Tân / Quét Camera toàn diện &rarr;
                    </Link>
                  </div>

                  <div className="flex justify-end gap-3 pt-3 border-t border-zinc-850">
                    <button
                      type="button"
                      onClick={() => setIsCheckinOpen(false)}
                      className="px-4 py-2.5 border border-zinc-800 hover:bg-zinc-850 text-zinc-300 font-bold text-xs rounded-xl transition-colors cursor-pointer"
                    >
                      Đóng
                    </button>
                    <button
                      type="submit"
                      disabled={isCheckinSubmitting || !checkinInput.trim()}
                      className="px-5 py-2.5 bg-emerald-500 hover:bg-emerald-600 disabled:bg-zinc-800 text-zinc-950 disabled:text-zinc-500 font-black text-xs rounded-xl shadow-lg shadow-emerald-500/10 transition-colors flex items-center gap-1.5 cursor-pointer"
                    >
                      {isCheckinSubmitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                      Điểm Danh
                    </button>
                  </div>
                </form>
              ) : (
                <div className="space-y-5 text-center">
                  <div className="flex justify-center">
                    {checkinResult.status === "success" ? (
                      <div className="w-16 h-16 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shadow-md">
                        <CheckCircle2 className="w-10 h-10 animate-bounce" />
                      </div>
                    ) : (
                      <div className="w-16 h-16 rounded-full bg-red-500/10 border border-red-500/30 flex items-center justify-center text-red-400 shadow-md">
                        <AlertTriangle className="w-10 h-10 animate-pulse" />
                      </div>
                    )}
                  </div>

                  <div className="space-y-1">
                    <p className={`text-sm font-black ${checkinResult.status === "success" ? "text-emerald-400" : "text-red-400"}`}>
                      {checkinResult.message}
                    </p>
                    {checkinResult.status === "success" && (
                      <div className="bg-[#0c101d] p-4 border border-zinc-800/80 rounded-xl space-y-1 mt-3 text-left">
                        <p className="text-xs text-zinc-400">
                          Tên thành viên: <span className="font-extrabold text-white text-sm">{checkinResult.memberName}</span>
                        </p>
                        <p className="text-xs text-zinc-400 mt-1">
                          Hạng dịch vụ: <span className="font-bold text-emerald-400">{checkinResult.membershipTier}</span>
                        </p>
                        <p className="text-[10px] text-zinc-500 mt-2 text-center">⏱️ Nhật ký điểm danh đã được ghi nhận thành công.</p>
                      </div>
                    )}
                  </div>

                  <div className="flex justify-center gap-3 pt-3 border-t border-zinc-850">
                    <button
                      type="button"
                      onClick={resetCheckin}
                      className="px-4 py-2.5 bg-zinc-900 border border-zinc-850 hover:bg-zinc-800 text-zinc-350 font-bold text-xs rounded-xl transition-colors"
                    >
                      Điểm danh tiếp
                    </button>
                    <button
                      type="button"
                      onClick={() => { setIsCheckinOpen(false); resetCheckin(); }}
                      className="px-5 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-zinc-950 font-black text-xs rounded-xl transition-colors"
                    >
                      Hoàn thành
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
