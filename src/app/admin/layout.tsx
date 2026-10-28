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
  MapPin,
  ShieldAlert,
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
      } else if (saved === "false") {
        setIsCollapsed(false);
      } else if (typeof window !== "undefined" && window.innerWidth < 1280) {
        // Tự động thu gọn trên màn hình trung bình (< 1280px hoặc chia đôi cửa sổ) để tối ưu không gian làm việc
        setIsCollapsed(true);
      }
    } catch {
      // ignore
    }

    const handleResize = () => {
      // Khi thu nhỏ cửa sổ xuống dưới 1280px và chưa lưu sở thích, tự động collapse
      if (typeof window !== "undefined" && window.innerWidth < 1280 && !localStorage.getItem("omnigym_admin_sidebar_collapsed")) {
        setIsCollapsed(true);
      }
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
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

  const userRole = (user?.role || "").toUpperCase();
  const userRoles = (user?.roles || []).map((r) => r.toUpperCase());
  const allUserRoles = Array.from(new Set([userRole, ...userRoles]));

  const isManagerOrAdmin =
    allUserRoles.includes("ADMIN") ||
    allUserRoles.includes("SYSTEM_ADMIN") ||
    allUserRoles.includes("MANAGER");

  const isStaffOnly = allUserRoles.includes("STAFF") && !isManagerOrAdmin;

  // Kiểm tra phân quyền truy cập Admin & Staff
  useEffect(() => {
    if (!loading) {
      if (!isSignedIn) {
        if (typeof window !== "undefined" && !window.location.pathname.startsWith("/login")) {
          router.push("/login");
        }
      } else {
        const isAllowed = isManagerOrAdmin || isStaffOnly;

        if (!isAllowed) {
          if (userRole === "TRAINER" || userRoles.includes("TRAINER")) {
            router.push("/trainer/dashboard");
          } else {
            router.push("/");
          }
        } else if (isStaffOnly && (pathname === "/admin" || pathname === "/admin/dashboard")) {
          // Nhân viên lễ tân (STAFF) không có quyền vào trang Dashboard tổng quan, chuyển thẳng tới Quét Mã Check-in
          router.replace("/admin/check-in");
        }
      }
    }
  }, [loading, isSignedIn, user, isManagerOrAdmin, isStaffOnly, pathname, router, userRole, userRoles]);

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
          roles: ["MANAGER", "ADMIN", "SYSTEM_ADMIN"],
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
          name: "Danh Sách Thanh Toán",
          href: "/admin/payments",
          icon: <Receipt className="w-4 h-4" />,
          roles: ["STAFF", "MANAGER", "ADMIN", "SYSTEM_ADMIN"],
        },
        {
          name: "Báo Cáo Doanh Thu & Dòng Tiền",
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

  // Kiểm tra quyền truy cập route hiện tại đối với vai trò của người dùng
  const currentRouteItem = menuGroups
    .flatMap((g) => g.items)
    .find(
      (item) =>
        pathname === item.href ||
        (item.href !== "/admin/dashboard" && pathname.startsWith(item.href + "/"))
    );

  const isRouteUnauthorized = Boolean(
    currentRouteItem?.roles &&
    currentRouteItem.roles.length > 0 &&
    !currentRouteItem.roles.some((r) => allUserRoles.includes(r))
  );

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
      <div className="min-h-screen bg-[#090d14] flex items-center justify-center text-zinc-400">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-emerald-500/40 border-t-emerald-500 rounded-full animate-spin" />
          <p className="text-xs font-medium tracking-wide text-zinc-400">Đang kiểm tra quyền truy cập Admin...</p>
        </div>
      </div>
    );
  }

  // Chuyển hướng trực tiếp khi tài khoản Staff vào /admin hoặc /admin/dashboard
  if (isStaffOnly && (pathname === "/admin" || pathname === "/admin/dashboard")) {
    return (
      <div className="min-h-screen bg-[#090d14] flex items-center justify-center text-zinc-400">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-emerald-500/40 border-t-emerald-500 rounded-full animate-spin" />
          <p className="text-xs font-medium tracking-wide text-zinc-400">Đang chuyển hướng tới Quét Mã Check-in...</p>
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
    <div className="flex min-h-screen bg-[#090d14] text-zinc-100 font-sans selection:bg-emerald-500/20 selection:text-emerald-300">

      {/* SIDEBAR CONTAINER (Desktop) */}
      <aside
        className={`border-r border-white/[0.07] bg-[#0c1017] hidden lg:flex flex-col z-20 sticky top-0 h-screen transition-all duration-200 ease-in-out ${
          isCollapsed ? "w-[72px]" : "w-60"
        }`}
      >
        {/* Brand Header */}
        <div
          className={`h-15 flex items-center border-b border-white/[0.07] transition-all ${
            isCollapsed ? "justify-center px-2" : "justify-between px-4"
          }`}
        >
          <Link
            href={isStaffOnly ? "/admin/check-in" : "/admin/dashboard"}
            className="flex items-center gap-2.5 overflow-hidden group cursor-pointer"
            title={isStaffOnly ? "OMNIGYM Check-in" : "OMNIGYM Admin"}
          >
            <div className="w-8 h-8 rounded-lg overflow-hidden flex items-center justify-center bg-black border border-white/10 shrink-0">
              <img src="/logo.png" alt="OmniGym Logo" className="w-full h-full object-cover" />
            </div>
            {!isCollapsed && (
              <span className="font-bold text-sm text-white tracking-wider flex items-center gap-1.5">
                OMNIGYM
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              </span>
            )}
          </Link>

          {!isCollapsed && (
            <button
              onClick={toggleSidebarCollapse}
              title="Thu gọn thanh menu"
              className="p-1.5 rounded-md text-zinc-400 hover:text-white hover:bg-zinc-800/60 transition-colors cursor-pointer"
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
              className="w-full py-1.5 flex items-center justify-center rounded-md bg-zinc-900/60 hover:bg-zinc-800 text-zinc-400 hover:text-emerald-400 transition-colors cursor-pointer border border-zinc-800"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Sidebar Nav Items */}
        <nav className={`flex-1 overflow-y-auto ${isCollapsed ? "p-2 space-y-2" : "p-3 space-y-4"}`}>
          {filteredMenuGroups.map((group, gIdx) => (
            <div key={group.title} className="space-y-0.5">
              {!isCollapsed ? (
                <span className="px-2.5 py-1 text-[10px] font-semibold text-zinc-500 uppercase tracking-wider block">
                  {group.title}
                </span>
              ) : (
                gIdx > 0 && <div className="border-t border-white/[0.06] my-2 mx-1" />
              )}
              {group.items.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    title={isCollapsed ? item.name : undefined}
                    className={`flex items-center text-xs font-medium rounded-lg transition-colors group relative ${
                      isCollapsed ? "justify-center p-2.5" : "gap-2.5 px-2.5 py-2"
                    } ${
                      isActive
                        ? isCollapsed
                          ? "bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/30"
                          : "bg-emerald-500/10 text-emerald-400 font-semibold border-l-2 border-emerald-500"
                        : "text-zinc-400 hover:bg-zinc-800/50 hover:text-zinc-200"
                    }`}
                  >
                    <span
                      className={`${
                        isActive
                          ? "text-emerald-400"
                          : "text-zinc-400 group-hover:text-zinc-200"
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
          className={`border-t border-white/[0.07] bg-[#090d14]/70 flex items-center transition-all ${
            isCollapsed
              ? "flex-col p-2 gap-2 justify-center"
              : "p-3 justify-between gap-2"
          }`}
        >
          <Link
            href="/admin/profile"
            title={`${displayName} (${displayRole})`}
            className="flex items-center gap-2 overflow-hidden group hover:opacity-90 transition-opacity min-w-0"
          >
            <div className="w-7 h-7 rounded-full bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-[11px] font-bold text-emerald-400 shrink-0">
              {initials}
            </div>
            {!isCollapsed && (
              <div className="text-left overflow-hidden min-w-0">
                <p className="text-xs font-semibold text-zinc-200 truncate group-hover:text-emerald-400 transition-colors">
                  {displayName}
                </p>
                <p className="text-[10px] text-zinc-500 font-medium truncate">
                  {displayRole}
                </p>
              </div>
            )}
          </Link>
          <button
            onClick={logout}
            title="Đăng xuất"
            className="p-1.5 text-zinc-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-md transition-colors shrink-0 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </aside>

      {/* MOBILE DRAWER SIDEBAR */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-black/70 backdrop-blur-xs z-30 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      <aside
        className={`fixed top-0 bottom-0 left-0 w-64 border-r border-white/[0.08] bg-[#0c1017] z-40 transform transition-transform duration-200 ease-in-out lg:hidden flex flex-col ${
          isSidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="h-15 flex items-center px-4 justify-between border-b border-white/[0.08]">
          <Link
            href={isStaffOnly ? "/admin/check-in" : "/admin/dashboard"}
            onClick={() => setIsSidebarOpen(false)}
            className="flex items-center gap-2.5"
          >
            <div className="w-8 h-8 rounded-lg overflow-hidden flex items-center justify-center bg-black border border-white/10 shrink-0">
              <img src="/logo.png" alt="OmniGym Logo" className="w-full h-full object-cover" />
            </div>
            <span className="font-bold text-sm text-white tracking-wide">OMNIGYM</span>
          </Link>
          <button
            onClick={() => setIsSidebarOpen(false)}
            className="text-zinc-400 hover:text-white p-1 hover:bg-zinc-800 rounded-md"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <nav className="flex-1 p-3 space-y-3 overflow-y-auto">
          {filteredMenuGroups.map((group) => (
            <div key={group.title} className="space-y-0.5">
              <span className="px-2.5 py-1 text-[10px] font-semibold text-zinc-500 uppercase tracking-wider block">
                {group.title}
              </span>
              {group.items.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setIsSidebarOpen(false)}
                    className={`flex items-center gap-2.5 px-2.5 py-2 text-xs font-medium rounded-lg transition-colors ${
                      isActive
                        ? "bg-emerald-500/10 text-emerald-400 font-semibold border-l-2 border-emerald-500"
                        : "text-zinc-400 hover:bg-zinc-800 hover:text-white"
                    }`}
                  >
                    <span
                      className={`${
                        isActive
                          ? "text-emerald-400"
                          : "text-zinc-400"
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

        {/* TOP HEADER (Height 60px) */}
        <header className="h-15 border-b border-white/[0.07] bg-[#0c1017]/90 backdrop-blur-md flex items-center justify-between px-4 sm:px-6 sticky top-0 z-10">
          <div className="flex items-center gap-3">
            {/* Mobile menu trigger */}
            <button
              onClick={() => setIsSidebarOpen(true)}
              className="p-1.5 -ml-1 rounded-md text-zinc-400 hover:bg-zinc-800 lg:hidden flex items-center justify-center cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>

            {/* Desktop Collapse Toggle */}
            <button
              onClick={toggleSidebarCollapse}
              title={isCollapsed ? "Mở rộng thanh menu" : "Thu gọn thanh menu"}
              className="p-1.5 -ml-1 rounded-md text-zinc-400 hover:text-white hover:bg-zinc-800/60 hidden lg:flex items-center justify-center cursor-pointer transition-colors"
            >
              <Menu className="w-4 h-4" />
            </button>

            {/* Title & Gym Info */}
            <div className="flex items-center gap-2.5">
              <span className="text-xs font-semibold text-zinc-300 hidden md:inline">OmniGym Management</span>
              <span className="text-zinc-700 hidden md:inline">•</span>
              <div className="flex items-center gap-1.5 px-2.5 py-1 bg-zinc-900 border border-zinc-800 rounded-md text-[11px] font-medium text-zinc-300">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                <MapPin className="w-3 h-3 text-zinc-400" />
                <span>OmniGym Central</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3">
            {/* Search Box */}
            <div className="hidden lg:flex items-center gap-2 px-2.5 py-1.5 border border-zinc-800 rounded-lg bg-zinc-900/70 text-xs text-zinc-400 w-44 focus-within:w-60 focus-within:border-zinc-700 transition-all">
              <Search className="w-3.5 h-3.5 text-zinc-500" />
              <input
                type="text"
                placeholder="Tìm nhanh..."
                className="bg-transparent border-none text-xs text-zinc-200 focus:outline-none placeholder-zinc-500 w-full"
              />
              <kbd className="hidden sm:inline-block px-1 py-0.5 text-[9px] font-mono text-zinc-500 bg-zinc-800 rounded border border-zinc-700/60">
                ⌘K
              </kbd>
            </div>

            {/* Quick Check-in Button */}
            <button
              onClick={() => setIsCheckinOpen(true)}
              className="h-8 px-3 bg-zinc-100 hover:bg-white text-zinc-950 font-semibold text-xs rounded-lg flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer shrink-0"
            >
              <Plus className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden sm:inline">Điểm danh nhanh</span>
              <span className="sm:hidden">Check-in</span>
            </button>

            {/* Notifications Trigger */}
            <button className="p-1.5 text-zinc-400 hover:text-zinc-200 rounded-lg hover:bg-zinc-800/50 transition-colors relative">
              <Bell className="w-4 h-4" />
              <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-amber-500" />
            </button>

            {/* User Profile Avatar Details */}
            <Link href="/admin/profile" className="flex items-center gap-2 pl-2 sm:pl-3 border-l border-white/[0.08] hover:opacity-90 transition-opacity">
              <div className="w-7 h-7 rounded-full bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center font-bold text-[11px] text-emerald-400 shadow-xs">
                {initials}
              </div>
              <div className="hidden xl:block text-left leading-tight">
                <p className="text-xs font-semibold text-zinc-200 truncate">{displayName}</p>
                <p className="text-[10px] text-zinc-500 font-medium">{displayRole}</p>
              </div>
            </Link>
          </div>
        </header>

        {/* PAGE CONTENT ROUTER */}
        <main className="flex-1 p-4 sm:p-6 lg:p-7 overflow-y-auto bg-[#090d14]">
          {isRouteUnauthorized ? (
            <div className="flex-1 min-h-[500px] flex items-center justify-center p-6 text-zinc-300">
              <div className="max-w-md w-full p-8 rounded-2xl bg-zinc-900/90 border border-white/10 text-center space-y-4 shadow-2xl backdrop-blur-xl">
                <div className="w-14 h-14 mx-auto rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 shadow-lg shadow-amber-500/10">
                  <ShieldAlert className="w-7 h-7" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white tracking-wide">Quyền truy cập bị từ chối</h3>
                  <p className="text-xs text-zinc-400 mt-1.5 leading-relaxed">
                    Tài khoản của bạn ({displayRole}) không có quyền truy cập vào chức năng này.
                  </p>
                </div>
                <div className="pt-2">
                  <Link
                    href={isStaffOnly ? "/admin/check-in" : "/admin/dashboard"}
                    className="inline-flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold tracking-wide transition shadow-lg shadow-emerald-600/20"
                  >
                    {isStaffOnly ? "Về Màn Hình Quét Mã Check-in" : "Về Trang Quản Trị"}
                  </Link>
                </div>
              </div>
            </div>
          ) : (
            children
          )}
        </main>
      </div>

      {/* CHECKIN_MODAL */}
      {isCheckinOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs animate-fade-in">
          <div className="bg-[#111622] border border-white/[0.08] rounded-xl w-full max-w-[460px] overflow-hidden shadow-2xl text-left text-zinc-100">
            <div className="px-5 py-4 border-b border-white/[0.08] flex items-center justify-between">
              <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                <QrCode className="w-4 h-4 text-emerald-400" />
                Điểm danh thẻ / Vào cổng
              </h3>
              <button
                type="button"
                onClick={() => { setIsCheckinOpen(false); resetCheckin(); }}
                className="p-1 hover:bg-zinc-800 rounded-md text-zinc-400 hover:text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              {!checkinResult ? (
                <form onSubmit={handleQuickCheckinSubmit} className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="block text-xs font-medium text-zinc-400">
                      Mã hội viên (CUS-...) hoặc số điện thoại
                    </label>
                    <input
                      type="text"
                      required
                      autoFocus
                      placeholder="VD: CUS-231781 hoặc 0901234571"
                      value={checkinInput}
                      onChange={(e) => setCheckinInput(e.target.value)}
                      disabled={isCheckinSubmitting}
                      className="w-full px-3.5 py-2.5 bg-[#090d14] border border-zinc-800 focus:border-emerald-500/50 rounded-lg text-xs text-white focus:outline-none transition-colors"
                    />
                  </div>

                  <div className="p-3 bg-[#090d14] rounded-lg border border-white/[0.06] text-xs text-zinc-400 space-y-1.5">
                    <p className="font-medium text-zinc-300 text-[11px]">Tài khoản thử nghiệm nhanh:</p>
                    <div className="flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        onClick={() => setCheckinInput("CUS-231781")}
                        className="px-2 py-0.5 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 font-mono text-[11px] rounded border border-emerald-500/20"
                      >
                        CUS-231781 (Khang CT • Có gói)
                      </button>
                      <button
                        type="button"
                        onClick={() => setCheckinInput("CUS-924169")}
                        className="px-2 py-0.5 bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 font-mono text-[11px] rounded border border-amber-500/20"
                      >
                        CUS-924169 (Chỉ có PT)
                      </button>
                      <button
                        type="button"
                        onClick={() => setCheckinInput("CUS-779706")}
                        className="px-2 py-0.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 font-mono text-[11px] rounded border border-rose-500/20"
                      >
                        CUS-779706 (Khóa)
                      </button>
                    </div>
                  </div>

                  <div className="pt-1 text-center">
                    <Link
                      href="/admin/check-in"
                      onClick={() => setIsCheckinOpen(false)}
                      className="text-xs font-medium text-emerald-400 hover:text-emerald-300 hover:underline flex items-center justify-center gap-1"
                    >
                      <QrCode className="w-3.5 h-3.5" />
                      Mở màn hình Quầy Lễ Tân & Quét Camera &rarr;
                    </Link>
                  </div>

                  <div className="flex justify-end gap-2.5 pt-3 border-t border-white/[0.08]">
                    <button
                      type="button"
                      onClick={() => setIsCheckinOpen(false)}
                      className="px-3.5 py-2 border border-zinc-800 hover:bg-zinc-800 text-zinc-300 font-medium text-xs rounded-lg transition-colors cursor-pointer"
                    >
                      Đóng
                    </button>
                    <button
                      type="submit"
                      disabled={isCheckinSubmitting || !checkinInput.trim()}
                      className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 disabled:bg-zinc-800 text-zinc-950 disabled:text-zinc-500 font-semibold text-xs rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer"
                    >
                      {isCheckinSubmitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                      Xác nhận vào cổng
                    </button>
                  </div>
                </form>
              ) : (
                <div className="space-y-4 text-center py-2">
                  <div className="flex justify-center">
                    {checkinResult.status === "success" ? (
                      <div className="w-12 h-12 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                        <CheckCircle2 className="w-7 h-7" />
                      </div>
                    ) : (
                      <div className="w-12 h-12 rounded-full bg-rose-500/10 border border-rose-500/30 flex items-center justify-center text-rose-400">
                        <AlertTriangle className="w-7 h-7" />
                      </div>
                    )}
                  </div>

                  <div className="space-y-1">
                    <p className={`text-sm font-semibold ${checkinResult.status === "success" ? "text-emerald-400" : "text-rose-400"}`}>
                      {checkinResult.message}
                    </p>
                    {checkinResult.status === "success" && (
                      <div className="bg-[#090d14] p-3.5 border border-white/[0.06] rounded-lg space-y-1 mt-3 text-left">
                        <p className="text-xs text-zinc-400">
                          Hội viên: <span className="font-semibold text-white">{checkinResult.memberName}</span>
                        </p>
                        <p className="text-xs text-zinc-400 mt-0.5">
                          Gói dịch vụ: <span className="font-medium text-emerald-400">{checkinResult.membershipTier}</span>
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="flex justify-center gap-2.5 pt-3 border-t border-white/[0.08]">
                    <button
                      type="button"
                      onClick={resetCheckin}
                      className="px-3.5 py-2 bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 text-zinc-300 font-medium text-xs rounded-lg transition-colors cursor-pointer"
                    >
                      Điểm danh tiếp
                    </button>
                    <button
                      type="button"
                      onClick={() => { setIsCheckinOpen(false); resetCheckin(); }}
                      className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-zinc-950 font-semibold text-xs rounded-lg transition-colors cursor-pointer"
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
