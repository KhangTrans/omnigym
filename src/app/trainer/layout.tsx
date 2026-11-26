"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "../AuthProvider";
import { useUnreadChatCount } from "@/hooks/useUnreadChatCount";
import { useUnreadNotificationCount } from "@/hooks/useUnreadNotificationCount";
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
    title: "Overview",
    items: [
      { label: "Dashboard", to: "/trainer/dashboard", icon: LayoutDashboard },
      { label: "Training Schedule", to: "/trainer/calendar", icon: CalendarDays },
      { label: "Notifications", to: "/trainer/notifications", icon: Bell },
      { label: "Messages", to: "/trainer/chat", icon: MessageSquare },
    ],
  },
  {
    title: "Clients & Lesson Plans",
    items: [
      { label: "Clients", to: "/trainer/customers", icon: Users },
      { label: "Client Progress", to: "/trainer/progress", icon: Activity },
      { label: "Lesson Plans", to: "/trainer/lesson-plans", icon: ClipboardList },
      { label: "Exercises", to: "/trainer/exercises", icon: Dumbbell },
      {
        label: "Reschedule Requests",
        to: "/trainer/reschedule/requests",
        icon: History,
      },
      { label: "Days Off", to: "/trainer/days-off", icon: CalendarDays },
    ],
  },
  {
    title: "Profile & Reviews",
    items: [
      { label: "My Profile", to: "/trainer/profile", icon: BadgeCheck },
      { label: "My Reviews", to: "/trainer/reviews", icon: Star },
    ],
  },
];

const TRAINER_MOBILE_BOTTOM_NAV = [
  { label: "Dashboard", to: "/trainer/dashboard", icon: LayoutDashboard },
  { label: "Schedule", to: "/trainer/calendar", icon: CalendarDays },
  { label: "Clients", to: "/trainer/customers", icon: Users },
  { label: "Plans", to: "/trainer/lesson-plans", icon: ClipboardList },
  { label: "Messages", to: "/trainer/chat", icon: MessageSquare },
];

export default function TrainerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isSignedIn, authVerified, loading, logout } = useAuth();
  const unreadChatCount = useUnreadChatCount();
  const unreadNotificationCount = useUnreadNotificationCount();
  const [mobileOpen, setMobileOpen] = useState(false);

  // Authorization check for Trainer portal: Only allow TRAINER or MANAGER/ADMIN
  useEffect(() => {
    if (!loading) {
      if (!isSignedIn) {
        if (typeof window !== "undefined" && !window.location.pathname.startsWith("/portal/login") && !window.location.pathname.startsWith("/login")) {
          router.push("/portal/login");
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

        // If trainer is pending approval or rejected:
        // Only allow viewing their profile (/trainer/profile)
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
  const isAuthorizedTrainerPortal =
    isSignedIn && authVerified && (isTrainer || isAdmin);

  if (loading || !isAuthorizedTrainerPortal) {
    return (
      <div className="min-h-screen bg-[#090d14] flex items-center justify-center text-zinc-400">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-xs font-medium tracking-wider uppercase text-zinc-400">
            Checking Personal Trainer access permissions...
          </p>
        </div>
      </div>
    );
  }

  const approvalStatus = (user?.approvalStatus || "").toUpperCase();
  const isPendingTrainer = isTrainer && !isAdmin && approvalStatus !== "APPROVED";

  const navGroups = isPendingTrainer
    ? [
        {
          title: "My Profile",
          items: [
            { label: "Trainer Profile", to: "/trainer/profile", icon: UserIcon },
          ],
        },
      ]
    : TRAINER_NAV_GROUPS;

  const mobileBottomNav = isPendingTrainer
    ? [{ label: "Profile", to: "/trainer/profile", icon: UserIcon }]
    : TRAINER_MOBILE_BOTTOM_NAV;

  const displayName = user?.fullName || "Personal Trainer";
  const displayRole = isPendingTrainer ? "Pending Approval" : "Personal Trainer";
  const initials =
    displayName
      .split(" ")
      .filter(Boolean)
      .slice(-2)
      .map((w) => w[0])
      .join("")
      .toUpperCase() || "PT";

  const isChatPage =
    pathname === "/trainer/chat" || pathname.startsWith("/trainer/chat/");

  const isItemActive = (to: string) => {
    if (to === "/trainer/dashboard") {
      return pathname === "/trainer" || pathname === "/trainer/dashboard";
    }
    return pathname === to || pathname.startsWith(`${to}/`);
  };

  return (
    <div
      className={`bg-[#090d14] text-zinc-100 font-sans antialiased ${
        isChatPage ? "h-screen max-h-screen overflow-hidden flex" : "min-h-screen"
      }`}
    >
      {/* Desktop Fixed Sidebar */}
      <aside className="fixed inset-y-0 left-0 hidden w-60 flex-col border-r border-white/[0.07] bg-[#0c1017] lg:flex z-30">
        {/* Brand logo */}
        <div className="flex h-15 items-center border-b border-white/[0.07] px-5 gap-2.5">
          <Link href={isPendingTrainer ? "/trainer/profile" : "/trainer/dashboard"} className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg overflow-hidden flex items-center justify-center bg-black border border-white/10 shrink-0">
              <img
                src="/logo.png"
                alt="OmniGym Logo"
                className="w-full h-full object-cover"
              />
            </div>
            <span className="font-bold text-sm text-white tracking-wider flex items-center gap-1.5">
              OMNIGYM
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            </span>
          </Link>
        </div>

        {/* Sidebar Nav */}
        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
          {isPendingTrainer && (
            <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-lg text-xs text-amber-300">
              <div className="font-semibold flex items-center gap-1.5 text-amber-400 mb-1">
                <Clock size={13} className="shrink-0" />
                <span>Profile Pending Approval</span>
              </div>
              <p className="text-[11px] text-zinc-400 leading-relaxed">
                An administrator is reviewing your profile credentials. Client management features will unlock automatically upon approval.
              </p>
            </div>
          )}

          <nav className="flex flex-col gap-4">
            {navGroups.map((group) => (
              <div key={group.title}>
                <p className="px-2.5 pb-1.5 text-[10px] font-semibold tracking-wider text-zinc-500 uppercase">
                  {group.title}
                </p>
                <ul className="space-y-0.5">
                  {group.items.map((item) => {
                    const active = isItemActive(item.to);
                    const Icon = item.icon;
                    return (
                      <li key={item.to}>
                        <Link
                          href={item.to}
                          className={`relative flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-medium transition-colors ${
                            active
                              ? "bg-emerald-500/10 font-semibold text-emerald-400 border-l-2 border-emerald-500"
                              : "text-zinc-400 hover:bg-zinc-800/50 hover:text-zinc-200"
                          }`}
                        >
                          <Icon
                            size={15}
                            className={
                              active ? "text-emerald-400" : "text-zinc-400"
                            }
                          />
                          <span className="flex-1 truncate">{item.label}</span>
                          {item.to === "/trainer/chat" && unreadChatCount > 0 && (
                            <span
                              title={`${unreadChatCount} unread messages`}
                              className="min-w-[18px] h-4.5 px-1 bg-rose-500 text-white font-bold text-[9px] rounded-full flex items-center justify-center"
                            >
                              {unreadChatCount > 5 ? "5+" : unreadChatCount}
                            </span>
                          )}
                          {item.to === "/trainer/notifications" && unreadNotificationCount > 0 && (
                            <span
                              title={`${unreadNotificationCount} unread notifications`}
                              className="min-w-[18px] h-4.5 px-1.5 bg-rose-500 text-white font-bold text-[9px] rounded-full flex items-center justify-center shrink-0 ml-auto shadow-sm"
                            >
                              {unreadNotificationCount > 99 ? "99+" : unreadNotificationCount}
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
      <div
        className={`lg:pl-60 flex flex-col flex-1 min-w-0 ${
          isChatPage ? "h-screen max-h-screen overflow-hidden" : "min-h-screen"
        }`}
      >
        {/* Top Navbar */}
        <header className="sticky top-0 z-20 flex h-15 items-center border-b border-white/[0.07] bg-[#0c1017]/90 px-4 backdrop-blur-md md:px-6 lg:px-8">
          <div className="w-full max-w-[1536px] mx-auto flex items-center gap-3 h-full">
            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileOpen(true)}
              className="p-1.5 -ml-1 rounded-md text-zinc-400 hover:bg-zinc-800 lg:hidden flex items-center justify-center cursor-pointer"
              aria-label="Open menu"
            >
              <Menu size={18} />
            </button>

            <span className="hidden text-xs font-semibold text-zinc-300 md:inline">
              Personal Trainer Portal
            </span>

            {/* Spacer */}
            <div className="ml-auto" />

            {/* Notification Icon - Chỉ hiện badge khi có thông báo chưa đọc */}
            <Link
              href="/trainer/notifications"
              className="relative p-1.5 text-zinc-400 hover:text-zinc-200 rounded-lg hover:bg-zinc-800/50 transition-colors cursor-pointer"
              aria-label="Notifications"
              title="Notifications"
            >
              <Bell size={16} />
              {unreadNotificationCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-rose-500 text-white font-mono text-[9px] font-bold flex items-center justify-center shadow-md animate-pulse">
                  {unreadNotificationCount > 99 ? "99+" : unreadNotificationCount}
                </span>
              )}
            </Link>

            {/* User profile dropdown */}
            <div className="flex items-center gap-2 pl-2 border-l border-white/[0.08]">
              <Link
                href="/trainer/profile"
                className="flex cursor-pointer items-center gap-2 rounded-lg px-1.5 py-1 transition-colors hover:bg-zinc-800/50"
              >
                <div className="grid size-7 place-items-center rounded-full bg-emerald-500/15 text-emerald-400 text-xs font-bold border border-emerald-500/30">
                  {initials}
                </div>
                <div className="hidden text-left text-xs leading-tight sm:block">
                  <span className="block font-semibold text-zinc-200">
                    {displayName}
                  </span>
                  <span className="block text-[10px] text-zinc-500">
                    {displayRole}
                  </span>
                </div>
              </Link>
              <button
                onClick={logout}
                title="Sign out"
                className="p-1.5 text-zinc-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-md transition-colors cursor-pointer"
              >
                <LogOut size={15} />
              </button>
            </div>
          </div>
        </header>

        {/* Content View */}
        <main
          className={`flex-1 w-full ${
            isChatPage
              ? "p-2 sm:p-3 lg:p-4 overflow-hidden flex flex-col justify-start"
              : "p-4 pb-28 sm:p-5 sm:pb-28 md:p-6 md:pb-28 lg:p-8 lg:pb-10 overflow-y-auto"
          }`}
        >
          <div
            className={`w-full max-w-[1536px] mx-auto ${
              isChatPage ? "flex-1 flex flex-col min-h-0 h-full" : ""
            }`}
          >
            {children}
          </div>
        </main>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/70 backdrop-blur-xs z-40 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 w-64 bg-[#0c1017] border-r border-white/[0.08] z-50 flex flex-col transform transition-transform duration-200 ease-in-out lg:hidden ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-15 items-center justify-between border-b border-white/[0.08] px-5">
          <Link
            href={isPendingTrainer ? "/trainer/profile" : "/trainer/dashboard"}
            onClick={() => setMobileOpen(false)}
            className="flex items-center gap-2.5"
          >
            <div className="w-8 h-8 rounded-lg overflow-hidden flex items-center justify-center bg-black border border-white/10 shrink-0">
              <img
                src="/logo.png"
                alt="OmniGym Logo"
                className="w-full h-full object-cover"
              />
            </div>
            <span className="font-bold text-sm text-white tracking-wide">
              OMNIGYM
            </span>
          </Link>
          <button
            onClick={() => setMobileOpen(false)}
            className="p-1 text-zinc-400 hover:text-white"
          >
            <X size={18} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-4">
          {isPendingTrainer && (
            <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-lg text-xs text-amber-300">
              <div className="font-semibold flex items-center gap-1.5 text-amber-400 mb-1">
                <Clock size={13} className="shrink-0" />
                <span>Profile Pending Approval</span>
              </div>
              <p className="text-[11px] text-zinc-400 leading-relaxed">
                An administrator is reviewing your credentials.
              </p>
            </div>
          )}

          {navGroups.map((group) => (
            <div key={group.title}>
              <p className="px-2.5 pb-1 text-[10px] font-semibold tracking-wider text-zinc-500 uppercase">
                {group.title}
              </p>
              <ul className="space-y-0.5">
                {group.items.map((item) => {
                  const active = isItemActive(item.to);
                  const Icon = item.icon;
                  return (
                    <li key={item.to}>
                      <Link
                        href={item.to}
                        onClick={() => setMobileOpen(false)}
                        className={`flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-medium transition-colors ${
                          active
                            ? "bg-emerald-500/10 font-semibold text-emerald-400 border-l-2 border-emerald-500"
                            : "text-zinc-400 hover:bg-zinc-800 hover:text-white"
                        }`}
                      >
                        <Icon
                          size={15}
                          className={
                            active ? "text-emerald-400" : "text-zinc-400"
                          }
                        />
                        <span className="flex-1 truncate">{item.label}</span>
                        {item.to === "/trainer/chat" && unreadChatCount > 0 && (
                          <span
                            title={`${unreadChatCount} unread messages`}
                            className="min-w-[18px] h-4.5 px-1 bg-rose-500 text-white font-bold text-[9px] rounded-full flex items-center justify-center"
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
      <nav className="fixed right-0 bottom-0 left-0 z-30 flex h-14 items-center justify-around border-t border-white/[0.08] bg-[#0c1017]/95 backdrop-blur-md pb-safe lg:hidden">
        {mobileBottomNav.map((item) => {
          const active = isItemActive(item.to);
          const Icon = item.icon;
          return (
            <Link
              key={item.to}
              href={item.to}
              className={`relative flex flex-col items-center justify-center gap-0.5 py-1 text-[10px] font-medium transition-colors ${
                active
                  ? "font-semibold text-emerald-400"
                  : "text-zinc-400 hover:text-zinc-200"
              }`}
            >
              <div className="relative">
                <Icon
                  size={17}
                  className={active ? "text-emerald-400" : "text-zinc-500"}
                />
                {item.to === "/trainer/chat" && unreadChatCount > 0 && (
                  <span className="absolute -top-1 -right-2 min-w-[14px] h-[14px] px-0.5 bg-rose-500 text-white font-bold text-[8px] rounded-full flex items-center justify-center">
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
