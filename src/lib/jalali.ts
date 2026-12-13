/**
 * Jalali (Solar Hijri) display helpers built on Intl — dates are always stored
 * as Gregorian UTC in the database and only converted for display.
 */
const TZ = "Asia/Tehran";

const fmt = (opts: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("fa-IR-u-ca-persian", { timeZone: TZ, ...opts });

const dateLong = fmt({ day: "numeric", month: "long", year: "numeric" });
const dateShort = fmt({ day: "2-digit", month: "2-digit", year: "numeric" });
const dateTime = fmt({ day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit", hour12: false });
const weekdayFmt = fmt({ weekday: "long" });
const dayMonth = fmt({ day: "numeric", month: "long" });

type DateLike = Date | string | number | null | undefined;

function toDate(v: DateLike): Date | null {
  if (v === null || v === undefined || v === "") return null;
  const d = v instanceof Date ? v : new Date(v);
  return Number.isNaN(d.getTime()) ? null : d;
}

/** ۲ آذر ۱۴۰۵ */
export function formatJalali(v: DateLike, fallback = "—"): string {
  const d = toDate(v);
  return d ? dateLong.format(d) : fallback;
}

/** ۱۴۰۵/۰۹/۰۲ */
export function formatJalaliShort(v: DateLike, fallback = "—"): string {
  const d = toDate(v);
  return d ? dateShort.format(d) : fallback;
}

/** ۲ آذر ۱۴۰۵، ۱۴:۳۰ */
export function formatJalaliDateTime(v: DateLike, fallback = "—"): string {
  const d = toDate(v);
  return d ? dateTime.format(d) : fallback;
}

export function formatWeekday(v: DateLike): string {
  const d = toDate(v);
  return d ? weekdayFmt.format(d) : "";
}

export function formatDayMonth(v: DateLike): string {
  const d = toDate(v);
  return d ? dayMonth.format(d) : "";
}

const rtf = new Intl.RelativeTimeFormat("fa-IR", { numeric: "auto" });

/** "۵ دقیقه پیش" */
export function formatRelative(v: DateLike): string {
  const d = toDate(v);
  if (!d) return "—";
  const diff = (d.getTime() - Date.now()) / 1000;
  const abs = Math.abs(diff);
  if (abs < 60) return rtf.format(Math.round(diff), "second");
  if (abs < 3600) return rtf.format(Math.round(diff / 60), "minute");
  if (abs < 86400) return rtf.format(Math.round(diff / 3600), "hour");
  if (abs < 86400 * 30) return rtf.format(Math.round(diff / 86400), "day");
  return formatJalali(d);
}

/** YYYY-MM-DD of a date in the Tehran time zone (used for booking days). */
export function tehranDateKey(v: Date): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" }).format(v);
}
