"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { useRouter } from "next/navigation";

interface User {
  id: number;
  email: string;
  fullName: string;
  phoneNumber?: string;
}

interface AuthContextType {
  user: User | null;
  isSignedIn: boolean;
  loading: boolean;
  login: (userData: User, token: string) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isSignedIn, setIsSignedIn] = useState(false);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    // Đọc trạng thái từ localStorage khi khởi động
    const storedUser = localStorage.getItem("omnigym_user");
    const storedToken = localStorage.getItem("omnigym_token");

    if (storedUser && storedToken) {
      try {
        setUser(JSON.parse(storedUser));
        setIsSignedIn(true);
      } catch (e) {
        console.error("Lỗi parse thông tin user từ localStorage", e);
        // Clear rác nếu bị lỗi
        localStorage.removeItem("omnigym_user");
        localStorage.removeItem("omnigym_token");
      }
    }
    setLoading(false);
  }, []);

  const login = (userData: User, token: string) => {
    localStorage.setItem("omnigym_user", JSON.stringify(userData));
    localStorage.setItem("omnigym_token", token);
    setUser(userData);
    setIsSignedIn(true);
  };

  const logout = () => {
    localStorage.removeItem("omnigym_user");
    localStorage.removeItem("omnigym_token");
    setUser(null);
    setIsSignedIn(false);
    router.push("/login");
  };

  return (
    <AuthContext.Provider value={{ user, isSignedIn, loading, login, logout }}>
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
