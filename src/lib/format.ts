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
  return `${new Intl.NumberFormat("en-US").format(num)} VND`;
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
  return new Intl.NumberFormat("en-US").format(num);
}

export function formatDate(
  value: Date | string | null | undefined,
  fallback = "-"
): string {
  if (!value) return fallback;
  const d = typeof value === "string" ? new Date(value) : value;
  if (isNaN(d.getTime())) return fallback;
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
}

export function formatTime(
  value: Date | string | null | undefined,
  fallback = "-"
): string {
  if (!value) return fallback;
  const d = typeof value === "string" ? new Date(value) : value;
  if (isNaN(d.getTime())) return fallback;
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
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
