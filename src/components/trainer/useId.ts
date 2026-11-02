"use client";

import { useRouteId } from "@/hooks/useRouteId";

/**
 * Re-export wrapper tương thích ngược cho các component Trainer.
 * Gợi ý: Hãy import trực tiếp `useRouteId` từ `@/hooks/useRouteId`.
 */
export const useId = () => useRouteId("id");
