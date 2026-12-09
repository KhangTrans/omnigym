"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { mutate } from "swr";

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
  const allRoles = Array.from(new Set([role, ...roles]));

  const isAdminOrManager =
    allRoles.includes("ADMIN") ||
    allRoles.includes("SYSTEM_ADMIN") ||
    allRoles.includes("MANAGER");

  const isStaff = allRoles.includes("STAFF");

  // Quan tri vien, Quan ly hoac Nhan vien le tan (STAFF) deu chuyen vao Dashboard tuong ung
  if (isAdminOrManager || isStaff) {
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

// Helper parse exp từ JWT token (không cần thư viện ngoài)
export function parseJwtExp(token: string): number | null {
  try {
    const parts = token.split(".");
    if (parts.length < 2) return null;
    const base64Url = parts[1];
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split("")
        .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
        .join("")
    );
    const parsed = JSON.parse(jsonPayload);
    return typeof parsed.exp === "number" ? parsed.exp : null;
  } catch {
    return null;
  }
}

// Singleton Promise giúp gộp mọi yêu cầu refresh token đồng thời, tránh race condition đa luồng/đa tab
let activeRefreshPromise: Promise<string | null> | null = null;

export async function refreshTokens(): Promise<string | null> {
  if (typeof window === "undefined") return null;
  if (activeRefreshPromise) return activeRefreshPromise;

  activeRefreshPromise = (async () => {
    try {
      const res = await fetch("/api/auth/refresh", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });

      if (!res.ok) {
        // Chỉ khi mã 401 hoặc 403: Refresh token không hợp lệ hoặc đã hết hạn -> xóa session & thông báo auth expired
        if (res.status === 401 || res.status === 403) {
          localStorage.removeItem("omnigym_token");
          localStorage.removeItem("omnigym_refresh_token");
          localStorage.removeItem("omnigym_user");
          if (typeof window !== "undefined" && !window.location.pathname.startsWith("/login")) {
            window.dispatchEvent(new CustomEvent("omnigym:auth_expired"));
          }
        }
        return null;
      }

      const data = await res.json().catch(() => ({}));
      return (data.accessToken as string) || "cookie-session";
    } catch (err) {
      console.error("Lỗi khi làm mới token:", err);
      return null;
    } finally {
      activeRefreshPromise = null;
    }
  })();

  return activeRefreshPromise;
}

// Hàm authFetch tự động gửi HttpOnly Cookie và tự động Refresh Token nếu gặp lỗi 401
export async function authFetch(
  input: RequestInfo | URL,
  init?: RequestInit
): Promise<Response> {
  const headers = new Headers(init?.headers);
  let res = await fetch(input, { ...init, credentials: "include", headers });

  // Nếu nhận mã 401 Unauthorized -> âm thầm thử refresh token qua HttpOnly cookie và gửi lại request 1 lần
  if (res.status === 401) {
    const refreshed = await refreshTokens();
    if (refreshed) {
      res = await fetch(input, {
        ...init,
        credentials: "include",
        headers: new Headers(init?.headers),
      });
    }
  }

  return res;
}

interface AuthContextType {
  user: User | null;
  isSignedIn: boolean;
  authVerified: boolean;
  loading: boolean;
  login: (userData: User, _accessToken?: string, _refreshToken?: string) => void;
  logout: (options?: { isExpired?: boolean } | boolean | React.MouseEvent) => void;
  getAccessToken: () => string | null;
  updateUser: (partialUser: Partial<User>) => void;
  authFetch: (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>;
  refreshTokens: () => Promise<string | null>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

function unwrapProfile(data: unknown): User | null {
  if (!data || typeof data !== "object") return null;
  const record = data as { profile?: unknown; id?: unknown };
  const candidate = (record.profile && typeof record.profile === "object"
    ? record.profile
    : record) as User;
  return candidate && candidate.id ? candidate : null;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isSignedIn, setIsSignedIn] = useState(false);
  const [authVerified, setAuthVerified] = useState(false);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  const logout = useCallback((options?: { isExpired?: boolean } | boolean | React.MouseEvent) => {
    const isExpired =
      typeof options === "boolean"
        ? options
        : options && typeof options === "object" && "isExpired" in options
        ? Boolean((options as { isExpired?: boolean }).isExpired)
        : false;

    if (typeof window !== "undefined") {
      fetch("/api/auth/logout", {
        method: "POST",
        credentials: "include",
      }).catch(() => {
        // ignore
      });
    }

    localStorage.removeItem("omnigym_user");
    localStorage.removeItem("omnigym_token");
    localStorage.removeItem("omnigym_refresh_token");
    if (typeof window !== "undefined") {
      try {
        for (let i = sessionStorage.length - 1; i >= 0; i--) {
          const key = sessionStorage.key(i);
          if (key && key.startsWith("omnigym_onboarding_dismissed_")) {
            sessionStorage.removeItem(key);
          }
        }
      } catch {
        // ignore
      }
    }
    setUser(null);
    setIsSignedIn(false);
    setAuthVerified(false);

    // Xóa toàn bộ bộ nhớ đệm SWR để tránh rò rỉ dữ liệu giữa các tài khoản khác nhau
    if (typeof window !== "undefined") {
      try {
        mutate(() => true, undefined, { revalidate: false });
      } catch {
        // ignore
      }
    }

    if (typeof window !== "undefined" && window.location.pathname.startsWith("/login")) {
      return; // Đã đang ở trang login, không điều hướng lặp lại
    }

    router.push(isExpired ? "/login?session_expired=true" : "/login");
    router.refresh();
  }, [router]);

  // Lắng nghe sự kiện storage để đồng bộ trạng thái đăng nhập giữa các Tab
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === "omnigym_user") {
        if (e.newValue) {
          // Không tin tưởng dữ liệu localStorage bị chỉnh sửa; xác thực lại từ server
          setAuthVerified(false);
          authFetch("/api/auth/profile")
            .then(async (res) => {
              if (res.ok) {
                const raw = await res.json().catch(() => null);
                const profile = unwrapProfile(raw);
                if (profile) {
                  localStorage.setItem("omnigym_user", JSON.stringify(profile));
                  setUser(profile);
                  setIsSignedIn(true);
                  setAuthVerified(true);
                }
              } else if (res.status === 401 || res.status === 403) {
                localStorage.removeItem("omnigym_user");
                setUser(null);
                setIsSignedIn(false);
                setAuthVerified(false);
              }
            })
            .catch(() => {
              // ignore
            });
        } else {
          setUser(null);
          setIsSignedIn(false);
          setAuthVerified(false);
        }
      }
    };
    window.addEventListener("storage", handleStorageChange);
    return () => {
      window.removeEventListener("storage", handleStorageChange);
    };
  }, []);

  // Lắng nghe sự kiện phiên đăng nhập hết hạn từ api-client hoặc refreshTokens
  useEffect(() => {
    const handleAuthExpired = () => {
      logout(true);
    };
    window.addEventListener("omnigym:auth_expired", handleAuthExpired);
    return () => {
      window.removeEventListener("omnigym:auth_expired", handleAuthExpired);
    };
  }, [logout]);

  useEffect(() => {
    // Dọn dẹp token cũ nếu còn sót trong localStorage (migration sang HttpOnly cookie)
    localStorage.removeItem("omnigym_token");
    localStorage.removeItem("omnigym_refresh_token");

    const storedUser = localStorage.getItem("omnigym_user");
    if (!storedUser) {
      setLoading(false);
      return;
    }

    let cancelled = false;
    try {
      const parsedUser = JSON.parse(storedUser);
      setUser(parsedUser);
      setIsSignedIn(true);

      // Xác thực lại phiên HttpOnly cookie với backend
      authFetch("/api/auth/profile")
        .then(async (res) => {
          if (cancelled) return;
          if (res.ok) {
            const raw = await res.json().catch(() => null);
            const profile = unwrapProfile(raw);
            if (profile) {
              localStorage.setItem("omnigym_user", JSON.stringify(profile));
              setUser(profile);
              setIsSignedIn(true);
              setAuthVerified(true);
            }
          } else if (res.status === 401 || res.status === 403) {
            localStorage.removeItem("omnigym_user");
            setUser(null);
            setIsSignedIn(false);
            setAuthVerified(false);
            if (typeof window !== "undefined" && !window.location.pathname.startsWith("/login")) {
              router.push("/login?session_expired=true");
            }
          }
        })
        .catch(() => {
          // Backend có thể đang khởi động lại -> giữ trạng thái tạm thời
        })
        .finally(() => {
          if (!cancelled) setLoading(false);
        });
    } catch (e) {
      console.error("Lỗi parse thông tin user từ localStorage", e);
      localStorage.removeItem("omnigym_user");
      setLoading(false);
    }

    return () => {
      cancelled = true;
    };
  }, [router]);

  const login = (userData: User, _accessToken?: string, _refreshToken?: string) => {
    localStorage.removeItem("omnigym_token");
    localStorage.removeItem("omnigym_refresh_token");
    localStorage.setItem("omnigym_user", JSON.stringify(userData));
    setUser(userData);
    setIsSignedIn(true);
    setAuthVerified(true);

    // Xóa bộ nhớ đệm SWR từ phiên người dùng cũ để nạp mới hoàn toàn
    if (typeof window !== "undefined") {
      try {
        mutate(() => true, undefined, { revalidate: false });
      } catch {
        // ignore
      }
    }
  };

  const updateUser = useCallback((partialUser: Partial<User>) => {
    setUser((prev) => {
      if (!prev) return null;
      const updated = { ...prev, ...partialUser };
      localStorage.setItem("omnigym_user", JSON.stringify(updated));
      return updated;
    });
  }, []);

  // Token được bảo vệ trong HttpOnly cookie, không expose ra JS
  const getAccessToken = useCallback(() => null, []);

  // Chủ động làm mới HttpOnly cookie định kỳ (8 phút/lần) và khi quay lại tab
  useEffect(() => {
    if (!isSignedIn) return;

    const REFRESH_INTERVAL_MS = 8 * 60 * 1000;
    const interval = setInterval(() => {
      refreshTokens();
    }, REFRESH_INTERVAL_MS);

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        refreshTokens();
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [isSignedIn]);

  return (
    <AuthContext.Provider
      value={{
        user,
        isSignedIn,
        authVerified,
        loading,
        login,
        logout,
        getAccessToken,
        updateUser,
        authFetch,
        refreshTokens,
      }}
    >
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
