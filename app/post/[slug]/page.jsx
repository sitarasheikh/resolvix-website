import { notFound } from 'next/navigation';
import PageView from '@/components/PageView';
import { ALL, POST_SLUGS, metaFor } from '@/lib/content';

export const dynamicParams = false;
export function generateStaticParams() { return POST_SLUGS.map((slug) => ({ slug })); }

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const page = ALL[`/post/${slug}`];
  return page ? metaFor(page) : {};
}

export default async function Page({ params }) {
  const { slug } = await params;
  const page = ALL[`/post/${slug}`];
  if (!page) notFound();
  return <PageView page={page} />;
}
