# Resolvix AI website (Next.js 15)

Design: your Google Stitch home design applied to every page. Content: Home uses the new text from the design; all other pages keep the migrated content.
Stack: Next.js 15 (App Router, JavaScript, React 19). Backend: Node.js route handler `app/api/contact/route.js`.

## 1. Run it on your computer (Visual Studio Community or any terminal)
1. Install Node.js 20 LTS (https://nodejs.org). Check with `node -v`.
2. Unzip, then in Visual Studio choose **File > Open > Folder** and open the `resolvix-nextjs` folder. Open the terminal: **View > Terminal**.
3. Run: `npm install` (needs internet, takes 1-2 minutes).
4. Copy `.env.example` to `.env.local` and fill in what you have (all optional for a first look).
5. Run: `npm run dev` and open http://localhost:3000
6. Before deploying, run `npm run build` once. If it prints an error, send me the message.

## 2. Deploy on Vercel
1. Upload this folder's contents to a GitHub repository (do NOT upload `node_modules` or `.next`; `.gitignore` already excludes them).
2. Vercel > Add New > Project > import the repo. Framework Preset: **Next.js** (detected automatically). Deploy.
3. Vercel > Settings > Environment Variables, add:
   - `GHL_WEBHOOK_URL` : your GoHighLevel inbound webhook (all forms post to /api/contact, which forwards here)
   - `NEXT_PUBLIC_CALENDAR_URL` : your Calendly (or GoHighLevel / other) booking link, e.g. https://calendly.com/your-name/30min (shown at /contact#booking)
   Then redeploy.
4. Test on the `.vercel.app` link. Keep your GHL site and DNS unchanged until every page is approved.

## 3. Where things are
- `app/globals.css` and `app/scenes.css`: colors, fonts, layout, 3D scene styles (colors are variables at the top).
- `components/HomePage.jsx`: all Home page text and sections.
- `content/pages.json`: text of every other page (titles, descriptions, sections, blog posts).
- `components/scenes/Scenes.jsx`: the original 3D hero animations. `components/scenes/AdvancedScenes.jsx` + `app/scenes-advanced.css`: the advanced 3D scenes for the service pages. `components/ServiceCards.jsx`: the 3D cards on /our-services.
- `lib/site.js`: email, phone, address, services menu (supports a nested sub-menu), social links.
- Services: /lead-generation, /ai-receptionist (+ /ai-receptionist/voice-ai, /ai-receptionist/conversational-ai, served by `app/ai-receptionist/[sub]`), /crm-automation, /lead-to-appointment-system. The old AI Automation, Digital Marketing & SEO, GHL Development, GHL Tech Support and Marketing Consultation pages were removed.
- URLs: same as the live site, no trailing slash, www redirects to non-www (`next.config.mjs`).
- SEO: titles, descriptions, canonical, Open Graph, JSON-LD, `/sitemap.xml`, `/robots.txt` are generated automatically.

## 4. Launch checklist
Answer MISSING_CONTENT.md, add tracking and Search Console tag, test every form and the calendar, deploy a preview, compare every URL with your inventory, then add the domain in Vercel, update DNS, confirm SSL, submit `sitemap.xml` in Search Console, and keep the GHL site until verified.
