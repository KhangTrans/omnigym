"use client";

import { useParams } from "next/navigation";

/** Hook lấy ID từ URL params trong Next.js App Router */
export const useId = () => {
  const params = useParams();
  const rawId = (params?.id as string) || undefined;
  if (!rawId) return undefined;
  return decodeURIComponent(rawId).replace(/^\$/, "");
};
