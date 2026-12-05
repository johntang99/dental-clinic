import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getRequestSiteId } from '@/lib/content';
import { isSignature } from '@/lib/signature/skin';
import { loadSignaturePage, signatureMetadata } from '@/lib/signature/data';
import { SignatureStandard } from '@/components/signature/Pages';
import type { Locale } from '@/lib/types';

// Team page. Signature-skin sites only; classic sites keep the team on /about.
interface TeamPageProps {
  params: { locale: Locale };
}

export async function generateMetadata({ params }: TeamPageProps): Promise<Metadata> {
  const siteId = await getRequestSiteId();
  if (!(await isSignature(siteId))) return {};
  const page = await loadSignaturePage(siteId, params.locale, 'team');
  return signatureMetadata({ siteId, locale: params.locale, slug: 'team', path: '/team', seo: page?.seo });
}

export default async function TeamPage({ params }: TeamPageProps) {
  const siteId = await getRequestSiteId();
  if (!(await isSignature(siteId))) notFound();
  return <SignatureStandard siteId={siteId} locale={params.locale} page="team" />;
}
