import crypto from 'node:crypto';
import { google } from 'googleapis';
import { getSupabaseAdmin } from '@/lib/supabase/admin';

export function googleOAuthClient() {
  const { GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, GOOGLE_REDIRECT_URI } = process.env;
  if (!GOOGLE_CLIENT_ID || !GOOGLE_CLIENT_SECRET || !GOOGLE_REDIRECT_URI) throw new Error('Google Calendar OAuth is not configured.');
  return new google.auth.OAuth2(GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, GOOGLE_REDIRECT_URI);
}

export async function getGoogleCalendar() {
  const db = getSupabaseAdmin();
  const { data: connection, error } = await db.from('calendar_connections').select('*').eq('provider','google').maybeSingle();
  if (error) throw error;
  if (!connection?.refresh_token) return null;
  const auth = googleOAuthClient();
  auth.setCredentials({ access_token: connection.access_token, refresh_token: connection.refresh_token, expiry_date: connection.token_expiry ? new Date(connection.token_expiry).getTime() : undefined });
  auth.on('tokens', async tokens => {
    await db.from('calendar_connections').update({ access_token: tokens.access_token || connection.access_token, refresh_token: tokens.refresh_token || connection.refresh_token, token_expiry: tokens.expiry_date ? new Date(tokens.expiry_date).toISOString() : connection.token_expiry, updated_at: new Date().toISOString() }).eq('provider','google');
  });
  return { calendar: google.calendar({ version:'v3', auth }), calendarId: connection.calendar_id || 'primary' };
}


export async function createGoogleEvent({ name, email, startsAt, endsAt, bookingId }) {
  const connected = await getGoogleCalendar();
  if (!connected) return null;

  const { data } = await connected.calendar.events.insert({
    calendarId: connected.calendarId,
    conferenceDataVersion: 1,
    sendUpdates: 'all',
    requestBody: {
      summary: `Resolvix AI Strategy Call — ${name}`,
      description: `Booking reference: ${bookingId}\nCustomer: ${name}\nEmail: ${email}`,
      start: {
        dateTime: startsAt,
        timeZone: process.env.BOOKING_TIMEZONE || 'Asia/Karachi',
      },
      end: {
        dateTime: endsAt,
        timeZone: process.env.BOOKING_TIMEZONE || 'Asia/Karachi',
      },
      attendees: [{ email }],
      conferenceData: {
        createRequest: {
          requestId: crypto.randomUUID(),
          conferenceSolutionKey: {
            type: 'hangoutsMeet',
          },
        },
      },
    },
  });

  const meetLink =
    data.hangoutLink ||
    data.conferenceData?.entryPoints?.find(
      (entry) => entry.entryPointType === 'video'
    )?.uri ||
    null;

  return {
    eventId: data.id,
    meetLink,
  };
}


export async function updateGoogleEvent({ eventId, name, email, startsAt, endsAt, bookingId, cancelled = false }) {
  if (!eventId) return null;
  const connected = await getGoogleCalendar(); if (!connected) return null;
  if (cancelled) {
    await connected.calendar.events.delete({ calendarId: connected.calendarId, eventId, sendUpdates: 'all' });
    return true;
  }
  const { data } = await connected.calendar.events.patch({ calendarId: connected.calendarId, eventId, sendUpdates: 'all', requestBody: {
    summary: `Resolvix AI Strategy Call — ${name}`,
    description: `Booking reference: ${bookingId}\nCustomer: ${name}\nEmail: ${email}`,
    start: { dateTime: startsAt, timeZone: process.env.BOOKING_TIMEZONE || 'Asia/Karachi' },
    end: { dateTime: endsAt, timeZone: process.env.BOOKING_TIMEZONE || 'Asia/Karachi' },
  }});
  return data.id;
}

export async function startGoogleCalendarWatch() {
  const connected = await getGoogleCalendar(); if (!connected) throw new Error('Connect Google Calendar first.');
  const db = getSupabaseAdmin();
  const { data: previous } = await db.from('calendar_connections').select('watch_channel_id,watch_resource_id').eq('provider','google').maybeSingle();
  if (previous?.watch_channel_id && previous?.watch_resource_id) {
    try { await connected.calendar.channels.stop({ requestBody: { id: previous.watch_channel_id, resourceId: previous.watch_resource_id } }); } catch (error) { console.warn('Previous Google Calendar watch could not be stopped:', error.message); }
  }
  const channelId = crypto.randomUUID();
  const channelToken = process.env.GOOGLE_WEBHOOK_SECRET;
  if (!channelToken || !process.env.NEXT_PUBLIC_SITE_URL) throw new Error('Google webhook secret and public site URL are required.');
  const { data } = await connected.calendar.events.watch({ calendarId: connected.calendarId, requestBody: {
    id: channelId, type: 'web_hook', address: `${process.env.NEXT_PUBLIC_SITE_URL}/api/google/webhook`, token: channelToken,
  }});
  await db.from('calendar_connections').update({ watch_channel_id: channelId, watch_resource_id: data.resourceId, watch_expires_at: data.expiration ? new Date(Number(data.expiration)).toISOString() : null, updated_at: new Date().toISOString() }).eq('provider','google');
  return data;
}

function googleLocalDateToIso(dateKey, timeZone = process.env.BOOKING_TIMEZONE || 'Asia/Karachi') {
  const [year, month, day] = dateKey.split('-').map(Number);
  const target = Date.UTC(year, month - 1, day, 0, 0); let guess = target;
  for (let i = 0; i < 3; i++) {
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone, year:'numeric', month:'2-digit', day:'2-digit', hour:'2-digit', minute:'2-digit', hourCycle:'h23' }).formatToParts(new Date(guess)).map(x => [x.type, Number(x.value)]));
    guess += target - Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute);
  }
  return new Date(guess).toISOString();
}

export async function syncGoogleCalendarChanges(resourceState = null, retried = false) {
  const db = getSupabaseAdmin();
  const connected = await getGoogleCalendar(); if (!connected) return { synced: 0, skipped: true };
  const { data: connection } = await db.from('calendar_connections').select('sync_token').eq('provider','google').maybeSingle();
  const params = { calendarId: connected.calendarId, maxResults: 2500, showDeleted: true, singleEvents: true };
  if (connection?.sync_token) params.syncToken = connection.sync_token;
  else params.timeMin = new Date(Date.now() - 90 * 86400000).toISOString();
  let pageToken, nextSyncToken, synced = 0;
  do {
    if (pageToken) params.pageToken = pageToken;
    let data;
    try { ({ data } = await connected.calendar.events.list(params)); }
    catch (error) {
      if (error.code === 410 && connection?.sync_token && !retried) {
        await db.from('calendar_connections').update({ sync_token: null }).eq('provider','google');
        return syncGoogleCalendarChanges(resourceState, true);
      }
      throw error;
    }
    for (const event of data.items || []) {
      const { data: booking } = await db.from('bookings').select('id,status,google_event_id,starts_at,ends_at,contacts(full_name,email)').eq('google_event_id', event.id).maybeSingle();
      if (booking) {
        if (event.status === 'cancelled') {
          await db.from('bookings').update({ status: 'cancelled', calendar_sync_status: 'synced' }).eq('id', booking.id);
        } else if (event.start?.dateTime && event.end?.dateTime && ['confirmed','pending'].includes(booking.status)) {
          const newStart = new Date(event.start.dateTime).toISOString(), newEnd = new Date(event.end.dateTime).toISOString();
          if (newStart !== booking.starts_at || newEnd !== booking.ends_at) {
            const { error } = await db.from('bookings').update({ starts_at:newStart, ends_at:newEnd, timezone:event.start.timeZone || process.env.BOOKING_TIMEZONE || 'Asia/Karachi', calendar_sync_status:'synced' }).eq('id',booking.id);
            if (!error) synced++;
          }
        }
      } else if (event.status === 'cancelled') {
        await db.from('blocked_times').delete().eq('google_event_id',event.id);
      } else if ((event.start?.dateTime && event.end?.dateTime) || (event.start?.date && event.end?.date)) {
        const startsAt = event.start.dateTime ? new Date(event.start.dateTime).toISOString() : googleLocalDateToIso(event.start.date);
        const endsAt = event.end.dateTime ? new Date(event.end.dateTime).toISOString() : googleLocalDateToIso(event.end.date);
        const { error } = await db.from('blocked_times').upsert({ google_event_id:event.id, title:event.summary || 'Google Calendar busy', starts_at:startsAt, ends_at:endsAt }, { onConflict:'google_event_id' });
        if (!error) synced++;
      }
    }
    pageToken = data.nextPageToken; nextSyncToken = data.nextSyncToken || nextSyncToken;
  } while (pageToken);
  if (nextSyncToken) await db.from('calendar_connections').update({ sync_token:nextSyncToken, last_synced_at:new Date().toISOString(), updated_at:new Date().toISOString() }).eq('provider','google');
  return { synced, resourceState };
}
