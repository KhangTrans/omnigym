"use client";

import { useParams } from "next/navigation";

/**
 * Hook trích xuất an toàn tham số ID từ URL params trong Next.js App Router.
 * Tự động decode URI component và làm sạch các tiền tố ký tự đặc biệt.
 */
export function useRouteId(paramKey: string = "id"): string | undefined {
  const params = useParams();
  const rawId = (params?.[paramKey] as string) || undefined;
  if (!rawId) return undefined;
  return decodeURIComponent(rawId).replace(/^\$/, "");
}
