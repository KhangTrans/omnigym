/** Formatting helpers for OmniGym (Single Source of Truth) */

function pad(n: number): string {
  return n.toString().padStart(2, "0");
}

export function formatCurrency(
  value: number | string | null | undefined,
  fallback = "0 VND"
): string {
  if (value === null || value === undefined || value === "") return fallback;
  const num = typeof value === "string" ? Number(value) : value;
  if (isNaN(num)) return fallback;
  return `${new Intl.NumberFormat("vi-VN").format(num)} VND`;
}

/** Alias for formatCurrency to maintain backward compatibility */
export const formatVND = formatCurrency;

export function formatNumber(
  value: number | string | null | undefined,
  fallback = "0"
): string {
  if (value === null || value === undefined || value === "") return fallback;
  const num = typeof value === "string" ? Number(value) : value;
  if (isNaN(num)) return fallback;
  return new Intl.NumberFormat("vi-VN").format(num);
}

export const GYM_TIMEZONE = "Asia/Ho_Chi_Minh";

export function formatDate(
  value: Date | string | null | undefined,
  fallback = "-"
): string {
  if (!value) return fallback;
  const d = typeof value === "string" ? new Date(value) : value;
  if (isNaN(d.getTime())) return fallback;
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: GYM_TIMEZONE,
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(d);
}

export function formatTime(
  value: Date | string | null | undefined,
  fallback = "-"
): string {
  if (!value) return fallback;
  const d = typeof value === "string" ? new Date(value) : value;
  if (isNaN(d.getTime())) return fallback;
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: GYM_TIMEZONE,
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(d);
}

export function formatDateTime(
  value: Date | string | null | undefined,
  fallback = "-"
): string {
  if (!value) return fallback;
  const d = typeof value === "string" ? new Date(value) : value;
  if (isNaN(d.getTime())) return fallback;
  return `${formatDate(d)} ${formatTime(d)}`;
}
