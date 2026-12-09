import { PAGE_PATHS, ALL } from '@/lib/content';
import { SITE } from '@/lib/site';

export default function sitemap() {
  const order = ['/', '/our-services', '/lead-generation', '/ai-receptionist', '/ai-receptionist/voice-ai', '/ai-receptionist/conversational-ai', '/crm-automation', '/lead-to-appointment-system', '/about', '/portfolio', '/contact', '/real-estate-ai-automation', '/dental-clinics', '/lead-generation-system', '/webinar-registration', '/home-services', '/gyms-and-fitness', '/privacy-policy', '/terms-and-conditions', '/blog'];
  const rest = PAGE_PATHS.filter((p) => !order.includes(p));
  return [...order, ...rest].map((p) => {
    const pg = ALL[p];
    const ld = pg && Array.isArray(pg.jsonld) ? pg.jsonld.find((x) => x['@type'] === 'BlogPosting') : null;
    const isPost = p.startsWith('/post/');
    return {
      url: `${SITE.url}${p === '/' ? '/' : p}`,
      lastModified: new Date((ld && (ld.dateModified || ld.datePublished)) || '2026-12-07'),
      changeFrequency: p === '/blog' ? 'weekly' : isPost ? 'monthly' : 'monthly',
      priority: p === '/' ? 1 : ['/privacy-policy', '/terms-and-conditions'].includes(p) ? 0.3 : isPost ? 0.6 : p === '/blog' ? 0.7 : 0.8,
    };
  });
}
