"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../AuthProvider";
import { GymLoader } from "@/components/ui/gym-loader";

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

      router.replace("/admin/dashboard");
    }
  }, [user, loading, isSignedIn, router]);

  return (
    <div className="min-h-[400px] flex items-center justify-center text-zinc-400">
      <GymLoader size="lg" label="Redirecting..." />
    </div>
  );
}
