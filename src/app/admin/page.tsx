"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../AuthProvider";

export default function AdminIndexPage() {
  const router = useRouter();
  const { user, loading, isSignedIn } = useAuth();

  useEffect(() => {
    if (!loading) {
      if (!isSignedIn) {
        router.replace("/login");
        return;
      }
      const role = (user?.role || "").toUpperCase();
      const roles = (user?.roles || []).map((r) => r.toUpperCase());
      const allRoles = Array.from(new Set([role, ...roles]));

      const isStaffOnly =
        allRoles.includes("STAFF") &&
        !allRoles.includes("ADMIN") &&
        !allRoles.includes("SYSTEM_ADMIN") &&
        !allRoles.includes("MANAGER");

      if (isStaffOnly) {
        router.replace("/admin/check-in");
      } else {
        router.replace("/admin/dashboard");
      }
    }
  }, [user, loading, isSignedIn, router]);

  return (
    <div className="min-h-[400px] flex items-center justify-center text-zinc-400">
      <div className="flex flex-col items-center gap-3">
        <div className="w-8 h-8 border-2 border-emerald-500/40 border-t-emerald-500 rounded-full animate-spin" />
        <p className="text-xs font-medium tracking-wide text-zinc-400">Đang chuyển hướng...</p>
      </div>
    </div>
  );
}
