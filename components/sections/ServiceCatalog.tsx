/**
 * Service catalog: the "all services" section, shared by every site and skin.
 * Callers map their own data (classic servicesList + categories, or signature
 * service files) into CatalogItem / CatalogCategory and pick a variant.
 * Colours come from the skin's CSS variables (signature --pine…, classic --primary).
 */
import type { ReactNode } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import ServiceCatalogTabs from './ServiceCatalogTabs';
import '@/styles/service-catalog.css';

export const CATALOG_VARIANTS = [
  'icon-cards',
  'photo-cards',
  'compact-list',
  'alternating',
  'featured',
  'category-detail',
  'category-tabs',
  'accordion',
] as const;
export type CatalogVariant = (typeof CATALOG_VARIANTS)[number];

export interface CatalogItem {
  key: string;
  title: string;
  href: string;
  icon?: ReactNode;
  image?: string;
  description?: string;
  bullets?: string[];
  /** longer text ("what to expect") */
  detail?: string;
  tag?: string;
  featured?: boolean;
  category?: string;
}

export interface CatalogCategory {
  id: string;
  name: string;
  subtitle?: string;
  /** markdown */
  description?: string;
  image?: string;
  icon?: ReactNode;
}

export interface CatalogLabels {
  more: string;
  benefits: string;
  overview: string;
}

/** Default labels per locale; `more` overrides the link text (a trailing arrow is dropped, the layout draws one). */
export function catalogLabels(locale: string, more?: string): CatalogLabels {
  const base =
    locale === 'en'
      ? { more: 'Learn more', benefits: 'Key benefits', overview: 'What to expect' }
      : locale === 'ko'
        ? { more: '자세히 보기', benefits: '주요 장점', overview: '치료 안내' }
        : locale === 'es'
          ? { more: 'Ver más', benefits: 'Ventajas', overview: 'Qué esperar' }
          : { more: '了解更多', benefits: '主要优势', overview: '服务简介' };
  const m = more?.replace(/\s*[→>›]\s*$/, '').trim();
  return m ? { ...base, more: m } : base;
}

export function isCatalogVariant(v: unknown): v is CatalogVariant {
  return typeof v === 'string' && (CATALOG_VARIANTS as readonly string[]).includes(v);
}

function normalizeMarkdown(text: string) {
  return text
    .replace(/\r\n/g, '\n')
    .replace(/\|\s+\|(?=(?:-+:?|:?-+|[A-Za-z0-9"']))/g, '|\n|')
    .replace(/([^\n])\n-\s+/g, '$1\n\n- ')
    .replace(/([^\n])\n\*\s+/g, '$1\n\n- ');
}

const Arrow = () => (
  <svg className="svx-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <path d="M9 6l6 6-6 6" />
  </svg>
);
const Check = () => (
  <svg className="svx-check" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true">
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  </svg>
);

function IconBox({ icon, className = 'svx-ic' }: { icon?: ReactNode; className?: string }) {
  return icon ? <span className={className}>{icon}</span> : null;
}

function Pic({ item, className }: { item: CatalogItem; className: string }) {
  return (
    <div className={className}>
      {item.image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={item.image} alt={item.title} loading="lazy" />
      ) : (
        <IconBox icon={item.icon} className="svx-pic-ic" />
      )}
    </div>
  );
}

function Bullets({ items, check }: { items?: string[]; check?: boolean }) {
  if (!items?.length) return null;
  return (
    <ul className={check ? 'svx-ul svx-ul-check' : 'svx-ul'}>
      {items.map((x, i) => (
        <li key={i}>
          {check && <Check />}
          <span>{x}</span>
        </li>
      ))}
    </ul>
  );
}

const More = ({ text }: { text: string }) => (
  <span className="svx-more">
    {text}
    <Arrow />
  </span>
);

/* ── item renderers ─────────────────────────────────────────────────── */

function IconCard({ item, labels }: { item: CatalogItem; labels: CatalogLabels }) {
  return (
    <a className="svx-card svx-iconcard" href={item.href}>
      <div className="svx-card-top">
        <IconBox icon={item.icon} />
        {item.tag && <span className="svx-tag">{item.tag}</span>}
      </div>
      <h3 className="svx-t">{item.title}</h3>
      {item.bullets?.length ? <Bullets items={item.bullets} /> : item.description && <p className="svx-d svx-clamp3">{item.description}</p>}
      <More text={labels.more} />
    </a>
  );
}

function PhotoCard({ item, labels, big }: { item: CatalogItem; labels: CatalogLabels; big?: boolean }) {
  return (
    <a className={big ? 'svx-card svx-photocard svx-big' : 'svx-card svx-photocard'} href={item.href}>
      <div className="svx-photo-wrap">
        <Pic item={item} className="svx-pic" />
        {item.tag && <span className="svx-tag svx-tag-on">{item.tag}</span>}
      </div>
      <div className="svx-photo-body">
        <h3 className="svx-t">{item.title}</h3>
        {item.description && <p className={big ? 'svx-d svx-clamp3' : 'svx-d svx-clamp2'}>{item.description}</p>}
        <More text={labels.more} />
      </div>
    </a>
  );
}

function CompactRow({ item }: { item: CatalogItem }) {
  return (
    <a className="svx-row" href={item.href}>
      <IconBox icon={item.icon} />
      <span className="svx-row-body">
        <span className="svx-row-t">
          {item.title}
          {item.tag && <span className="svx-tag">{item.tag}</span>}
        </span>
        {item.description && <span className="svx-d svx-clamp2">{item.description}</span>}
      </span>
      <Arrow />
    </a>
  );
}

function AltRow({ item, index, labels }: { item: CatalogItem; index: number; labels: CatalogLabels }) {
  return (
    <article className={index % 2 ? 'svx-alt svx-alt-rev' : 'svx-alt'}>
      <Pic item={item} className="svx-pic svx-alt-pic" />
      <div className="svx-alt-body">
        <div className="svx-card-top">
          <IconBox icon={item.icon} />
          {item.tag && <span className="svx-tag">{item.tag}</span>}
        </div>
        <h3 className="svx-t svx-t-lg">{item.title}</h3>
        {item.description && <p className="svx-d">{item.description}</p>}
        <Bullets items={item.bullets} check />
        <a className="svx-btn" href={item.href}>
          {labels.more}
          <Arrow />
        </a>
      </div>
    </article>
  );
}

function DetailRow({ item, labels }: { item: CatalogItem; labels: CatalogLabels }) {
  const hasB = Boolean(item.bullets?.length);
  const hasD = Boolean(item.detail);
  return (
    <div className={hasB || hasD ? 'svx-detail' : 'svx-detail svx-detail-solo'}>
      <div className="svx-detail-main">
        <a className="svx-detail-head" href={item.href}>
          <IconBox icon={item.icon} className="svx-ic svx-ic-sq" />
          <h4 className="svx-t">{item.title}</h4>
          {item.tag && <span className="svx-tag">{item.tag}</span>}
        </a>
        <div className="svx-detail-desc">
          {item.image && (
            // eslint-disable-next-line @next/next/no-img-element
            <img className="svx-thumb" src={item.image} alt={item.title} loading="lazy" />
          )}
          {item.description && <p className="svx-d">{item.description}</p>}
        </div>
      </div>
      {hasB && (
        <div className="svx-detail-col">
          <h5 className="svx-k">{labels.benefits}</h5>
          <Bullets items={item.bullets!.slice(0, 4)} check />
        </div>
      )}
      {(hasD || !hasB) && (
        <div className="svx-detail-col">
          {hasD && <h5 className="svx-k">{labels.overview}</h5>}
          {hasD && <p className="svx-d svx-clamp3">{item.detail}</p>}
          <a className="svx-link" href={item.href}>
            {labels.more}
            <Arrow />
          </a>
        </div>
      )}
    </div>
  );
}

function AccordionItem({ item, labels }: { item: CatalogItem; labels: CatalogLabels }) {
  return (
    <details className="svx-acc">
      <summary>
        <IconBox icon={item.icon} />
        <span className="svx-acc-t">{item.title}</span>
        {item.tag && <span className="svx-tag">{item.tag}</span>}
        <svg className="svx-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="M6 9l6 6 6-6" />
        </svg>
      </summary>
      <div className="svx-acc-body">
        {item.description && <p className="svx-d">{item.description}</p>}
        <Bullets items={item.bullets} check />
        <a className="svx-link" href={item.href}>
          {labels.more}
          <Arrow />
        </a>
      </div>
    </details>
  );
}

/* ── grouping ───────────────────────────────────────────────────────── */

interface Group {
  category?: CatalogCategory;
  items: CatalogItem[];
}

function groupItems(items: CatalogItem[], categories?: CatalogCategory[]): Group[] {
  if (!categories?.length) return [{ items }];
  const known = new Set(categories.map((c) => c.id));
  const groups: Group[] = categories
    .map((category) => ({ category, items: items.filter((i) => i.category === category.id) }))
    .filter((g) => g.items.length > 0);
  const rest = items.filter((i) => !i.category || !known.has(i.category));
  if (rest.length) groups.push({ items: rest });
  return groups;
}

function CategoryHeader({ category, index, fallbackImage }: { category: CatalogCategory; index: number; fallbackImage?: string }) {
  const image = category.image || fallbackImage;
  return (
    <div className={index % 2 ? 'svx-cathead svx-cathead-rev' : 'svx-cathead'}>
      <div className="svx-cathead-text">
        <span className="svx-pill">
          {category.icon}
          <span>{category.name}</span>
        </span>
        <h3 className="svx-cat-t">{category.name}</h3>
        {category.subtitle && <p className="svx-cat-sub">{category.subtitle}</p>}
        {category.description && (
          <div className="svx-md">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>{normalizeMarkdown(category.description)}</ReactMarkdown>
          </div>
        )}
      </div>
      <div className="svx-cathead-media">
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={image} alt={category.name} loading="lazy" />
        ) : (
          <span className="svx-pic-ic">{category.icon}</span>
        )}
      </div>
    </div>
  );
}

/* ── main ───────────────────────────────────────────────────────────── */

export default function ServiceCatalog({
  variant,
  items,
  categories,
  labels,
  columns = 3,
}: {
  variant: CatalogVariant;
  items: CatalogItem[];
  categories?: CatalogCategory[];
  labels: CatalogLabels;
  /** cards per row for the card layouts (icon-cards, photo-cards, category-tabs) */
  columns?: 2 | 3 | 4;
}) {
  if (!items.length) return null;
  const gridCls = `svx-grid svx-g${[2, 3, 4].includes(columns) ? columns : 3}`;
  const v: CatalogVariant = isCatalogVariant(variant) ? variant : 'icon-cards';

  const body = (() => {
    switch (v) {
      case 'photo-cards':
        return (
          <div className={gridCls}>
            {items.map((it) => (
              <PhotoCard key={it.key} item={it} labels={labels} />
            ))}
          </div>
        );
      case 'compact-list':
        return (
          <div className="svx-rows">
            {items.map((it) => (
              <CompactRow key={it.key} item={it} />
            ))}
          </div>
        );
      case 'alternating':
        return (
          <div className="svx-alts">
            {items.map((it, i) => (
              <AltRow key={it.key} item={it} index={i} labels={labels} />
            ))}
          </div>
        );
      case 'featured': {
        const flagged = items.filter((i) => i.featured);
        const top = flagged.length ? flagged : items.slice(0, 2);
        const rest = items.filter((i) => !top.includes(i));
        return (
          <>
            <div className={top.length > 2 ? 'svx-grid svx-g3' : 'svx-grid svx-g2'}>
              {top.map((it) => (
                <PhotoCard key={it.key} item={it} labels={labels} big />
              ))}
            </div>
            {rest.length > 0 && (
              <div className="svx-grid svx-g4 svx-gap-top">
                {rest.map((it) => (
                  <a key={it.key} className="svx-card svx-mini" href={it.href}>
                    <IconBox icon={it.icon} />
                    <span className="svx-row-t">{it.title}</span>
                    <Arrow />
                  </a>
                ))}
              </div>
            )}
          </>
        );
      }
      case 'category-detail': {
        const groups = groupItems(items, categories);
        return (
          <div className="svx-cats">
            {groups.map((g, gi) => (
              <section key={g.category?.id || `g${gi}`} id={g.category?.id} className={gi % 2 ? 'svx-cat svx-cat-alt' : 'svx-cat'}>
                {g.category && (
                  <CategoryHeader category={g.category} index={gi} fallbackImage={g.items.find((i) => i.image)?.image} />
                )}
                <div className="svx-details">
                  {g.items.map((it) => (
                    <DetailRow key={it.key} item={it} labels={labels} />
                  ))}
                </div>
              </section>
            ))}
          </div>
        );
      }
      case 'category-tabs': {
        const groups = groupItems(items, categories);
        const grid = (list: CatalogItem[]) => (
          <div className={gridCls}>
            {list.map((it) => (
              <IconCard key={it.key} item={it} labels={labels} />
            ))}
          </div>
        );
        if (groups.length < 2 || !groups.some((g) => g.category)) return grid(items);
        return (
          <ServiceCatalogTabs
            tabs={groups.map((g, i) => ({ id: g.category?.id || `more-${i}`, label: g.category?.name || labels.more }))}
            panels={groups.map((g) => (
              <div key={g.category?.id || 'rest'}>
                {g.category?.subtitle && <p className="svx-tab-lead">{g.category.subtitle}</p>}
                {grid(g.items)}
              </div>
            ))}
          />
        );
      }
      case 'accordion': {
        const groups = groupItems(items, categories);
        return (
          <div className="svx-accs">
            {groups.map((g, gi) => (
              <div key={g.category?.id || `g${gi}`} className="svx-acc-group">
                {g.category && (
                  <h3 className="svx-acc-group-t">
                    {g.category.icon}
                    <span>{g.category.name}</span>
                  </h3>
                )}
                {g.items.map((it) => (
                  <AccordionItem key={it.key} item={it} labels={labels} />
                ))}
              </div>
            ))}
          </div>
        );
      }
      case 'icon-cards':
      default:
        return (
          <div className={gridCls}>
            {items.map((it) => (
              <IconCard key={it.key} item={it} labels={labels} />
            ))}
          </div>
        );
    }
  })();

  return (
    <div className={`svx svx-v-${v}`} data-variant={v}>
      {body}
    </div>
  );
}
