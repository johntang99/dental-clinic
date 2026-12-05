import { getSites } from '@/lib/sites';
import { getSession } from '@/lib/admin/auth';
import { filterSitesForUser } from '@/lib/admin/permissions';
import PageBuilder from '@/components/admin/page-builder/PageBuilder';

export default async function AdminPageBuilderPage({
  searchParams,
}: {
  searchParams?: { siteId?: string; locale?: string; page?: string };
}) {
  const session = await getSession();
  const sites = await getSites();
  const visibleSites = session ? filterSitesForUser(sites, session.user) : sites;
  const selectedSite = visibleSites.find((site) => site.id === searchParams?.siteId) || visibleSites[0];
  if (!selectedSite) {
    return <p className="text-sm text-gray-500">No sites available.</p>;
  }
  return (
    <PageBuilder
      key={selectedSite.id}
      sites={visibleSites.map((s) => ({
        id: s.id,
        name: s.name,
        defaultLocale: s.defaultLocale,
        supportedLocales: s.supportedLocales,
      }))}
      initialSiteId={selectedSite.id}
      initialLocale={searchParams?.locale || selectedSite.defaultLocale || 'en'}
      initialPage={searchParams?.page}
    />
  );
}
