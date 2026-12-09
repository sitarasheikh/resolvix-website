# Resolvix AI website + standalone booking/CRM (Next.js 15)

The website keeps its existing SEO pages and visual design. The standalone backend uses Supabase/PostgreSQL for contacts, leads and bookings, a custom on-site booking calendar, Google Calendar OAuth, and Resend for email confirmations/reminders. GoHighLevel is not required.

## Fixed booking settings
- Business timezone: `Asia/Karachi`
- Call duration: `30` minutes
- Minimum advance notice: `2` hours
- Confirmation email: enabled when Resend is configured
- Reminder email: approximately 24 hours before the call, using a Vercel Cron job every 15 minutes
- Booking window: next 60 days
- Default availability seed: Monday-Friday 09:00-17:00 PKT; weekends inactive. Change this in Supabase `availability_rules` before launch.

## 1. Local setup
1. Install Node.js 20 or newer.
2. Run `npm install`.
3. Copy `.env.example` to `.env.local` and add the credentials listed below.
4. Run `npm run dev` and open `http://localhost:3000`.
5. Run `npm run build` before deployment.

## 2. Supabase setup
1. Create a Supabase project at https://supabase.com.
2. Open SQL Editor and run `supabase/migrations/202612080001_initial_booking_crm.sql`.
3. In Project Settings > API, copy the Project URL, anon/public key and service_role key into `.env.local`.
4. In Authentication > Providers, enable Email/password. Disable public sign-ups after creating your own admin account.
5. Create your admin user in Authentication > Users. Copy its UUID and email, then add it to the allowlist:

```sql
insert into public.admin_users (user_id, email, role)
values ('YOUR_AUTH_USER_UUID', 'YOUR_ADMIN_EMAIL', 'admin');
```

The service-role key is server-only. Never put it in a `NEXT_PUBLIC_` variable or expose it in client code.

## 3. Google Calendar setup
1. Create/select a Google Cloud project and enable Google Calendar API.
2. Configure the OAuth consent screen and add your Google account as a test user if the app is still in testing.
3. Create an OAuth Client ID (Web application).
4. Add the authorized redirect URI: `https://www.resolvix-ai.com/api/google/callback` (also add your local callback URI for local testing).
5. Add `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REDIRECT_URI`, `GOOGLE_CALENDAR_ID`, `GOOGLE_OAUTH_STATE_SECRET` and `GOOGLE_WEBHOOK_SECRET` to environment variables. Set `NEXT_PUBLIC_SITE_URL` to the public HTTPS site URL for push sync. For localhost, use `http://localhost:3000/api/google/callback` as the redirect URI in both Google Cloud and `.env.local`.
6. Sign into `/admin` and click **Connect Google Calendar**.

The booking API creates Google Calendar events. Availability also checks internal bookings and the connected Google Calendar's free/busy data when the calendar integration is active. External Google Calendar timed events and changes are mirrored through the Google push-notification endpoint and incremental sync. Admin rescheduling/cancellation controls are available in the CRM dashboard.

## 4. Email setup
1. Create a Resend account at https://resend.com and verify the sending domain.
2. Add `RESEND_API_KEY`, `BOOKING_FROM_EMAIL` and `BOOKING_REPLY_TO`.
3. Confirmation emails are sent after a successful booking. A failed email does not discard the booking.
4. Add `CRON_SECRET` as a long random secret. Vercel reads `vercel.json` and runs `/api/cron/reminders` every 15 minutes. The endpoint sends a reminder about 24 hours before a booking.
5. For local testing, call the reminder endpoint with `Authorization: Bearer YOUR_CRON_SECRET`.

## 5. Admin CRM dashboard
- Login: `/admin/login`
- Dashboard: `/admin`
- The dashboard includes Overview, Contacts, Leads, Bookings, Availability and Notifications.
- Contacts can be created, edited and deleted (a contact referenced by a booking is protected by the database relationship).
- Leads can be searched and moved through new/contacted/qualified/unqualified/converted/closed.
- Bookings can be filtered, cancelled, completed, marked no-show or rescheduled. Changes are mirrored to the connected Google Calendar and customers are emailed when configured.
- Weekly hours and one-off blocked periods can be managed in the dashboard. The default seed is Monday-Friday 09:00-17:00 PKT; verify this before launch.
- New website leads and bookings create in-dashboard notifications.
- Admin API routes verify both the Supabase login and the `admin_users` allowlist.

## 6. Google Calendar two-way synchronization
1. Add `GOOGLE_WEBHOOK_SECRET` as a long random secret and ensure `NEXT_PUBLIC_SITE_URL` is the public HTTPS URL.
2. Connect Google Calendar from the admin dashboard.
3. In the dashboard Overview, click **Enable automatic sync**. Google sends push notifications to `/api/google/webhook`; the server then fetches the incremental event changes.
4. The server matches Resolvix booking event IDs and mirrors external time changes/cancellations into the booking records. Other external timed events are mirrored as blocked periods so customers cannot book over them.
5. The Vercel reminder cron also runs incremental sync and renews the Google watch before it expires. Google watch channels expire and must be renewed.

Google Calendar push notifications require a publicly reachable HTTPS deployment. They do not work against a localhost-only URL. During local development, use the dashboard's **Sync now** action to pull changes manually.

## 7. Important production checks
- Confirm your working hours and holidays in `availability_rules` / `blocked_times`.
- Confirm the Google Calendar account and selected calendar ID.
- Configure the sending domain in Resend and test deliverability.
- Set all environment variables in Vercel and redeploy.
- Test contact forms, simultaneous booking attempts, timezone display, Google busy events, confirmation email and reminder cron.
- Configure Google OAuth production consent/verification as required by Google's current policies.

## Existing website
All existing routes, SEO metadata, content and visual components are retained. `components/Calendar.jsx` is now the custom calendar. Contact form submissions now save to Supabase instead of a GHL webhook.
