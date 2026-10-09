"use client";

import React from "react";
import { SWRConfig } from "swr";
import { api } from "@/lib/api-client";
import { useAuth } from "@/app/AuthProvider";

const defaultFetcher = async (resource: any) => {
  if (typeof resource === "string") {
    return api.get(resource);
  }
  if (Array.isArray(resource)) {
    const [url, params] = resource;
    return api.get(url, { params });
  }
  return resource;
};

export function SWRProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  // Mỗi user hoặc khách có một sessionKey độc lập. Khi đăng xuất hoặc đổi tài khoản, SWR cache được reset hoàn toàn!
  const sessionKey = user?.id ? `auth-session-${user.id}` : "guest-session";

  return (
    <SWRConfig
      key={sessionKey}
      value={{
        provider: () => new Map(), // Tạo mới bộ nhớ đệm riêng cho từng phiên/tài khoản
        fetcher: defaultFetcher,
        revalidateOnFocus: true, // Tự động refetch làm mới khi người dùng quay lại tab
        revalidateIfStale: true, // Luôn revalidate khi component mount
        dedupingInterval: 2000, // 2s tiêu chuẩn SWR (thay vì 60s gây nghẽn dữ liệu khi đổi vai trò)
        keepPreviousData: false, // Không giữ lại dữ liệu của phiên trước để tránh hiển thị sai lệch khi đổi tài khoản
        errorRetryCount: 2,
      }}
    >
      {children}
    </SWRConfig>
  );
}
