import { getSupabaseAdmin } from '@/lib/supabase/admin';
import { BOOKING_DURATION, BOOKING_NOTICE_HOURS, BOOKING_DAYS_AHEAD, BOOKING_TIMEZONE, localDateKey } from '@/lib/booking';
import { getGoogleCalendar } from '@/lib/google-calendar';
export const runtime = 'nodejs';

function zonedDateTimeToUtc(dateKey, minutes, timeZone) {
  const [year, month, day] = dateKey.split('-').map(Number);
  const hour = Math.floor(minutes / 60), minute = minutes % 60;
  const target = Date.UTC(year, month - 1, day, hour, minute);
  let guess = target;
  for (let i = 0; i < 3; i++) {
    const parts = new Intl.DateTimeFormat('en-US', { timeZone, year:'numeric', month:'2-digit', day:'2-digit', hour:'2-digit', minute:'2-digit', hourCycle:'h23' }).formatToParts(new Date(guess));
    const values = Object.fromEntries(parts.map(p => [p.type, Number(p.value)]));
    const represented = Date.UTC(values.year, values.month - 1, values.day, values.hour, values.minute);
    guess += target - represented;
  }
  return new Date(guess);
}

export async function GET(request) {
  const date = new URL(request.url).searchParams.get('date');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date || '')) return Response.json({ error: 'A valid date is required.' }, { status: 400 });
  const todayKey = localDateKey(new Date());
  const lastDateKey = localDateKey(new Date(Date.now() + BOOKING_DAYS_AHEAD * 86400000));
  if (date < todayKey || date > lastDateKey) return Response.json({ error: 'Date is outside the booking window.' }, { status: 400 });
  try {
    const db = getSupabaseAdmin();
    const weekday = new Date(`${date}T12:00:00Z`).getUTCDay();
    const { data: rule, error: ruleError } = await db.from('availability_rules').select('*').eq('weekday', weekday).eq('is_active', true).maybeSingle();
    if (ruleError) throw ruleError;
    if (!rule) return Response.json({ date, timezone: BOOKING_TIMEZONE, duration: BOOKING_DURATION, slots: [] });
    const dayStart = zonedDateTimeToUtc(date, 0, BOOKING_TIMEZONE);
    const dayEnd = new Date(dayStart.getTime() + 36 * 60 * 60 * 1000);
    const { data: bookings, error: bookingError } = await db.from('bookings').select('starts_at, ends_at').in('status', ['confirmed','pending']).lt('starts_at', dayEnd.toISOString()).gt('ends_at', dayStart.toISOString());
    if (bookingError) throw bookingError;
    const { data: blocked, error: blockedError } = await db.from('blocked_times').select('starts_at, ends_at').lt('starts_at', dayEnd.toISOString()).gt('ends_at', dayStart.toISOString());
    if (blockedError) throw blockedError;
    let googleBusy = [];
    try {
      const connected = await getGoogleCalendar();
      if (connected) {
        const freebusy = await connected.calendar.freebusy.query({ requestBody: { timeMin: dayStart.toISOString(), timeMax: dayEnd.toISOString(), timeZone: BOOKING_TIMEZONE, items: [{ id: connected.calendarId }] } });
        googleBusy = freebusy.data.calendars?.[connected.calendarId]?.busy || [];
      }
    } catch (calendarError) { console.error('Google Calendar availability check failed:', calendarError.message); return Response.json({ error: 'Calendar availability is temporarily unavailable. Please try again.' }, { status: 503 }); }
    const nowLimit = Date.now() + BOOKING_NOTICE_HOURS * 3600000;
    const slots = [];
    const [startH,startM] = rule.start_time.slice(0,5).split(':').map(Number);
    const [endH,endM] = rule.end_time.slice(0,5).split(':').map(Number);
    for (let minute = startH*60+startM; minute + BOOKING_DURATION <= endH*60+endM; minute += BOOKING_DURATION) {
      const start = zonedDateTimeToUtc(date, minute, BOOKING_TIMEZONE);
      const end = new Date(start.getTime() + BOOKING_DURATION*60000);
      if (start.getTime() < nowLimit) continue;
      const busy = [...(bookings || []), ...(blocked || []), ...(googleBusy || []).map(x => ({starts_at:x.start,ends_at:x.end}))].some(x => new Date(x.starts_at) < end && new Date(x.ends_at) > start);
      if (!busy) slots.push({ start: start.toISOString(), end: end.toISOString(), label: new Intl.DateTimeFormat('en-GB',{timeZone:BOOKING_TIMEZONE,hour:'2-digit',minute:'2-digit'}).format(start) });
    }
    return Response.json({ date, timezone: BOOKING_TIMEZONE, duration: BOOKING_DURATION, slots, dateIsToday: localDateKey(new Date()) === date });
  } catch (error) {
    console.error('Availability error:', error.message);
    return Response.json({ error: 'Could not load availability.' }, { status: 500 });
  }
}
