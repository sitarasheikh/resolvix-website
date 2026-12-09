
import { getSupabaseAdmin } from '@/lib/supabase/admin';
import { sendEmail } from '@/lib/mailer';
import {
  formatInBusinessTimezone,
  BOOKING_TIMEZONE,
} from '@/lib/booking';
import {
  syncGoogleCalendarChanges,
  startGoogleCalendarWatch,
} from '@/lib/google-calendar';

export const runtime = 'nodejs';

function escapeHtml(value = '') {
  return String(value).replace(/[&<>"']/g, (char) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[char]);
}

async function sendReminder({
  db,
  booking,
  reminderType,
}) {
  const contact = booking.contacts;

  if (!contact?.email) {
    return { sent: false, reason: 'missing_email' };
  }

  const is24Hour = reminderType === '24_hour';

  const subject = is24Hour
    ? 'Reminder: your Resolvix AI strategy call is tomorrow'
    : 'Reminder: your Resolvix AI strategy call starts in 1 hour';

  const name = escapeHtml(contact.full_name || 'there');
  const appointmentTime = escapeHtml(
    formatInBusinessTimezone(booking.starts_at)
  );

  const meetButton = booking.google_meet_link
    ? `<p style="margin:24px 0;">
        <a href="${escapeHtml(booking.google_meet_link)}"
          style="background:#3b4bff;color:#ffffff;padding:12px 22px;
          border-radius:8px;text-decoration:none;font-weight:bold;">
          Join Google Meet
        </a>
      </p>`
    : '';

  const message = is24Hour
    ? 'This is a reminder that your Resolvix AI strategy call is scheduled for tomorrow.'
    : 'Your Resolvix AI strategy call is starting in approximately one hour.';

  try {
    await sendEmail({
      to: contact.email,
      subject,
      html: `
        <div style="font-family:Arial,sans-serif;color:#222;line-height:1.6;">
          <p>Hi ${name},</p>
          <p>${message}</p>
          <p>
            <strong>Appointment:</strong> ${appointmentTime}
            (${BOOKING_TIMEZONE})
          </p>
          ${meetButton}
          <p>We look forward to speaking with you.</p>
          <p>Best,<br/>Resolvix AI</p>
        </div>
      `,
    });
  } catch (mailError) {
    console.error(
      `${reminderType} reminder failed for booking ${booking.id}:`,
      mailError
    );

    return { sent: false, reason: 'email_failed' };
  }

  const sentColumn = is24Hour
    ? 'reminder_email_sent_at'
    : 'one_hour_reminder_email_sent_at';

  const { error: updateError } = await db
    .from('bookings')
    .update({ [sentColumn]: new Date().toISOString() })
    .eq('id', booking.id)
    .is(sentColumn, null);

  if (updateError) {
    console.error(
      `Could not update ${sentColumn} for booking ${booking.id}:`,
      updateError
    );
  }

  return { sent: true };
}

export async function GET(request) {
  if (
    !process.env.CRON_SECRET ||
    request.headers.get('authorization') !==
      `Bearer ${process.env.CRON_SECRET}`
  ) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const db = getSupabaseAdmin();

  let calendarSync = null;

  try {
    calendarSync = await syncGoogleCalendarChanges();
  } catch (e) {
    console.error('Scheduled Google Calendar sync failed:', e.message);
  }

  const { data: connection } = await db
    .from('calendar_connections')
    .select('watch_expires_at')
    .eq('provider', 'google')
    .maybeSingle();

  if (
    connection?.watch_expires_at &&
    new Date(connection.watch_expires_at).getTime() <
      Date.now() + 24 * 3600000
  ) {
    try {
      await startGoogleCalendarWatch();
    } catch (e) {
      console.error('Google Calendar watch renewal failed:', e.message);
    }
  }

  if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
    return Response.json({
      ok: true,
      sent24Hour: 0,
      sent1Hour: 0,
      calendarSync,
      email: 'not_configured',
    });
  }

  const now = Date.now();

  // 24-hour reminder window
  const from24 = new Date(now + 23.75 * 3600000).toISOString();
  const to24 = new Date(now + 24.25 * 3600000).toISOString();

  // 1-hour reminder window
  const from1 = new Date(now + 0.75 * 3600000).toISOString();
  const to1 = new Date(now + 1.25 * 3600000).toISOString();

  const [result24, result1] = await Promise.all([
    db
      .from('bookings')
      .select('id,starts_at,google_meet_link,contacts(full_name,email)')
      .eq('status', 'confirmed')
      .is('reminder_email_sent_at', null)
      .gte('starts_at', from24)
      .lt('starts_at', to24),

    db
      .from('bookings')
      .select('id,starts_at,google_meet_link,contacts(full_name,email)')
      .eq('status', 'confirmed')
      .is('one_hour_reminder_email_sent_at', null)
      .gte('starts_at', from1)
      .lt('starts_at', to1),
  ]);

  if (result24.error || result1.error) {
    console.error(
      'Could not load reminder bookings:',
      result24.error || result1.error
    );

    return Response.json(
      { error: 'Could not load reminders.' },
      { status: 500 }
    );
  }

  let sent24Hour = 0;
  let sent1Hour = 0;

  for (const booking of result24.data || []) {
    const result = await sendReminder({
      db,
      booking,
      reminderType: '24_hour',
    });

    if (result.sent) sent24Hour++;
  }

  for (const booking of result1.data || []) {
    const result = await sendReminder({
      db,
      booking,
      reminderType: '1_hour',
    });

    if (result.sent) sent1Hour++;
  }

  return Response.json({
    ok: true,
    sent24Hour,
    sent1Hour,
    calendarSync,
  });
}
