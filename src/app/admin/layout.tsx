"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "../AuthProvider";
import { api, ApiError } from "@/lib/api-client";
import { useUnreadNotificationCount } from "@/hooks/useUnreadNotificationCount";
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
  MessageSquare,
} from "lucide-react";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isSignedIn, loading, logout } = useAuth();
  const unreadNotificationCount = useUnreadNotificationCount();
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
        if (typeof window !== "undefined" && !window.location.pathname.startsWith("/portal/login")) {
          router.push("/portal/login");
        }
      } else {
        const isAllowed = isManagerOrAdmin || isStaffOnly;

        if (!isAllowed) {
          if (userRole === "TRAINER" || userRoles.includes("TRAINER")) {
            router.push("/trainer/dashboard");
          } else {
            router.push("/");
          }
        } else if (pathname === "/admin") {
          router.replace("/admin/dashboard");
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
      title: "Overview & Members",
      items: [
        {
          name: isStaffOnly ? "Reception Overview" : "Admin Dashboard",
          href: "/admin/dashboard",
          icon: <LayoutDashboard className="w-4 h-4" />,
          roles: ["STAFF", "MANAGER", "ADMIN", "SYSTEM_ADMIN"],
        },
        {
          name: "Notifications",
          href: "/admin/notifications",
          icon: <Bell className="w-4 h-4" />,
          roles: ["STAFF", "MANAGER", "ADMIN", "SYSTEM_ADMIN"],
        },
        {
          name: "Scan Check-in QR",
          href: "/admin/check-in",
          icon: <QrCode className="w-4 h-4 text-emerald-400" />,
        },
        {
          name: "Customer Management",
          href: "/admin/customers",
          icon: <Users2 className="w-4 h-4" />,
        },
        {
          name: "Packages & Services",
          href: "/admin/packages",
          icon: <CreditCard className="w-4 h-4" />,
        },
      ],
    },
    {
      title: "Personal Trainers (PT)",
      items: [
        {
          name: "Trainer Management",
          href: "/admin/trainers",
          icon: <Award className="w-4 h-4" />,
          roles: ["MANAGER", "ADMIN", "SYSTEM_ADMIN"],
        },
        {
          name: "Trainer Schedules",
          href: "/admin/schedule",
          icon: <CalendarRange className="w-4 h-4" />,
          roles: ["MANAGER", "ADMIN", "SYSTEM_ADMIN"],
        },
        {
          name: "System Exercise Library",
          href: "/admin/exercises",
          icon: <Flame className="w-4 h-4" />,
          roles: ["MANAGER", "ADMIN", "SYSTEM_ADMIN"],
        },
      ],
    },
    {
      title: "Finance & Operations",
      items: [
        {
          name: isStaffOnly ? "Payment Records" : "Revenue Reports",
          href: "/admin/payments",
          icon: isStaffOnly ? (
            <Receipt className="w-4 h-4" />
          ) : (
            <TrendingUp className="w-4 h-4 text-emerald-400" />
          ),
          roles: ["STAFF", "MANAGER", "ADMIN", "SYSTEM_ADMIN"],
        },
        {
          name: "Revenue & Commissions",
          href: "/admin/billing",
          icon: <CircleDollarSign className="w-4 h-4" />,
          roles: ["MANAGER", "ADMIN", "SYSTEM_ADMIN"],
        },
        {
          name: "Facilities & Equipment",
          href: "/admin/facilities",
          icon: <Dumbbell className="w-4 h-4" />,
        },
        {
          name: "Blog Management",
          href: "/admin/blogs",
          icon: <BookOpen className="w-4 h-4" />,
          roles: ["STAFF", "MANAGER", "ADMIN", "SYSTEM_ADMIN"],
        },
        {
          name: "Review Moderation",
          href: "/admin/blog-reviews",
          icon: <MessageSquare className="w-4 h-4" />,
          roles: ["STAFF", "MANAGER", "ADMIN", "SYSTEM_ADMIN"],
        },
      ],
    },
    {
      title: "Administration & System",
      items: [
        {
          name: "Staff Management",
          href: "/admin/staff",
          icon: <UserCheck className="w-4 h-4" />,
          roles: ["MANAGER", "ADMIN", "SYSTEM_ADMIN"],
        },
        {
          name: "Manager Directory",
          href: "/admin/managers",
          icon: <ShieldCheck className="w-4 h-4" />,
          roles: ["ADMIN", "SYSTEM_ADMIN"],
        },
        {
          name: "System Settings",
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
  const allRouteItems = menuGroups.flatMap((g) => g.items);
  // Ưu tiên so khớp chính xác (exact match) trước các đường dẫn dài hơn để tránh nhầm route cha
  const currentRouteItem =
    allRouteItems.find((item) => pathname === item.href) ||
    allRouteItems
      .filter(
        (item) =>
          item.href !== "/admin/dashboard" && pathname.startsWith(item.href + "/")
      )
      .sort((a, b) => b.href.length - a.href.length)[0];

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
        message: res.message || "Entry check-in successful!",
        memberName: res.customer?.fullName,
        membershipTier: res.packageInfo
          ? `${res.packageInfo.packageName} (${res.packageInfo.remainingDays} days remaining)`
          : "Member with valid package",
      });
    } catch (err: unknown) {
      let msg = "Member not found or check-in rejected.";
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
          <p className="text-xs font-medium tracking-wide text-zinc-400">Verifying Admin access permissions...</p>
        </div>
      </div>
    );
  }

  const displayName = user?.fullName || "Administrator";
  const isStaff = user?.role === "STAFF" || user?.roles?.includes("STAFF");
  const isManager = user?.role === "MANAGER" || user?.roles?.includes("MANAGER");
  const displayRole = isStaff ? "Reception Staff" : isManager ? "Branch Manager" : "Admin";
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
            href="/admin/dashboard"
            className="flex items-center gap-2.5 overflow-hidden group cursor-pointer"
            title="OMNIGYM"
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
              title="Collapse menu"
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
              title="Expand menu"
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
                const isActive =
                  pathname === item.href ||
                  (item.href === "/admin/check-in" && pathname.startsWith("/admin/check-in"));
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
                    {item.href === "/admin/notifications" && unreadNotificationCount > 0 && !isCollapsed && (
                      <span
                        title={`${unreadNotificationCount} unread notifications`}
                        className="min-w-[18px] h-4.5 px-1.5 bg-rose-500 text-white font-bold text-[9px] rounded-full flex items-center justify-center shrink-0 ml-auto shadow-sm"
                      >
                        {unreadNotificationCount > 99 ? "99+" : unreadNotificationCount}
                      </span>
                    )}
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
            title="Log Out"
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
            href="/admin/dashboard"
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
                const isActive =
                  pathname === item.href ||
                  (item.href === "/admin/check-in" && pathname.startsWith("/admin/check-in"));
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
                    {item.href === "/admin/notifications" && unreadNotificationCount > 0 && (
                      <span
                        title={`${unreadNotificationCount} unread notifications`}
                        className="min-w-[18px] h-4.5 px-1.5 bg-rose-500 text-white font-bold text-[9px] rounded-full flex items-center justify-center shrink-0 ml-auto shadow-sm"
                      >
                        {unreadNotificationCount > 99 ? "99+" : unreadNotificationCount}
                      </span>
                    )}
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
        <header className="h-15 border-b border-white/[0.07] bg-[#0c1017]/90 backdrop-blur-md sticky top-0 z-10 px-4 sm:px-6 lg:px-8">
          <div className="w-full max-w-[1536px] mx-auto flex items-center justify-between h-full">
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
                title={isCollapsed ? "Expand menu" : "Collapse menu"}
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
                  placeholder="Quick search..."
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
                <span className="hidden sm:inline">Quick Check-in</span>
                <span className="sm:hidden">Check-in</span>
              </button>

              {/* Notifications Trigger */}
              <Link
                href="/admin/notifications"
                className="relative p-1.5 text-zinc-400 hover:text-zinc-200 rounded-lg hover:bg-zinc-800/50 transition-colors cursor-pointer"
                title="Notifications"
              >
                <Bell className="w-4 h-4" />
                {unreadNotificationCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-rose-500 text-white font-mono text-[9px] font-bold flex items-center justify-center shadow-md animate-pulse">
                    {unreadNotificationCount > 99 ? "99+" : unreadNotificationCount}
                  </span>
                )}
              </Link>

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
          </div>
        </header>

        {/* PAGE CONTENT ROUTER */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto bg-[#090d14]">
          <div className="w-full max-w-[1536px] mx-auto">
            {isRouteUnauthorized ? (
              <div className="flex-1 min-h-[500px] flex items-center justify-center p-6 text-zinc-300">
                <div className="max-w-md w-full p-8 rounded-2xl bg-zinc-900/90 border border-white/10 text-center space-y-4 shadow-2xl backdrop-blur-xl">
                  <div className="w-14 h-14 mx-auto rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 shadow-lg shadow-amber-500/10">
                    <ShieldAlert className="w-7 h-7" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-white tracking-wide">Access Denied</h3>
                    <p className="text-xs text-zinc-400 mt-1.5 leading-relaxed">
                      Your account ({displayRole}) does not have permission to access this function.
                    </p>
                  </div>
                  <div className="pt-2">
                    <Link
                      href={isStaffOnly ? "/admin/check-in" : "/admin/dashboard"}
                      className="inline-flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold tracking-wide transition shadow-lg shadow-emerald-600/20"
                    >
                      {isStaffOnly ? "Back to Check-in Scanner" : "Back to Admin Dashboard"}
                    </Link>
                  </div>
                </div>
              </div>
            ) : (
              children
            )}
          </div>
        </main>
      </div>

      {/* CHECKIN_MODAL */}
      {isCheckinOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs animate-fade-in">
          <div className="bg-[#111622] border border-white/[0.08] rounded-xl w-full max-w-[460px] overflow-hidden shadow-2xl text-left text-zinc-100">
            <div className="px-5 py-4 border-b border-white/[0.08] flex items-center justify-between">
              <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                <QrCode className="w-4 h-4 text-emerald-400" />
                Member Card Check-in / Gate Entry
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
                      Member Code (CUS-...) or Phone Number
                    </label>
                    <input
                      type="text"
                      required
                      autoFocus
                      placeholder="e.g. CUS-0001 or 0901234567"
                      value={checkinInput}
                      onChange={(e) => setCheckinInput(e.target.value)}
                      disabled={isCheckinSubmitting}
                      className="w-full px-3.5 py-2.5 bg-[#090d14] border border-zinc-800 focus:border-emerald-500/50 rounded-lg text-xs text-white focus:outline-none transition-colors"
                    />
                  </div>

                  <div className="pt-1 text-center">
                    <Link
                      href="/admin/check-in"
                      onClick={() => setIsCheckinOpen(false)}
                      className="text-xs font-medium text-emerald-400 hover:text-emerald-300 hover:underline flex items-center justify-center gap-1"
                    >
                      <QrCode className="w-3.5 h-3.5" />
                      Open Reception Desk & Camera Scanner &rarr;
                    </Link>
                  </div>

                  <div className="flex justify-end gap-2.5 pt-3 border-t border-white/[0.08]">
                    <button
                      type="button"
                      onClick={() => setIsCheckinOpen(false)}
                      className="px-3.5 py-2 border border-zinc-800 hover:bg-zinc-800 text-zinc-300 font-medium text-xs rounded-lg transition-colors cursor-pointer"
                    >
                      Close
                    </button>
                    <button
                      type="submit"
                      disabled={isCheckinSubmitting || !checkinInput.trim()}
                      className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-zinc-950 disabled:opacity-40 disabled:pointer-events-none font-semibold text-xs rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer"
                    >
                      {isCheckinSubmitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                      Confirm Entry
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

                  <div className="space-y-1 overflow-hidden max-w-full">
                    <p className={`text-sm font-semibold break-words [overflow-wrap:anywhere] max-w-full ${checkinResult.status === "success" ? "text-emerald-400" : "text-rose-400"}`}>
                      {checkinResult.message?.replace(/\s*\([A-Z]{2,4}[-_]\d+[^)]*\)/gi, "")}
                    </p>
                    {checkinResult.status === "success" && (
                      <div className="bg-[#090d14] p-3.5 border border-white/[0.06] rounded-lg space-y-1 mt-3 text-left">
                        <p className="text-xs text-zinc-400">
                          Member: <span className="font-semibold text-white">{checkinResult.memberName}</span>
                        </p>
                        <p className="text-xs text-zinc-400 mt-0.5">
                          Service Package: <span className="font-medium text-emerald-400">{checkinResult.membershipTier}</span>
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
                      Check-in Next
                    </button>
                    <button
                      type="button"
                      onClick={() => { setIsCheckinOpen(false); resetCheckin(); }}
                      className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-zinc-950 font-semibold text-xs rounded-lg transition-colors cursor-pointer"
                    >
                      Done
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
