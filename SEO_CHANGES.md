# SEO and keyword update (December 2026)

## Keywords
Keywords from resolvix_ai_keywords.txt were placed only where they read naturally: titles, meta descriptions, H1s,
intro lines, card text and new FAQ answers (FAQs also generate FAQPage schema). Pages that no longer exist
(ai-automation, digital-marketing--seo, ghl-developer, ghl-tech, marketing-consultation, creative media,
auto-dealerships, law-firms) have their keywords mapped to the closest current page or to a blog post.
One primary keyword per page: Home = AI automation agency, /ai-receptionist = AI receptionist for small business,
voice-ai = AI voice agent, conversational-ai = AI chatbot for business, crm-automation = CRM & workflow automation,
lead-generation = lead generation services, industry pages = their own industry keyword.

## Structure
- One H1 per page, no skipped heading levels (checked on all 37 pages); footer column titles are now H3.
- Unique titles and meta descriptions on every page.
- JSON-LD: ProfessionalService (with sameAs social profiles), WebSite, FAQPage on home, Service on industry pages,
  Blog on /blog, BlogPosting on posts (fixed logo URL, added image).
- sitemap.xml: lastmod and priorities; robots.txt: disallow /api/.
- 301 redirects from removed old URLs to the closest page (next.config.mjs). Remove them if you do not want them.
- 12 new blog posts, internal links between posts, service pages and industry pages.

## Social links
Footer shows LinkedIn, X, Facebook and TikTok. Entries without a URL are never rendered (lib/site.js).
