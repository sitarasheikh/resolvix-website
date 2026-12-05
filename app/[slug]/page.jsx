import { notFound } from 'next/navigation';
import PageView from '@/components/PageView';
import { ALL, TOP_SLUGS, metaFor } from '@/lib/content';

export const dynamicParams = false;
export function generateStaticParams() { return TOP_SLUGS.map((slug) => ({ slug })); }

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const page = ALL[`/${slug}`];
  return page ? metaFor(page) : {};
}

export default async function Page({ params }) {
  const { slug } = await params;
  const page = ALL[`/${slug}`];
  if (!page) notFound();
  return <PageView page={page} />;
}
