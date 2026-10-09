"use client";

import React from "react";
import { SWRConfig } from "swr";
import { api } from "@/lib/api-client";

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
  return (
    <SWRConfig
      value={{
        fetcher: defaultFetcher,
        revalidateOnFocus: false, // Tránh refetch không cần thiết khi người dùng chuyển qua tab khác
        revalidateIfStale: true, // Tự động cập nhật ngầm nếu dữ liệu đã cũ
        dedupingInterval: 60000, // Giữ dữ liệu trong 60 giây không gọi trùng lặp
        keepPreviousData: true, // Giữ lại dữ liệu trang cũ trong lúc tải trang mới (tránh giật lag UI)
        errorRetryCount: 2,
      }}
    >
      {children}
    </SWRConfig>
  );
}
