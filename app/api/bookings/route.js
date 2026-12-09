
import { getSupabaseAdmin } from '@/lib/supabase/admin';
import {
  BOOKING_NOTICE_HOURS,
  BOOKING_DURATION,
  BOOKING_DAYS_AHEAD,
  BOOKING_TIMEZONE,
  formatInBusinessTimezone,
  localParts,
  localDateKey
} from '@/lib/booking';
import { sendEmail } from '@/lib/mailer';
import {
  createGoogleEvent,
  getGoogleCalendar
} from '@/lib/google-calendar';

export const runtime = 'nodejs';

const json = (body, status = 200) =>
  Response.json(body, { status });

export async function POST(request) {
  let body;

  try {
    body = await request.json();
  } catch {
    return json({ error: 'Invalid request.' }, 400);
  }

  const name = String(body.name || '').trim().slice(0, 120);
  const email = String(body.email || '').trim().toLowerCase().slice(0, 254);
  const phone = String(body.phone || '').trim().slice(0, 40);
  const start = new Date(body.startsAt);

  if (
    !name ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    !phone ||
    !Number.isFinite(start.getTime())
  ) {
    return json({
      error: 'Please provide your name, valid email, phone and a time slot.'
    }, 400);
  }

  if (start.getTime() < Date.now() + BOOKING_NOTICE_HOURS * 3600000) {
    return json({
      error: `Please choose a time at least ${BOOKING_NOTICE_HOURS} hours from now.`
    }, 400);
  }

  const end = new Date(start.getTime() + BOOKING_DURATION * 60000);

  if (start.getUTCSeconds() !== 0 || start.getUTCMilliseconds() !== 0) {
    return json({
      error: 'Please choose a valid available time slot.'
    }, 400);
  }

  if (
    localDateKey(start) >
    localDateKey(new Date(Date.now() + BOOKING_DAYS_AHEAD * 86400000))
  ) {
    return json({
      error: 'That date is outside the booking window.'
    }, 400);
  }

  try {
    const db = getSupabaseAdmin();
    const parts = localParts(start);

    const weekdayName = new Intl.DateTimeFormat('en-US', {
      timeZone: BOOKING_TIMEZONE,
      weekday: 'short'
    }).format(start);

    const weekday = ({
      Sun: 0,
      Mon: 1,
      Tue: 2,
      Wed: 3,
      Thu: 4,
      Fri: 5,
      Sat: 6
    })[weekdayName];

    const { data: rule, error: ruleError } = await db
      .from('availability_rules')
      .select('*')
      .eq('weekday', weekday)
      .eq('is_active', true)
      .maybeSingle();

    if (ruleError) throw ruleError;

    if (!rule) {
      return json({
        error: 'That day is not available for booking.'
      }, 409);
    }

    const minuteOfDay =
      Number(parts.hour) * 60 + Number(parts.minute);

    const [ruleStartH, ruleStartM] =
      rule.start_time.slice(0, 5).split(':').map(Number);

    const [ruleEndH, ruleEndM] =
      rule.end_time.slice(0, 5).split(':').map(Number);

    const ruleStart = ruleStartH * 60 + ruleStartM;
    const ruleEnd = ruleEndH * 60 + ruleEndM;

    if (
      minuteOfDay < ruleStart ||
      minuteOfDay + BOOKING_DURATION > ruleEnd ||
      (minuteOfDay - ruleStart) % BOOKING_DURATION !== 0
    ) {
      return json({
        error: 'That time is outside the available booking schedule.'
      }, 409);
    }

    const { data: blocked, error: blockedError } = await db
      .from('blocked_times')
      .select('id')
      .lt('starts_at', end.toISOString())
      .gt('ends_at', start.toISOString())
      .limit(1);

    if (blockedError) throw blockedError;

    if (blocked?.length) {
      return json({
        error: 'That time is unavailable. Please choose another slot.'
      }, 409);
    }

    // Check connected Google Calendar availability.
    let connectedCalendar;

    try {
      connectedCalendar = await getGoogleCalendar();
    } catch (e) {
      console.error('Google Calendar check failed:', e.message);
      throw new Error(
        'Calendar availability is temporarily unavailable. Please try again.'
      );
    }

    if (connectedCalendar) {
      const busy = await connectedCalendar.calendar.freebusy.query({
        requestBody: {
          timeMin: start.toISOString(),
          timeMax: end.toISOString(),
          timeZone: BOOKING_TIMEZONE,
          items: [{ id: connectedCalendar.calendarId }]
        }
      });

      const periods =
        busy.data.calendars?.[connectedCalendar.calendarId]?.busy || [];

      if (
        periods.some(
          p => new Date(p.start) < end && new Date(p.end) > start
        )
      ) {
        return json({
          error: 'That time is no longer available. Please choose another slot.'
        }, 409);
      }
    }

    // Create booking in Supabase.
    const { data, error } = await db.rpc('create_booking', {
      p_name: name,
      p_email: email,
      p_phone: phone,
      p_starts_at: start.toISOString(),
      p_ends_at: end.toISOString(),
      p_timezone: BOOKING_TIMEZONE,
      p_notes: String(body.notes || '').slice(0, 1000) || null
    });

    if (error) throw error;

    const booking = Array.isArray(data) ? data[0] : data;

    if (!booking?.booking_id) {
      return json({
        error: 'That time is no longer available. Please choose another slot.'
      }, 409);
    }

    // Create Google Calendar event and request Google Meet link.
    let googleMeetLink = null;

    try {
      const googleEvent = await createGoogleEvent({
        name,
        email,
        startsAt: start.toISOString(),
        endsAt: end.toISOString(),
        bookingId: booking.booking_id
      });

      if (googleEvent?.eventId) {
        googleMeetLink = googleEvent.meetLink || null;

        const { error: updateError } = await db
          .from('bookings')
          .update({
            google_event_id: googleEvent.eventId,
            google_meet_link: googleMeetLink,
            calendar_sync_status: 'synced'
          })
          .eq('id', booking.booking_id);

        if (updateError) throw updateError;
      }
    } catch (calendarError) {
      console.error(
        'Google Calendar event creation failed:',
        calendarError.message
      );

      await db
        .from('bookings')
        .update({ calendar_sync_status: 'failed' })
        .eq('id', booking.booking_id);
    }

    // Send confirmation email through Gmail SMTP.
    try {
      const meetSection = googleMeetLink
        ? `<p style="margin:24px 0;">
             <a href="${escapeHtml(googleMeetLink)}"
                style="display:inline-block;background:#3b4bff;color:#ffffff;padding:12px 22px;text-decoration:none;border-radius:6px;font-weight:bold;">
               Join Google Meet
             </a>
           </p>`
        : '';

      await sendEmail({
        to: email,
        subject: 'Your Resolvix AI strategy call is confirmed',
        html: `
          <div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;color:#172033;padding:20px;">
            <h2>Your strategy call is confirmed</h2>

            <p>Hi ${escapeHtml(name)},</p>

            <p>Your free 30-minute strategy call with Resolvix AI is booked.</p>

            <p>
              <strong>${escapeHtml(formatInBusinessTimezone(start))}</strong>
              <br/>
              Time zone: ${escapeHtml(BOOKING_TIMEZONE)}
            </p>

            ${meetSection}

            <p>We look forward to speaking with you.</p>

            <p>
              Best,<br/>
              Resolvix AI
            </p>
          </div>
        `
      });

      await db
        .from('bookings')
        .update({
          confirmation_email_sent_at: new Date().toISOString()
        })
        .eq('id', booking.booking_id);

    } catch (mailError) {
      console.error(
        'Booking confirmation email failed:',
        mailError.message
      );
    }

    return json({
      ok: true,
      bookingId: booking.booking_id,
      startsAt: start.toISOString(),
      endsAt: end.toISOString(),
      timezone: BOOKING_TIMEZONE,
      googleMeetLink
    });

  } catch (error) {
    if (error.code === '23P01' || error.code === '23505') {
      return json({
        error: 'That time was just booked. Please choose another slot.'
      }, 409);
    }

    console.error('Booking creation failed:', error.message);

    return json({
      error:
        error.message ===
        'Calendar availability is temporarily unavailable. Please try again.'
          ? error.message
          : 'We could not complete your booking. Please try again.'
    }, 500);
  }
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, c => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[c]);
}
