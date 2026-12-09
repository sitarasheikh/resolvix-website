# Launch credentials and decisions still required

The implementation defaults are fixed as follows: Asia/Karachi timezone, 30-minute calls, 2-hour minimum advance notice, confirmation emails enabled and reminders enabled.

Before production launch, provide/configure:
- Supabase project URL, anon key and service-role key.
- The admin account email (create the user in Supabase Auth and add its UUID to `admin_users`).
- Google Cloud OAuth client ID and secret, and the Google Calendar account/calendar to connect.
- Resend API key and a verified sending address/domain for confirmation and reminder emails.
- A long random cron secret for the scheduled reminder endpoint.
- A long random Google webhook secret (`GOOGLE_WEBHOOK_SECRET`) and a public HTTPS deployment URL for automatic calendar push notifications.
- Confirm actual business working hours and holidays. The database migration seeds Monday-Friday 09:00-17:00 PKT as an editable starting point, not as a confirmed business schedule.

GoHighLevel webhook and external Calendly/GHL calendar URL are no longer used by the website form and calendar code.
