'use client';
import { SITE } from '@/lib/site';

/** Booking calendar. Works with Calendly, GoHighLevel or any embeddable booking link (NEXT_PUBLIC_CALENDAR_URL). */
export default function Calendar() {
  let src = SITE.calendarUrl;
  if (src && /calendly\.com/.test(src) && !/[?&]hide_gdpr_banner/.test(src)) src += (src.includes('?') ? '&' : '?') + 'hide_gdpr_banner=1&primary_color=0679b2';
  return (
    <div className="calendar-box">
      {src
        ? <iframe src={src} title="Book a free consultation" loading="lazy" />
        : <p className="missing-note">[MISSING: booking calendar link.] Add your Calendly (or other) booking link as the environment variable <code>NEXT_PUBLIC_CALENDAR_URL</code> (see README) and the calendar appears here.</p>}
    </div>
  );
}
