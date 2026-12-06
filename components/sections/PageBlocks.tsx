/**
 * Blocks added to classic pages from the page builder's section library.
 *
 * A classic page keeps its template sections and may also hold `blocks[]`
 * (each with an `id`); the layout file places them with `{ id: 'block:<id>' }`.
 * Blocks render with the signature block renderer inside SgEmbed (classic
 * theme colours), fed by a context built from the classic site's own data.
 */
import { cache, type CSSProperties } from 'react';
import { loadAllItems, loadContent } from '@/lib/content';
import type { SignatureContext } from '@/lib/signature/data';
import type { SgBlock, SgLocation, SgPost, SgService } from '@/lib/signature/types';
import type { Locale } from '@/lib/types';
import { BlockView } from '@/components/signature/Blocks';
import { BLOCK_PREFIX } from '@/lib/blocks/starters';
import { SgEmbed, embedCtx } from './bridge';

type Any = Record<string, any>;

const DAYS = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
const DAY_LABEL: Record<string, string[]> = {
  zh: ['周一', '周二', '周三', '周四', '周五', '周六', '周日'],
  ko: ['월', '화', '수', '목', '금', '토', '일'],
  en: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
};

/** Weekday hours → one line, consecutive days with the same hours grouped ("Mon–Fri 9–6 · Sat 9–3"). */
function hoursLine(hours: Any | undefined, locale: string): string | undefined {
  if (!hours || typeof hours !== 'object') return undefined;
  const names = DAY_LABEL[locale] || DAY_LABEL.en;
  const parts: string[] = [];
  let i = 0;
  while (i < 7) {
    const v = hours[DAYS[i]];
    let j = i;
    while (j + 1 < 7 && hours[DAYS[j + 1]] === v) j++;
    if (v) parts.push(`${names[i]}${j > i ? `–${names[j]}` : ''} ${v}`);
    i = j + 1;
  }
  return parts.length ? parts.join(' · ') : undefined;
}

export const loadClassicBlockContext = cache(async (siteId: string, locale: Locale): Promise<SignatureContext> => {
  const [site, posts, services, testimonials] = await Promise.all([
    loadContent<Any>(siteId, locale, 'site.json'),
    loadAllItems<Any>(siteId, locale, 'blog'),
    loadAllItems<Any>(siteId, locale, 'services'),
    loadContent<Any>(siteId, locale, 'testimonials.json'),
  ]);
  const rawReviews: Any[] = Array.isArray(testimonials) ? testimonials : testimonials?.testimonials || [];
  const sgPosts: SgPost[] = (posts || [])
    .filter((p) => p && p.slug && p.published !== false)
    .sort((a, b) => String(b.publishDate || '').localeCompare(String(a.publishDate || '')))
    .map((p) => ({ slug: p.slug, title: p.title, excerpt: p.excerpt, image: p.image, category: p.category, author: p.author, publishDate: p.publishDate }));
  const sgServices: SgService[] = (services || [])
    .filter((s) => s && s.slug)
    .sort((a, b) => (a.order ?? 99) - (b.order ?? 99))
    .map((s) => ({
      slug: s.slug,
      title: s.title,
      icon: s.icon,
      head: { title: s.title, lead: s.shortDescription || s.subtitle, image: s.image },
    }));
  return {
    ...embedCtx(locale, {
      siteId,
      siteInfo: {
        locations: ((site?.locations || []) as Any[]).map((l) => ({ ...l, hoursText: l.hoursText || hoursLine(l.hours, locale) })) as SgLocation[],
      } as SignatureContext['siteInfo'],
      posts: sgPosts,
      services: sgServices,
      footer: {
        reviews: {
          items: rawReviews
            .filter((t) => !t.language || t.language === locale)
            .map((t) => ({ name: t.patientName || t.name, service: t.serviceCategory || t.condition, text: t.text || t.quote, rating: t.rating || 5 })),
        },
      } as SignatureContext['footer'],
    }),
    // classic sites have no per-clinic pages
    clinicLink: '/contact',
  } as SignatureContext;
});

/** One added block (by layout id `block:<id>`), or null when it no longer exists. */
export async function PageBlock({ siteId, locale, id, blocks, style }: { siteId: string; locale: Locale; id: string; blocks?: SgBlock[]; style?: CSSProperties }) {
  const block = (blocks || []).find((b) => `${BLOCK_PREFIX}${b.id}` === id);
  if (!block) return null;
  const ctx = await loadClassicBlockContext(siteId, locale);
  const view = (
    <SgEmbed>
      <BlockView block={block} ctx={ctx} />
    </SgEmbed>
  );
  return style ? (
    <div data-section={id} style={style}>
      {view}
    </div>
  ) : (
    view
  );
}

/** Added blocks kept in blocks[] order (classic service pages): hidden ones skipped. */
export async function ListBlocks({ siteId, locale, blocks }: { siteId: string; locale: Locale; blocks?: SgBlock[] }) {
  const list = (blocks || []).map((b, i) => ({ b, i })).filter(({ b }) => !(b as { hidden?: boolean }).hidden);
  if (!list.length) return null;
  const ctx = await loadClassicBlockContext(siteId, locale);
  return (
    <>
      {list.map(({ b, i }) => (
        <div key={i} data-section={`block-${i}`}>
          <SgEmbed>
            <BlockView block={b} ctx={ctx} />
          </SgEmbed>
        </div>
      ))}
    </>
  );
}

/**
 * All added blocks of a classic page that orders sections with CSS `order`
 * (layout index). Pages that render in layout order call PageBlock directly.
 */
export function PageBlocks({ siteId, locale, content, layout }: { siteId: string; locale: Locale; content: Any | null; layout: { sections?: Array<{ id: string }> } | null }) {
  const ids = (layout?.sections || []).map((s) => s.id);
  return (
    <>
      {ids.map((id, i) =>
        id.startsWith(BLOCK_PREFIX) ? <PageBlock key={id} siteId={siteId} locale={locale} id={id} blocks={content?.blocks} style={{ order: i }} /> : null
      )}
    </>
  );
}
