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
  title: 'AI Automation Agency & AI Receptionist | Resolvix AI',
  description: 'Resolvix AI is an AI automation agency. We build AI receptionists, 24/7 AI lead follow-up and appointment booking that answers every enquiry and fills your calendar.',
};

export function metaFor(page) {
  const img = [{ url: '/images/og-default.png', width: 1200, height: 630, alt: page.title }];
  const isPost = page.ogType === 'article';
  const ld = Array.isArray(page.jsonld) ? page.jsonld.find((x) => x['@type'] === 'BlogPosting') : null;
  const og = { type: isPost ? 'article' : 'website', siteName: SITE.name, locale: 'en_US', title: page.title, description: page.description, url: page.path, images: img };
  if (isPost && ld) { og.publishedTime = ld.datePublished; og.modifiedTime = ld.dateModified || ld.datePublished; og.authors = [SITE.name]; }
  return {
    title: { absolute: page.title },
    description: page.description,
    alternates: { canonical: page.path },
    openGraph: og,
    twitter: { card: 'summary_large_image', title: page.title, description: page.description, images: ['/images/og-default.png'] },
  };
}
