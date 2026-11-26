"use client";

import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../AuthProvider";

export default function ManagerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const { user, isSignedIn, authVerified, loading } = useAuth();

  const userRole = (user?.role || "").toUpperCase();
  const userRoles = (user?.roles || []).map((r) => r.toUpperCase());
  const allUserRoles = Array.from(new Set([userRole, ...userRoles]));

  const isManagerOrAdmin =
    allUserRoles.includes("ADMIN") ||
    allUserRoles.includes("SYSTEM_ADMIN") ||
    allUserRoles.includes("MANAGER");

  useEffect(() => {
    if (!loading) {
      if (!isSignedIn) {
        router.push("/portal/login");
      } else if (!isManagerOrAdmin) {
        if (allUserRoles.includes("STAFF")) {
          router.replace("/admin/dashboard");
        } else if (allUserRoles.includes("TRAINER")) {
          router.replace("/trainer/dashboard");
        } else {
          router.replace("/");
        }
      }
    }
  }, [loading, isSignedIn, isManagerOrAdmin, router, allUserRoles]);

  if (loading || !isSignedIn || !authVerified || !isManagerOrAdmin) {
    return (
      <div className="min-h-screen bg-[#090d14] flex items-center justify-center text-zinc-400">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-emerald-500/40 border-t-emerald-500 rounded-full animate-spin" />
          <p className="text-xs font-medium tracking-wide text-zinc-400">
            Verifying Manager access permissions...
          </p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
