import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getRequestSiteId } from '@/lib/content';
import { isSignature } from '@/lib/signature/skin';
import { loadSignatureContext, signatureMetadata } from '@/lib/signature/data';
import { SignatureClinic } from '@/components/signature/Pages';
import type { Locale } from '@/lib/types';

// One page per clinic location (site.json -> locations[]): intro, hours,
// map, services and a booking button that preselects this clinic.
interface ClinicPageProps {
  params: { locale: Locale; id: string };
}

export async function generateMetadata({ params }: ClinicPageProps): Promise<Metadata> {
  const siteId = await getRequestSiteId();
  if (!(await isSignature(siteId))) return {};
  const ctx = await loadSignatureContext(siteId, params.locale);
  const loc = (ctx.siteInfo.locations || []).find((l) => l.id === params.id);
  if (!loc) return {};
  return signatureMetadata({
    siteId,
    locale: params.locale,
    slug: `clinics/${loc.id}`,
    path: `/clinics/${loc.id}`,
    seo: {
      title: [loc.name, loc.brand, loc.area].filter(Boolean).join(' · '),
      description: loc.intro,
    },
  });
}

export default async function ClinicPage({ params }: ClinicPageProps) {
  const siteId = await getRequestSiteId();
  if (!(await isSignature(siteId))) notFound();
  return <SignatureClinic siteId={siteId} locale={params.locale} id={params.id} />;
}
