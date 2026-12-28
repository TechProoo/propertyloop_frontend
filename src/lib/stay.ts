import type { ShortletBookingStatus } from "../api/types";

// Shortlet dates are plain calendar days, "2026-12-29". They are never turned
// into a moment in time: midnight in Lagos is the evening before in UTC, which
// would book the wrong night.

export const MAX_NIGHTS = 90;
export const MAX_GUESTS = 10;
/** Matches the server, which works out the final price. */
const SERVICE_FEE = 0.1;
const DAY = 86_400_000;

export type TakenStay = { checkIn: string; checkOut: string };

const two = (n: number) => String(n).padStart(2, "0");
const utc = (key: string) => Date.parse(`${key.slice(0, 10)}T00:00:00Z`);

/** Today on this device, or some days after it. */
export function dayFromNow(ahead = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + ahead);
  return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;
}

export function addDays(key: string, days: number): string {
  return new Date(utc(key) + days * DAY).toISOString().slice(0, 10);
}

/** Zero when either day is missing or they are the wrong way round. */
export function nightsBetween(checkIn: string, checkOut: string): number {
  const nights = Math.round((utc(checkOut) - utc(checkIn)) / DAY);
  return nights > 0 ? nights : 0;
}

/**
 * The booked stay these dates run into, if any. Leaving and arriving on the
 * same day is fine.
 */
export function clashWith(
  checkIn: string,
  checkOut: string,
  taken: TakenStay[],
): TakenStay | undefined {
  return taken.find(
    (t) => utc(t.checkIn) < utc(checkOut) && utc(t.checkOut) > utc(checkIn),
  );
}

/** "Tue 29 Dec" */
export function dayLabel(key: string): string {
  return new Date(utc(key))
    .toLocaleDateString("en-GB", {
      weekday: "short",
      day: "numeric",
      month: "short",
      timeZone: "UTC",
    })
    .replace(",", "");
}

export const stayLabel = (s: TakenStay) =>
  `${dayLabel(s.checkIn)} to ${dayLabel(s.checkOut)}`;

export const count = (n: number, one: string) => `${n} ${one}${n === 1 ? "" : "s"}`;

export const naira = (n: number) => `₦${Math.round(n).toLocaleString("en-NG")}`;

export function stayPrice(nightly: number, nights: number) {
  const subtotal = nightly * nights;
  const serviceFee = Math.round(subtotal * SERVICE_FEE);
  return { subtotal, serviceFee, total: subtotal + serviceFee };
}

export const STAY_STATUS: Record<ShortletBookingStatus, string> = {
  PENDING: "Waiting for the host",
  CONFIRMED: "Confirmed",
  CHECKED_IN: "Checked in",
  COMPLETED: "Completed",
  CANCELLED: "Not going ahead",
};

/** The server's own words when it has some. */
export function serverMessage(err: unknown, fallback: string): string {
  const message = (err as { response?: { data?: { message?: string | string[] } } })
    ?.response?.data?.message;
  return (Array.isArray(message) ? message.join(". ") : message) || fallback;
}
