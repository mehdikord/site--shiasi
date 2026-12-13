import "server-only";
import { formatDayMonth, formatWeekday, tehranDateKey } from "@/lib/jalali";
import { db } from "./db";
import { readSettingsUncached } from "./settings";

export type BookingDay = { key: string; weekday: string; date: string; slots: { time: string; taken: boolean }[] };
export type BookingAvailability = { enabled: boolean; days: BookingDay[] };

const DAY_MS = 86_400_000;

/** Noon UTC of a Tehran calendar day — safe anchor for weekday/format maths. */
const anchor = (key: string) => new Date(`${key}T12:00:00Z`);
/** The value stored in the DATE column for a Tehran calendar day. */
export const bookingDateValue = (key: string) => new Date(`${key}T00:00:00Z`);

/**
 * Bookable days (from tomorrow, Tehran time) according to the booking settings,
 * with the slots already held by pending/confirmed bookings marked as taken.
 * Request-time only (reads the clock and live bookings).
 */
export async function getBookingAvailability(): Promise<BookingAvailability> {
  const { booking } = await readSettingsUncached();
  if (!booking.enabled) return { enabled: false, days: [] };

  const todayKey = tehranDateKey(new Date());
  const keys: string[] = [];
  for (let i = 1; keys.length < booking.daysAhead && i <= 90; i++) {
    const d = new Date(anchor(todayKey).getTime() + i * DAY_MS);
    if (!booking.closedWeekdays.includes(d.getUTCDay())) keys.push(d.toISOString().slice(0, 10));
  }
  if (!keys.length) return { enabled: true, days: [] };

  const taken = await db.booking.findMany({
    where: { bookingDate: { in: keys.map(bookingDateValue) }, status: { in: ["pending", "confirmed"] } },
    select: { bookingDate: true, bookingTime: true },
  });
  const takenSet = new Set(taken.map((b) => `${b.bookingDate.toISOString().slice(0, 10)} ${b.bookingTime}`));
  const slots = [...booking.slots].sort();

  return {
    enabled: true,
    days: keys.map((key) => ({
      key,
      weekday: formatWeekday(anchor(key)),
      date: formatDayMonth(anchor(key)),
      slots: slots.map((time) => ({ time, taken: takenSet.has(`${key} ${time}`) })),
    })),
  };
}
