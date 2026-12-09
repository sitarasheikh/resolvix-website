export const BOOKING_TIMEZONE = process.env.BOOKING_TIMEZONE || 'Asia/Karachi';
export const BOOKING_DURATION = Number(process.env.BOOKING_DURATION_MINUTES || 30);
export const BOOKING_NOTICE_HOURS = Number(process.env.BOOKING_MIN_NOTICE_HOURS || 2);
export const BOOKING_DAYS_AHEAD = Number(process.env.BOOKING_DAYS_AHEAD || 60);

export function localDateKey(date) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: BOOKING_TIMEZONE, year: 'numeric', month: '2-digit', day: '2-digit' }).format(date);
}
export function localParts(date) {
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone: BOOKING_TIMEZONE, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(date);
  return Object.fromEntries(parts.map((p) => [p.type, p.value]));
}
export function formatInBusinessTimezone(value, options = {}) {
  return new Intl.DateTimeFormat('en-GB', { timeZone: BOOKING_TIMEZONE, dateStyle: 'medium', timeStyle: 'short', ...options }).format(new Date(value));
}
