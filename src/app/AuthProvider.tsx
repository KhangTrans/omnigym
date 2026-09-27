"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";

export interface User {
  id: string | number;
  email: string;
  fullName: string;
  phone?: string | null;
  phoneNumber?: string | null;
  avatarUrl?: string | null;
  role?: string;
  roles?: string[];
  customerCode?: string | null;
  trainerCode?: string | null;
  staffCode?: string | null;
  adminCode?: string | null;
  managerCode?: string | null;
  approvalStatus?: string | null;
}

export function getRedirectPathByRole(user: User | null | undefined): string {
  if (!user) return "/login";
  const role = (user.role || "").toUpperCase();
  const roles = (user.roles || []).map((r) => r.toUpperCase());

  if (
    role === "ADMIN" ||
    role === "SYSTEM_ADMIN" ||
    role === "MANAGER" ||
    role === "STAFF" ||
    roles.includes("ADMIN") ||
    roles.includes("SYSTEM_ADMIN") ||
    roles.includes("MANAGER") ||
    roles.includes("STAFF")
  ) {
    return "/admin/dashboard";
  }
  if (role === "TRAINER" || roles.includes("TRAINER")) {
    // Nếu hồ sơ HLV đang chờ duyệt (PENDING) hoặc chưa kích hoạt, điều hướng tới xem hồ sơ cá nhân thay vì Dashboard
    const approvalStatus = (user.approvalStatus || "").toUpperCase();
    if (approvalStatus === "PENDING" || approvalStatus === "REJECTED") {
      return "/trainer/profile";
    }
    return "/trainer/dashboard";
  }
  return "/";
}

interface AuthContextType {
  user: User | null;
  isSignedIn: boolean;
  loading: boolean;
  login: (userData: User, accessToken: string, refreshToken: string) => void;
  logout: () => void;
  getAccessToken: () => string | null;
  updateUser: (partialUser: Partial<User>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isSignedIn, setIsSignedIn] = useState(false);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    // Doc trang thai tu localStorage khi khoi dong
    const storedUser = localStorage.getItem("omnigym_user");
    const storedToken = localStorage.getItem("omnigym_token");

    if (storedUser && storedToken) {
      try {
        setUser(JSON.parse(storedUser));
        setIsSignedIn(true);
      } catch (e) {
        console.error("Loi parse thong tin user tu localStorage", e);
        localStorage.removeItem("omnigym_user");
        localStorage.removeItem("omnigym_token");
        localStorage.removeItem("omnigym_refresh_token");
      }
    }
    setLoading(false);
  }, []);

  const login = (userData: User, accessToken: string, refreshToken: string) => {
    localStorage.setItem("omnigym_user", JSON.stringify(userData));
    localStorage.setItem("omnigym_token", accessToken);
    localStorage.setItem("omnigym_refresh_token", refreshToken);
    setUser(userData);
    setIsSignedIn(true);
  };

  const logout = useCallback(() => {
    localStorage.removeItem("omnigym_user");
    localStorage.removeItem("omnigym_token");
    localStorage.removeItem("omnigym_refresh_token");
    setUser(null);
    setIsSignedIn(false);
    router.push("/login");
  }, [router]);

  const updateUser = useCallback((partialUser: Partial<User>) => {
    setUser((prev) => {
      if (!prev) return null;
      const updated = { ...prev, ...partialUser };
      localStorage.setItem("omnigym_user", JSON.stringify(updated));
      return updated;
    });
  }, []);

  // Lay access token hien tai
  const getAccessToken = useCallback(() => localStorage.getItem("omnigym_token"), []);

  // Auto-refresh: Thu lam moi token truoc khi het han (sau 9 phut)
  useEffect(() => {
    if (!isSignedIn) return;

    const interval = setInterval(async () => {
      const refreshToken = localStorage.getItem("omnigym_refresh_token");
      if (!refreshToken) {
        logout();
        return;
      }

      try {
        const res = await fetch("/api/auth/refresh", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ refreshToken }),
        });

        if (!res.ok) {
          // Refresh token het han -> dang xuat
          logout();
          return;
        }

        const data = await res.json();
        localStorage.setItem("omnigym_token", data.accessToken);
        localStorage.setItem("omnigym_refresh_token", data.refreshToken);
      } catch {
        console.error("Loi khi lam moi token");
      }
    }, 9 * 60 * 1000); // 9 phut (truoc khi access token het han sau 10 phut)

    return () => clearInterval(interval);
  }, [isSignedIn, logout]);

  return (
    <AuthContext.Provider value={{ user, isSignedIn, loading, login, logout, getAccessToken, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
