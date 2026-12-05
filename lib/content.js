import pages from '@/content/pages.json';
import { SITE } from './site';

export const ALL = pages;
export const PAGE_PATHS = Object.keys(pages);
export const TOP_SLUGS = PAGE_PATHS.filter((p) => !p.startsWith('/post/') && p.split('/').length === 2).map((p) => p.slice(1));
// Nested service pages, e.g. /ai-receptionist/voice-ai (served by app/ai-receptionist/[sub])
export const SUB_SLUGS = PAGE_PATHS.filter((p) => p.startsWith('/ai-receptionist/')).map((p) => p.slice('/ai-receptionist/'.length));
export const POST_SLUGS = PAGE_PATHS.filter((p) => p.startsWith('/post/')).map((p) => p.slice(6));

export const HOME = {
  path: '/',
  title: 'AI Automation & Workflow Solutions | Resolvix AI',
  // [DRAFT] the live meta description was not available; written from the page copy
  description: 'Turn more leads into booked appointments with intelligent automation. Resolvix AI builds AI agents, CRM workflows and booking systems that capture, nurture and convert more leads.',
};

export function metaFor(page) {
  const img = [{ url: '/images/og-default.png', width: 1200, height: 630, alt: 'Resolvix AI' }];
  return {
    title: { absolute: page.title },
    description: page.description,
    alternates: { canonical: page.path },
    openGraph: { type: page.ogType === 'article' ? 'article' : 'website', siteName: SITE.name, title: page.title, description: page.description, url: page.path, images: img },
    twitter: { card: 'summary_large_image', title: page.title, description: page.description, images: ['/images/og-default.png'] },
  };
}
