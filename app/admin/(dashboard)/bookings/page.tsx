import { BookingsManager } from '@/components/admin/BookingsManager';
import { getSites } from '@/lib/sites';
import { getSession } from '@/lib/admin/auth';
import { filterSitesForUser } from '@/lib/admin/permissions';

export default async function AdminBookingsPage({
  searchParams,
}: {
  searchParams?: { siteId?: string; locale?: string };
}) {
  const session = await getSession();
  const sites = await getSites();
  const visibleSites = session ? filterSitesForUser(sites, session.user) : sites;
  // Keep the site chosen elsewhere in the admin (sidebar links carry ?siteId=).
  const requestedSiteId = searchParams?.siteId || '';
  const selectedSiteId =
    visibleSites.find((site) => site.id === requestedSiteId)?.id || visibleSites[0]?.id || '';
  return <BookingsManager sites={visibleSites} selectedSiteId={selectedSiteId} />;
}
