import { PAGE_PATHS } from '@/lib/content';
import { SITE } from '@/lib/site';

export default function sitemap() {
  const order = ['/', '/our-services', '/lead-generation', '/ai-receptionist', '/ai-receptionist/voice-ai', '/ai-receptionist/conversational-ai', '/crm-automation', '/lead-to-appointment-system', '/about', '/portfolio', '/contact', '/real-estate-ai-automation', '/dental-clinics', '/lead-generation-system', '/webinar-registration', '/home-services', '/gyms-and-fitness', '/privacy-policy', '/terms-and-conditions', '/blog'];
  const rest = PAGE_PATHS.filter((p) => !order.includes(p));
  return [...order, ...rest].map((p) => ({
    url: `${SITE.url}${p === '/' ? '/' : p}`,
    lastModified: new Date('2026-12-01'),
    priority: p === '/' ? 1 : ['/privacy-policy', '/terms-and-conditions'].includes(p) ? 0.5 : 0.8,
  }));
}
