import HomePage from '@/components/HomePage';
import { HOME, metaFor } from '@/lib/content';
import { SITE } from '@/lib/site';

export const metadata = metaFor(HOME);

export default function Page() {
  const ld = { '@context': 'https://schema.org', '@type': 'WebSite', name: SITE.name, url: SITE.url };
  return (
    <>
      <HomePage />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
    </>
  );
}
