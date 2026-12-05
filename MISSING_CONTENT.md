# Missing content and things to confirm

## Needed from you
- GHL webhook URL and your Calendly (or other) booking link (environment variables `GHL_WEBHOOK_URL` and `NEXT_PUBLIC_CALENDAR_URL`, see README).
- GA4 / GTM / Meta Pixel IDs and the Search Console verification tag (marked `[MISSING]` in `app/layout.jsx`).
- Social profile URLs (`lib/site.js`, currently `#`).
- Real meta descriptions (all are drafts). Home uses the live title; pages 10-17 keep their URL-style titles from the live site: please approve better titles.

## Design / copy decisions to confirm
- Home page copy comes from your Stitch design. The four FAQ answers were not visible in the design (collapsed), so I wrote them from the design's own text; please review them.
- The design footer shows hello@resolvix-ai.com and "DHA, Phase 8 Karachi"; I kept your approved details (sitarasheikh@resolvix-ai.com, Karachi, Sindh, 775 500). The postal code may be 75500.
- Header follows the design: Home, About, Services (dropdown), Case Studies (= /portfolio), Contact. The profile icon next to the button is removed.
- The new design colors (green to blue) replace the NAP teal/blue.
- All images are my own illustrations and animations; testimonial avatars are initials.
- Contact page: one phone number only (+92 300 9250102) behind Call and WhatsApp icons; "Visit Us" card removed; booking calendar is ready for Calendly.

## Content the PDFs did not contain (not invented)
- Service pages: "Benefits" and "Our Method" sections; About FAQ answers; some industry-page steps and lists (Real Estate, Home Services, Gyms); Portfolio card 06 title/tags; lead-generation "Conversion-ready" card text; webinar screens 01, 02, 06.
- Live copy errors kept as-is: dental form heading "Find the Right Property", "Start My Property" buttons on non-property forms, "patients" wording on home-services and gyms, placeholder typos.
- Legal pages were converted from the PDFs with the approved contact block; have a lawyer review (Terms section 28 asks to replace the governing-law clause).
- Blog: 6 starter posts written by me; please review.

## Added in the latest update (please review the wording)
- Service pages (AI Automation, GHL Development, GHL Tech Support, Digital Marketing & SEO, Marketing Consultation) now have full service lists, a method, benefits, industries, tools and FAQ sections, plus Service and FAQ structured data. I wrote this text; no statistics or guarantees are claimed.
- Page titles for pages that only had a URL as a title on the live site were rewritten for SEO (real estate, dental, home services, gyms, lead generation, webinar, privacy, terms).
- Portfolio card images are my own illustrations (SVG with descriptive alt text).

## Services update (4 services)
- Voice AI and Conversational AI pages, extra sections, FAQs and the Lead Generation "Tracking & Optimisation" card were written by me around your screenshot content. Please review the wording.
- Four blog posts linked to removed service pages; only the link targets were changed (now /ai-receptionist, /lead-generation, /crm-automation). Their link text still mentions the old names.
- The footer text and home page copy still mention GoHighLevel in places; not changed in this update.
- Old URLs (/ai-automation, /digital-marketing--seo, /ghl-developer, /ghl-tech, /marketing-consultation) now return 404. Add 301 redirects in `next.config.mjs` if they have rankings.
