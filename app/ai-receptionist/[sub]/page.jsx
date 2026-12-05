import { notFound } from 'next/navigation';
import PageView from '@/components/PageView';
import { ALL, SUB_SLUGS, metaFor } from '@/lib/content';

// Nested service pages: /ai-receptionist/voice-ai and /ai-receptionist/conversational-ai
export const dynamicParams = false;
export function generateStaticParams() { return SUB_SLUGS.map((sub) => ({ sub })); }

export async function generateMetadata({ params }) {
  const { sub } = await params;
  const page = ALL[`/ai-receptionist/${sub}`];
  return page ? metaFor(page) : {};
}

export default async function Page({ params }) {
  const { sub } = await params;
  const page = ALL[`/ai-receptionist/${sub}`];
  if (!page) notFound();
  return <PageView page={page} />;
}
