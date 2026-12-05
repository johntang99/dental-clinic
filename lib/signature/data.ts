import { cache } from 'react';
import { loadAllItems, loadContent, loadPageContent } from '@/lib/content';
import { buildPageMetadata } from '@/lib/seo';
import type { Locale } from '@/lib/types';
import type { SgFooter, SgHeader, SgPage, SgPost, SgService, SgSiteInfo } from './types';
import { getUi, type SignatureUi } from './i18n';

/** Prefix internal links with the locale; leave tel:, mailto:, http(s) and #anchors alone. */
export function localizeUrl(url: string | undefined, locale: Locale): string {
  if (!url) return '#';
  if (!url.startsWith('/')) return url;
  if (url === `/${locale}` || url.startsWith(`/${locale}/`)) return url;
  return url === '/' ? `/${locale}` : `/${locale}${url}`;
}

export interface SignatureContext {
  siteId: string;
  locale: Locale;
  ui: SignatureUi;
  siteInfo: SgSiteInfo;
  header: SgHeader;
  footer: SgFooter;
  services: SgService[];
  posts: SgPost[];
}

export const loadSignatureContext = cache(
  async (siteId: string, locale: Locale): Promise<SignatureContext> => {
    const [siteInfo, header, footer, services, posts] = await Promise.all([
      loadContent<SgSiteInfo>(siteId, locale, 'site.json'),
      loadContent<SgHeader>(siteId, locale, 'header.json'),
      loadContent<SgFooter>(siteId, locale, 'footer.json'),
      loadAllItems<SgService>(siteId, locale, 'services'),
      loadAllItems<SgPost>(siteId, locale, 'blog'),
    ]);
    return {
      siteId,
      locale,
      ui: getUi(locale),
      siteInfo: siteInfo || {},
      header: header || {},
      footer: footer || {},
      services: [...(services || [])]
        .filter((s) => s && s.slug)
        .sort((a, b) => (a.order ?? 99) - (b.order ?? 99)),
      posts: [...(posts || [])]
        .filter((p) => p && p.slug && p.published !== false)
        .sort(
          (a, b) =>
            (b.publishDate || '').localeCompare(a.publishDate || '') || a.slug.localeCompare(b.slug)
        ),
    };
  }
);

export const loadSignaturePage = cache(
  async (siteId: string, locale: Locale, page: string) =>
    loadPageContent<SgPage>(page, locale, siteId)
);

export async function signatureMetadata(args: {
  siteId: string;
  locale: Locale;
  slug: string;
  path: string;
  seo?: { title?: string; description?: string } | null;
  fallbackTitle?: string;
  absoluteTitle?: boolean;
}) {
  const meta = await buildPageMetadata({
    siteId: args.siteId,
    locale: args.locale,
    slug: args.slug,
    title: args.seo?.title || args.fallbackTitle,
    description: args.seo?.description,
    pathWithoutLocale: args.path,
  });
  if (args.absoluteTitle && args.seo?.title) {
    return { ...meta, title: { absolute: args.seo.title } };
  }
  return meta;
}
