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

const HCM_OFFSET_MS = 7 * 60 * 60 * 1000;

function toHcmShiftedDate(value: Date | string = new Date()): Date | null {
  const d = typeof value === "string" ? new Date(value) : value;
  if (isNaN(d.getTime())) return null;
  return new Date(d.getTime() + HCM_OFFSET_MS);
}

/** Return YYYY-MM-DD in Asia/Ho_Chi_Minh timezone */
export function getGymYMD(value: Date | string | null | undefined = new Date()): string {
  if (!value) return "";
  const shifted = toHcmShiftedDate(value);
  if (!shifted) return "";
  const y = shifted.getUTCFullYear();
  const m = pad(shifted.getUTCMonth() + 1);
  const day = pad(shifted.getUTCDate());
  return `${y}-${m}-${day}`;
}

/** Return JS day of week (0 = Sunday .. 6 = Saturday) in Asia/Ho_Chi_Minh */
export function getGymJsDay(value: Date | string = new Date()): number {
  const shifted = toHcmShiftedDate(value);
  return shifted ? shifted.getUTCDay() : 0;
}

/** Return OmniGym day of week (2 = Monday .. 8 = Sunday) in Asia/Ho_Chi_Minh */
export function getGymOmniDay(value: Date | string = new Date()): number {
  const jsDay = getGymJsDay(value);
  return jsDay === 0 ? 8 : jsDay + 1;
}

/** Return minutes since midnight (0..1439) in Asia/Ho_Chi_Minh */
export function getGymMinutesOfDay(value: Date | string = new Date()): number {
  const shifted = toHcmShiftedDate(value);
  if (!shifted) return 0;
  return shifted.getUTCHours() * 60 + shifted.getUTCMinutes();
}

/** Return Date at 00:00:00.000+07:00 for the given date in Asia/Ho_Chi_Minh */
export function getGymStartOfDay(value: Date | string = new Date()): Date {
  const ymd = getGymYMD(value);
  return new Date(`${ymd}T00:00:00.000+07:00`);
}

/** Return Date at 23:59:59.999+07:00 for the given date in Asia/Ho_Chi_Minh */
export function getGymEndOfDay(value: Date | string = new Date()): Date {
  const ymd = getGymYMD(value);
  return new Date(`${ymd}T23:59:59.999+07:00`);
}

/** Return Monday (00:00:00+07:00) of the week containing the given date in Asia/Ho_Chi_Minh */
export function getGymMonday(value: Date | string = new Date()): Date {
  const start = getGymStartOfDay(value);
  const jsDay = getGymJsDay(start);
  const diffToMonday = jsDay === 0 ? -6 : 1 - jsDay;
  return new Date(start.getTime() + diffToMonday * 24 * 60 * 60 * 1000);
}

/** Pure calendar arithmetic: add days to a YYYY-MM-DD string */
export function addDaysYMD(ymd: string, days: number): string {
  const d = new Date(`${ymd}T00:00:00.000Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

