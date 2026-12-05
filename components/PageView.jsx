import { Blocks } from './Blocks';
import Hero, { Backdrop, Crumbs } from './Hero';
import Cta from './Cta';
import { SITE } from '@/lib/site';

const LEGAL = ['/privacy-policy', '/terms-and-conditions'];
export function trailFor(page) {
  if (page.path.startsWith('/post/')) return [{ label: 'Blog', href: '/blog' }, { label: page.crumb }];
  if (page.parent) return [{ label: page.parent.label, href: page.parent.href }, { label: page.crumb }];
  return [{ label: page.crumb }];
}

function faqLd(page) {
  const items = [];
  page.sections.forEach((s) => s.blocks.forEach((b) => { if (b.t === 'faq') b.items.forEach((q) => items.push({ '@type': 'Question', name: q.q, acceptedAnswer: { '@type': 'Answer', text: q.a.replace(/<[^>]+>/g, '') } })); }));
  return items.length ? { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: items } : null;
}

export default function PageView({ page }) {
  const trail = trailFor(page);
  const crumbLd = {
    '@context': 'https://schema.org', '@type': 'BreadcrumbList',
    itemListElement: [{ label: 'Home', href: '/' }, ...trail].map((t, i) => ({ '@type': 'ListItem', position: i + 1, name: t.label, item: `${SITE.url}${t.href || page.path}` })),
  };
  const article = LEGAL.includes(page.path) || page.path.startsWith('/post/');
  const cls = page.path.startsWith('/post/') ? 'post' : 'legal';
  return (
    <>
      {page.hero ? <Hero page={page} trail={trail} /> : null}
      {article && !page.hero ? (
        <section className="hero hero--article">
          <Backdrop />
          <div className="container"><div className={`${cls} stack hero-in`}><Crumbs trail={trail} /><Blocks blocks={page.sections[0].blocks} /></div></div>
        </section>
      ) : null}
      {(article && !page.hero ? page.sections.slice(1) : page.sections).map((s, i) => (
        <section key={i} id={s.id || undefined} className={`section${s.theme === 'tint' ? ' section--tint' : s.theme === 'gradient' ? ' section--dark on-dark' : ''}`}>
          <div className="container"><Blocks blocks={s.blocks} dark={s.theme === 'gradient'} /></div>
        </section>
      ))}
      <Cta title={page.cta ? page.cta.title : undefined} text={page.cta ? page.cta.text : 'If you want to capture leads more consistently, follow up faster or reduce repetitive manual work, I would be happy to learn about your business and discuss a practical first step.'} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(crumbLd) }} />
      {page.service ? <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ '@context': 'https://schema.org', '@type': 'Service', name: page.service.name, serviceType: page.service.type, description: page.description, provider: { '@type': 'Organization', name: SITE.name, url: SITE.url }, url: `${SITE.url}${page.path}` }) }} /> : null}
      {faqLd(page) ? <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd(page)) }} /> : null}
      {(page.jsonld || []).map((j, i) => <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(j) }} />)}
    </>
  );
}
