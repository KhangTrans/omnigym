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
      const refreshToken = localStorage.getItem("omnigym_refresh_token");
      if (!refreshToken) {
        return null;
      }

      const res = await fetch("/api/auth/refresh", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refreshToken }),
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

      const data = await res.json();
      if (data.accessToken) {
        localStorage.setItem("omnigym_token", data.accessToken);
        if (data.refreshToken) {
          localStorage.setItem("omnigym_refresh_token", data.refreshToken);
        }
        return data.accessToken as string;
      }
      return null;
    } catch (err) {
      console.error("Lỗi khi làm mới token:", err);
      return null;
    } finally {
      activeRefreshPromise = null;
    }
  })();

  return activeRefreshPromise;
}

// Hàm authFetch tự động gắn Authorization Header và tự động Refresh Token nếu gặp lỗi 401
export async function authFetch(
  input: RequestInfo | URL,
  init?: RequestInit
): Promise<Response> {
  let token =
    typeof window !== "undefined"
      ? localStorage.getItem("omnigym_token") ||
        localStorage.getItem("accessToken") ||
        localStorage.getItem("token")
      : null;

  // Nếu token còn dưới 30 giây hoặc đã hết hạn, chủ động refresh trước
  if (token) {
    const exp = parseJwtExp(token);
    if (exp && exp * 1000 - Date.now() < 30 * 1000) {
      const refreshed = await refreshTokens();
      if (refreshed) {
        token = refreshed;
      }
    }
  }

  const headers = new Headers(init?.headers);
  if (token && !headers.has("Authorization")) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  let res = await fetch(input, { ...init, headers });

  // Nếu nhận mã 401 Unauthorized -> âm thầm thử refresh token và gửi lại request 1 lần
  if (res.status === 401) {
    // Kiểm tra xem token trong localStorage có vừa được request song song khác làm mới chưa
    const latestToken =
      typeof window !== "undefined"
        ? localStorage.getItem("omnigym_token")
        : null;

    let newToken: string | null = null;
    if (latestToken && latestToken !== token) {
      // Đã có request song song làm mới thành công -> dùng luôn latestToken
      newToken = latestToken;
    } else {
      newToken = await refreshTokens();
    }

    if (newToken) {
      const retryHeaders = new Headers(init?.headers);
      retryHeaders.set("Authorization", `Bearer ${newToken}`);
      res = await fetch(input, { ...init, headers: retryHeaders });
    }
  }

  return res;
}

interface AuthContextType {
  user: User | null;
  isSignedIn: boolean;
  loading: boolean;
  login: (userData: User, accessToken: string, refreshToken: string) => void;
  logout: (options?: { isExpired?: boolean } | boolean | React.MouseEvent) => void;
  getAccessToken: () => string | null;
  updateUser: (partialUser: Partial<User>) => void;
  authFetch: (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>;
  refreshTokens: () => Promise<string | null>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isSignedIn, setIsSignedIn] = useState(false);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  const logout = useCallback((options?: { isExpired?: boolean } | boolean | React.MouseEvent) => {
    const isExpired =
      typeof options === "boolean"
        ? options
        : options && typeof options === "object" && "isExpired" in options
        ? Boolean((options as { isExpired?: boolean }).isExpired)
        : false;

    localStorage.removeItem("omnigym_user");
    localStorage.removeItem("omnigym_token");
    localStorage.removeItem("omnigym_refresh_token");
    setUser(null);
    setIsSignedIn(false);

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
      if (e.key === "omnigym_user" && e.newValue) {
        try {
          const updatedUser = JSON.parse(e.newValue);
          setUser(updatedUser);
          setIsSignedIn(true);
        } catch {
          // ignore
        }
      } else if (e.key === "omnigym_token" && !e.newValue) {
        setUser(null);
        setIsSignedIn(false);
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
    // Đọc trạng thái từ localStorage khi khởi động
    const storedUser = localStorage.getItem("omnigym_user");
    const storedToken = localStorage.getItem("omnigym_token");

    if (storedUser && storedToken) {
      try {
        const parsedUser = JSON.parse(storedUser);
        const exp = parseJwtExp(storedToken);

        // Nếu access token đã hết hạn khi mở trang, chủ động refresh ngay lập tức
        if (exp && exp * 1000 <= Date.now()) {
          refreshTokens().then((newToken) => {
            if (newToken) {
              setUser(parsedUser);
              setIsSignedIn(true);
            } else {
              // Chỉ logout nếu refresh token thực sự bị từ chối 401/403 (đã bị xóa khỏi localStorage)
              const hasRefreshToken = localStorage.getItem("omnigym_refresh_token");
              if (!hasRefreshToken) {
                localStorage.removeItem("omnigym_user");
                localStorage.removeItem("omnigym_token");
                setUser(null);
                setIsSignedIn(false);
                if (typeof window !== "undefined" && !window.location.pathname.startsWith("/login")) {
                  router.push("/login?session_expired=true");
                }
              } else {
                // Backend có thể đang khởi động lại -> vẫn giữ phiên để request tiếp theo tự retry refresh
                setUser(parsedUser);
                setIsSignedIn(true);
              }
            }
            setLoading(false);
          });
          return;
        }

        setUser(parsedUser);
        setIsSignedIn(true);
      } catch (e) {
        console.error("Lỗi parse thông tin user từ localStorage", e);
        localStorage.removeItem("omnigym_user");
        localStorage.removeItem("omnigym_token");
        localStorage.removeItem("omnigym_refresh_token");
      }
    }
    setLoading(false);
  }, [logout, router]);

  const login = (userData: User, accessToken: string, refreshToken: string) => {
    localStorage.setItem("omnigym_user", JSON.stringify(userData));
    localStorage.setItem("omnigym_token", accessToken);
    localStorage.setItem("omnigym_refresh_token", refreshToken);
    setUser(userData);
    setIsSignedIn(true);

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

  // Lấy access token hiện tại
  const getAccessToken = useCallback(() => localStorage.getItem("omnigym_token"), []);

  // Quản lý chu kỳ làm mới token thông minh dựa trên exp của JWT
  useEffect(() => {
    if (!isSignedIn) return;

    let timer: NodeJS.Timeout | null = null;

    const scheduleNextRefresh = () => {
      if (timer) clearTimeout(timer);
      const token = localStorage.getItem("omnigym_token");
      if (!token) return;

      const exp = parseJwtExp(token);
      if (!exp) return;

      const timeUntilExpiry = exp * 1000 - Date.now();
      // Lên lịch làm mới trước khi token hết hạn 60 giây (hoặc ngay lập tức nếu đã sắp hết)
      const delay = Math.max(0, timeUntilExpiry - 60 * 1000);

      timer = setTimeout(async () => {
        const newToken = await refreshTokens();
        if (newToken) {
          scheduleNextRefresh();
        } else {
          // Chỉ logout nếu refresh token thực sự bị từ chối 401/403
          const hasRefreshToken = localStorage.getItem("omnigym_refresh_token");
          if (!hasRefreshToken) {
            logout(true);
          } else {
            // Server có thể đang khởi động lại hoặc mạng tạm gián đoạn -> thử lại sau 15 giây
            timer = setTimeout(scheduleNextRefresh, 15000);
          }
        }
      }, delay);
    };

    scheduleNextRefresh();

    // Khi người dùng quay lại tab (sau khi thu nhỏ hoặc sang tab khác)
    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        const token = localStorage.getItem("omnigym_token");
        if (token) {
          const exp = parseJwtExp(token);
          // Nếu token hết hạn hoặc còn dưới 2 phút -> refresh ngay
          if (exp && exp * 1000 - Date.now() < 2 * 60 * 1000) {
            refreshTokens().then((newToken) => {
              if (newToken) {
                scheduleNextRefresh();
              } else {
                const hasRefreshToken = localStorage.getItem("omnigym_refresh_token");
                if (!hasRefreshToken) {
                  logout(true);
                }
              }
            });
          }
        }
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("focus", handleVisibilityChange);

    return () => {
      if (timer) clearTimeout(timer);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("focus", handleVisibilityChange);
    };
  }, [isSignedIn, logout]);

  return (
    <AuthContext.Provider
      value={{
        user,
        isSignedIn,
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
