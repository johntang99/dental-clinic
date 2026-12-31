import type { ReactNode } from 'react';
import { Fragment } from 'react';
import { buildFaqSchema, pruneSchema } from '@/lib/structured-data';
import { localizeUrl, type SignatureContext } from '@/lib/signature/data';
import type { SgBlock, SgButton, SgLocation, SgPost } from '@/lib/signature/types';
import { Ic } from './Icons';
import BookingForm from './BookingForm';
import ReviewsCarousel from './ReviewsCarousel';
import ServiceCatalog, { catalogLabels, isCatalogVariant, type CatalogItem } from '@/components/sections/ServiceCatalog';
import TestimonialsSection from '@/components/sections/TestimonialsSection';
import BlogPreviewSection from '@/components/sections/BlogPreviewSection';
import HowItWorksSection from '@/components/sections/HowItWorksSection';
import WhyChooseUsSection from '@/components/sections/WhyChooseUsSection';
import StatisticsSection from '@/components/sections/StatisticsSection';
import CTASection from '@/components/sections/CTASection';
import GalleryPreviewSection from '@/components/sections/GalleryPreviewSection';
import ConditionsSection from '@/components/sections/ConditionsSection';
import FirstVisitSection from '@/components/sections/FirstVisitSection';
import SeoHubLinksSection from '@/components/sections/SeoHubLinksSection';
import CaseStudiesPreviewSection from '@/components/sections/CaseStudiesPreviewSection';
import { Hx, lucideFor } from '@/components/sections/bridge';
import { Icon } from '@/components/ui';
import { classicLayout } from '@/lib/section-layouts';
import { SPRITE } from './Icons';

export interface BlockExtras {
  /** pages/book.json `form` — labels and options for the booking block */
  form?: Record<string, any>;
  /** current service slug, excluded from related-services */
  currentSlug?: string;
  /** preselected clinic id for the booking form (from ?clinic=) */
  clinic?: string;
  /** where a clinic card's details button goes (sites without /clinics/<id> pages) */
  clinicLink?: string;
}

type Ctx = SignatureContext & BlockExtras;

/* ------------------------------------------------------------------ atoms */

export function Note({ text, style }: { text?: string; style?: React.CSSProperties }) {
  if (!text) return null;
  return (
    <span className="ph-note" style={style}>
      {text}
    </span>
  );
}

export function Btn({ b, locale, className }: { b: SgButton; locale: Ctx['locale']; className?: string }) {
  return (
    <a
      className={[className ?? 'btn', b.ghost ? 'ghost' : ''].filter(Boolean).join(' ')}
      href={localizeUrl(b.url, locale)}
      data-track={b.track}
    >
      {b.icon && <Ic name={b.icon} />}
      {b.text}
    </a>
  );
}

export function Ph({
  image,
  alt,
  icon,
  caption,
  className = 'ph',
  style,
  eager,
}: {
  image?: string;
  alt?: string;
  icon?: string;
  caption?: string;
  className?: string;
  style?: React.CSSProperties;
  eager?: boolean;
}) {
  return (
    <figure className={className} data-ic={icon} style={style}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth=".9" aria-hidden="true">
        <use href={`#i-${icon || 'tooth'}`} />
      </svg>
      {image && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={image} alt={alt || ''} loading={eager ? 'eager' : 'lazy'} />
      )}
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}

function Band({ bg, className, children }: { bg?: string; className?: string; children: ReactNode }) {
  return (
    <div className={['band', bg, className].filter(Boolean).join(' ')}>
      <div className="wrap">{children}</div>
    </div>
  );
}

function SecH({ title, text, button, locale }: { title?: string; text?: string; button?: SgButton; locale: Ctx['locale'] }) {
  if (!title && !text && !button) return null;
  return (
    <div className="sec-h">
      {title && <h2>{title}</h2>}
      {text && <p className="mute">{text}</p>}
      {button && <Btn b={{ ...button, ghost: true }} locale={locale} />}
    </div>
  );
}

function Lines({ text }: { text?: string }) {
  if (!text) return null;
  const parts = text.split('\n');
  return (
    <>
      {parts.map((p, i) => (
        <Fragment key={i}>
          {p}
          {i < parts.length - 1 && <br />}
        </Fragment>
      ))}
    </>
  );
}

/** Sprite icon when the name is one of ours, else a lucide icon (content from classic sites). */
function CardIcon({ name }: { name?: string }) {
  if (!name || SPRITE.includes(`id="i-${name}"`)) return <Ic name={name} />;
  return <Icon name={name} className="ic" />;
}

/** Booking bar in a classic layout (shared by the cta block and page.cta). */
export function CtaClassic({ ctx, block, layout }: { ctx: Ctx; block?: SgBlock; layout: string }) {
  const c = { ...(ctx.footer.cta || {}), ...(block || {}) };
  if (!c.title) return null;
  const btn = (b?: SgButton) => (b ? { text: b.text, link: localizeUrl(b.url, ctx.locale) } : undefined);
  return (
    <Hx>
      <CTASection variant={layout as any} title={c.title} subtitle={c.text} primaryCta={btn(c.buttons?.[0])} secondaryCta={btn(c.buttons?.[1])} image={(c as { image?: string }).image} />
    </Hx>
  );
}

/** Chinese copy uses full-width brackets; other languages get plain ones. */
export function paren(text: string | undefined, locale: string) {
  if (!text) return '';
  return locale === 'zh' ? `（${text}）` : ` (${text})`;
}

function formatMonth(date: string | undefined, locale: string) {
  if (!date) return '';
  const d = new Date(`${date}T12:00:00Z`);
  if (Number.isNaN(d.getTime())) return date;
  const tag = locale === 'zh' ? 'zh-CN' : locale === 'ko' ? 'ko-KR' : locale;
  return new Intl.DateTimeFormat(tag, { year: 'numeric', month: 'long', timeZone: 'UTC' }).format(d);
}

/* --------------------------------------------------------------- molecules */

export function mapsUrl(loc: SgLocation) {
  return `https://www.google.com/maps/search/?api=1&query=${loc.mapQuery || encodeURIComponent(loc.addressFull || loc.address || '')}`;
}

export function ClinicCard({ loc, ctx }: { loc: SgLocation; ctx: Ctx }) {
  const { ui, locale } = ctx;
  return (
    <div className="clinic">
      <Ph image={loc.image} alt={loc.name} icon="pin" caption={loc.area} />
      <div className="body">
        <div>
          <h3 style={{ margin: 0 }}>{loc.name}</h3>
          {loc.brand && <div className="en">{loc.brand}</div>}
        </div>
        <ClinicInfo loc={loc} locale={locale} />
        <div className="row">
          <a className="btn" href={localizeUrl(ctx.clinicLink || `/clinics/${loc.id}`, locale)}>
            {ui.clinicDetails}
          </a>
          <a className="btn ghost" href={mapsUrl(loc)} target="_blank" rel="noopener" data-track={`map_${loc.id}`}>
            {ui.navigate}
          </a>
        </div>
      </div>
    </div>
  );
}

export function ClinicInfo({ loc, transit = true, locale }: { loc: SgLocation; transit?: boolean; locale: string }) {
  return (
    <div className="info">
      <div>
        <Ic name="pin" />
        <span>{loc.addressFull || `${loc.address}, ${loc.city}`}</span>
      </div>
      <div>
        <Ic name="phone" />
        <span>
          <a href={`tel:${loc.phoneRaw || loc.phone}`} data-track={`call_${loc.id}`} style={{ textDecoration: 'none' }}>
            <b>{loc.phone}</b>
          </a>
          {paren(loc.languagesLabel, locale)}
        </span>
      </div>
      {loc.hoursText && (
        <div>
          <Ic name="clock" />
          <span>{loc.hoursText}</span>
        </div>
      )}
      {transit && loc.transit?.text && (
        <div>
          <Ic name={loc.transit.icon || 'pin'} />
          <span>{loc.transit.text}</span>
        </div>
      )}
    </div>
  );
}

export function ClinicMini({ loc, ctx }: { loc: SgLocation; ctx: Ctx }) {
  return (
    <div className="card">
      <h3 style={{ margin: 0 }}>{loc.name}</h3>
      {loc.brand && (
        <div className="mute" style={{ fontSize: 14 }}>
          {loc.brand}
        </div>
      )}
      <div style={{ marginTop: 12 }}>
        <ClinicInfo loc={loc} transit={false} locale={ctx.locale} />
      </div>
      <div className="row" style={{ marginTop: 14 }}>
        <a className="btn ghost" href={mapsUrl(loc)} target="_blank" rel="noopener" data-track={`map_${loc.id}`}>
          {ctx.ui.mapNavigate}
        </a>
      </div>
    </div>
  );
}

export function ArticleCard({ post, ctx }: { post: SgPost; ctx: Ctx }) {
  return (
    <a className="card art art-card" href={localizeUrl(`/blog/${post.slug}`, ctx.locale)}>
      <Ph image={post.image} icon={post.icon || 'book'} />
      <div>
        {post.category && <span className="tag">{post.category}</span>}
        <h3>{post.title}</h3>
        <p className="mute">{post.excerpt}</p>
        <small className="mute">
          {[post.author, formatMonth(post.publishDate, ctx.locale)].filter(Boolean).join(' · ')}
        </small>
      </div>
    </a>
  );
}

export function Reviews({ ctx, block, clinic }: { ctx: Ctx; block?: SgBlock; clinic?: string }) {
  const r = { ...(ctx.footer.reviews || {}), ...(block || {}) };
  // On a clinic page show that clinic's reviews (when there are enough of them).
  if (clinic && Array.isArray(r.items)) {
    const own = r.items.filter((it: { clinic?: string }) => it.clinic === clinic);
    if (own.length >= 3) r.items = own;
  }
  return (
    <div className="rev">
      <div className="stack-txt">
        {r.tag && (
          <span className="tag" style={{ alignSelf: 'flex-start' }}>
            {r.tag}
          </span>
        )}
        <h2>{r.title}</h2>
        <div className="stars" aria-hidden="true">
          ★★★★★
        </div>
        <p className="mute">{r.text}</p>
        {r.button && (
          <a className="btn ghost" href={localizeUrl(r.button.url, ctx.locale)} style={{ alignSelf: 'flex-start' }}>
            {r.button.text}
          </a>
        )}
      </div>
      {Array.isArray(r.items) && r.items.length > 0 ? (
        <div className="rev-right">
          <ReviewsCarousel items={r.items} interval={r.interval} label={r.title} />
          {r.sampleNote && <small className="rev-note">{r.sampleNote}</small>}
        </div>
      ) : (
        <div className="rev-cards">
          {[92, 80, 60].map((w, i) => (
            <div key={i}>
              <span className="stars" style={{ fontSize: 15 }} aria-hidden="true">
                ★★★★★
              </span>
              <span className="sk" style={{ width: `${w}%` }} />
              <span className="sk" style={{ width: `${w - 12}%` }} />
              <span className="sk" style={{ width: `${w - 32}%` }} />
              <small style={{ display: 'block', marginTop: 12 }}>{r.placeholder}</small>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function CtaBand({ ctx, block }: { ctx: Ctx; block?: SgBlock }) {
  const c = { ...(ctx.footer.cta || {}), ...(block || {}) };
  if (!c.title) return null;
  return (
    <div className="band cta">
      <div className="wrap">
        <div>
          <h2 style={{ color: '#fff' }}>{c.title}</h2>
          {c.text && <p style={{ opacity: 0.85, marginTop: 8 }}>{c.text}</p>}
        </div>
        <div className="row">
          {(c.buttons || []).map((b: SgButton, i: number) => (
            <Btn key={b.url + i} b={{ ...b, ghost: i > 0 }} locale={ctx.locale} />
          ))}
        </div>
      </div>
    </div>
  );
}

function FaqList({ items }: { items: Array<{ q: string; a: string }> }) {
  return (
    <div>
      {items.map((f, i) => (
        <details key={f.q} open={i === 0}>
          <summary>{f.q}</summary>
          <p>{f.a}</p>
        </details>
      ))}
    </div>
  );
}

export function FaqSchema({ items }: { items: Array<{ q: string; a: string }> }) {
  const schema = buildFaqSchema(items.map((f) => ({ question: f.q, answer: f.a })));
  if (!schema) return null;
  return (
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(pruneSchema(schema)) }} />
  );
}

/* ------------------------------------------------------------------ blocks */

function renderBlock(b: SgBlock, ctx: Ctx, key: number): ReactNode {
  /** the site's service file behind a /services/<slug> link (photo for card layouts) */
  const serviceFor = (href?: string) => {
    const slug = /\/services\/([a-z0-9-]+)\/?$/.exec(href || '')?.[1];
    return slug ? ctx.services.find((x) => x.slug === slug) : undefined;
  };
  const { locale, ui } = ctx;
  switch (b.type) {
    case 'stats': {
      const layout = classicLayout('stats', b.variant);
      if (layout)
        return (
          <Hx key={key}>
            <StatisticsSection
              variant={layout as any}
              title={b.title}
              stats={(b.items || []).map((s: any) => ({ number: `${s.value}${s.unit || ''}`, label: s.label, icon: lucideFor(s.icon || 'star') }))}
            />
          </Hx>
        );
      return (
        <div key={key} className={`band ${b.bg || 'dark'}`}>
          <div className="wrap stats">
            {(b.items || []).map((s: any) => (
              <div key={s.label}>
                <b>
                  {s.value}
                  {s.unit && <small style={{ fontSize: '.45em' }}>{s.unit}</small>}
                </b>
                <span className="mute">
                  {s.label}
                  {s.note && <span className="ph-note">{s.note}</span>}
                </span>
              </div>
            ))}
          </div>
        </div>
      );
    }

    case 'programs':
      return (
        <Band key={key} bg={b.bg}>
          <SecH title={b.title} text={b.text} locale={locale} />
          <div className="prog">
            {(b.items || []).map((p: any) => (
              <a key={p.href} href={localizeUrl(p.href, locale)}>
                <Ph image={p.image} alt={p.alt} icon={p.icon} />
                <div className="body">
                  {p.tag && <span className="tag">{p.tag}</span>}
                  <h3>{p.title}</h3>
                  <p className="mute">{p.text}</p>
                  <span className="go">{p.more}</span>
                </div>
              </a>
            ))}
          </div>
        </Band>
      );

    case 'doctor':
      return (
        <div key={key} className={['band', b.bg].filter(Boolean).join(' ')}>
          <div className="wrap dr">
            <div className="portrait dr-photo">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {b.photo && <img src={b.photo} alt={b.photoAlt || b.name} loading="lazy" />}
            </div>
            <div className="stack-txt">
              {b.tag && <span className="tag" style={{ alignSelf: 'flex-start' }}>{b.tag}</span>}
              <h2>{b.name}</h2>
              {b.lead && <p className="lead">{b.lead}</p>}
              {(b.paragraphs || []).map((p: any, i: number) => (
                <p key={i} className={p.muted ? 'mute' : undefined}>
                  {p.text}
                  {p.note && <span className="ph-note sk-note">{p.note}</span>}
                </p>
              ))}
              {b.cv?.length > 0 && (
                <dl className="cv">
                  {b.cv.map((row: any) => (
                    <Fragment key={row.k}>
                      <dt>{row.k}</dt>
                      <dd>{row.v}</dd>
                    </Fragment>
                  ))}
                </dl>
              )}
              {(b.cert || b.certs?.length > 0) && (
                <div className="certs">
                  {[b.cert, ...(b.certs || [])].filter(Boolean).map((c: any) => (
                    <div className="cert" key={c.image}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={c.image} alt={c.alt || ''} loading="lazy" />
                      <div>
                        {c.tag && <span className="tag">{c.tag}</span>}
                        <b>{c.title}</b>
                        {c.text && <p className="mute" style={{ fontSize: 14 }}>{c.text}</p>}
                      </div>
                    </div>
                  ))}
                </div>
              )}
              {b.card && (
                <div className="schema">
                  <b>{b.card.title}</b>
                  <dl>
                    {(b.card.rows || []).map((row: any) => (
                      <Fragment key={row.k}>
                        <dt>{row.k}</dt>
                        <dd>
                          {row.v}
                          {row.note && <span className="ph-note sk-note">{row.note}</span>}
                        </dd>
                      </Fragment>
                    ))}
                  </dl>
                </div>
              )}
              {b.quote && (
                <blockquote className="quote">
                  {b.quote.text}
                  <small>{b.quote.source}</small>
                </blockquote>
              )}
              {b.buttons?.length > 0 && (
                <div className="row">
                  {b.buttons.map((btn: SgButton) => (
                    <Btn key={btn.url} b={btn} locale={locale} />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      );

    case 'services-grid':
      return (
        <Band key={key} bg={b.bg}>
          <SecH title={b.title} text={b.text} button={b.button} locale={locale} />
          <ServiceCatalog
            variant={isCatalogVariant(b.variant) ? b.variant : 'icon-cards'}
            columns={b.cols || 4}
            items={(b.items || []).map((s: any, i: number) => ({
              key: `${i}-${s.title}`,
              title: s.title,
              href: localizeUrl(s.href, locale),
              icon: <CardIcon name={s.icon} />,
              image: s.image || serviceFor(s.href)?.head?.image,
              description: s.text,
              tag: s.tag,
              featured: Boolean(s.featured),
            }))}
            labels={catalogLabels(locale, ui.more)}
          />
        </Band>
      );

    case 'services-hub': {
      const variant = isCatalogVariant(b.variant) ? b.variant : 'icon-cards';
      const items: CatalogItem[] = ctx.services.map((s) => ({
        key: s.slug,
        title: s.hubTitle || s.title,
        href: localizeUrl(`/services/${s.slug}`, locale),
        icon: <CardIcon name={s.icon} />,
        image: s.head?.image,
        description: s.head?.lead,
        bullets: s.list,
        tag: s.tag ? `${s.tag}${b.tagSuffix ?? ui.featuredSuffix}` : undefined,
        featured: Boolean(s.featured),
      }));
      return (
        <Band key={key} bg={b.bg}>
          <SecH title={b.title} text={b.text} locale={locale} />
          <ServiceCatalog
            variant={variant}
            items={items}
            columns={b.cols || 3}
            labels={catalogLabels(locale, ui.more)}
          />
        </Band>
      );
    }

    case 'related-services': {
      const others = ctx.services
        .filter((s) => s.slug !== ctx.currentSlug && !s.featured)
        .slice(0, b.limit || 4);
      if (!others.length) return null;
      const variant = isCatalogVariant(b.variant) ? b.variant : 'icon-cards';
      return (
        <Band key={key} bg={b.bg}>
          <SecH title={b.title} button={b.button} locale={locale} />
          <ServiceCatalog
            variant={variant}
            columns={b.cols || 4}
            items={others.map((s) => ({
              key: s.slug,
              title: s.title,
              href: localizeUrl(`/services/${s.slug}`, locale),
              icon: <CardIcon name={s.icon} />,
              image: s.head?.image,
              // the original block shows only icon + name; text appears in layouts built around it
              description: variant === 'icon-cards' ? undefined : s.head?.lead,
              bullets: variant === 'icon-cards' ? undefined : s.list,
            }))}
            labels={catalogLabels(locale, ui.more)}
          />
        </Band>
      );
    }

    case 'clinics':
      return (
        <Band key={key} bg={b.bg}>
          <SecH title={b.title} text={b.text} locale={locale} />
          <div className="g2">
            {(ctx.siteInfo.locations || []).map((loc) => (
              <ClinicCard key={loc.id} loc={loc} ctx={ctx} />
            ))}
          </div>
        </Band>
      );

    case 'reviews': {
      const layout = classicLayout('reviews', b.variant);
      if (layout) {
        const r = { ...(ctx.footer.reviews || {}), ...b };
        return (
          <Hx key={key}>
            <TestimonialsSection
              variant={layout as any}
              badge={r.tag}
              title={r.title || ''}
              subtitle={r.text}
              testimonials={(r.items || []).map((it: any) => ({ quote: it.text, name: it.name, condition: [it.service, it.clinic].filter(Boolean).join(' · ') }))}
              moreLink={r.button ? { text: r.button.text, url: localizeUrl(r.button.url, locale) } : undefined}
            />
          </Hx>
        );
      }
      return (
        <Band key={key} bg={b.bg}>
          <Reviews ctx={ctx} block={{ ...b, type: undefined as any, bg: undefined }} />
        </Band>
      );
    }

    case 'articles': {
      const posts = b.limit ? ctx.posts.slice(0, b.limit) : ctx.posts;
      const layout = classicLayout('articles', b.variant);
      if (layout)
        return (
          <Hx key={key}>
            <BlogPreviewSection
              locale={locale}
              variant={layout as any}
              badge={b.tag}
              title={b.title}
              subtitle={b.text}
              posts={posts.map((p) => ({ slug: p.slug, type: 'article' as const, image: p.image || '', category: p.category || '', title: p.title, excerpt: p.excerpt || '', author: p.author, publishDate: p.publishDate, readTime: p.readTime }))}
              moreLink={b.button ? { text: b.button.text, url: b.button.url } : undefined}
            />
          </Hx>
        );
      return (
        <Band key={key} bg={b.bg}>
          <SecH title={b.title} button={b.button} locale={locale} />
          <div className="g3">
            {posts.map((p) => (
              <ArticleCard key={p.slug} post={p} ctx={ctx} />
            ))}
          </div>
        </Band>
      );
    }

    case 'faq':
      return (
        <Band key={key} bg={b.bg}>
          <FaqSchema items={b.items || []} />
          <div className="split" style={b.align === 'start' ? { alignItems: 'start' } : undefined}>
            <div className="stack-txt">
              <h2>{b.title}</h2>
              {(b.text || b.note) && (
                <p className="mute">
                  {b.text}
                  {b.note && <span className="ph-note sk-note">{b.note}</span>}
                </p>
              )}
              {b.button && (
                <a className="btn" href={localizeUrl(b.button.url, locale)} style={{ alignSelf: 'flex-start' }}>
                  {b.button.text}
                </a>
              )}
            </div>
            <FaqList items={b.items || []} />
          </div>
        </Band>
      );

    case 'cards': {
      const cols = b.cols || 3;
      const layout = classicLayout('cards', b.variant);
      if (layout)
        return (
          <Hx key={key}>
            <WhyChooseUsSection
              variant={layout as any}
              badge={b.tag}
              title={b.title}
              subtitle={b.text}
              features={(b.items || []).map((c: any) => ({ icon: lucideFor(b.check ? 'check' : c.icon), image: c.image, title: c.title, description: c.text }))}
            />
          </Hx>
        );
      return (
        <Band key={key} bg={b.bg}>
          <SecH title={b.title} text={b.text} locale={locale} />
          <div className={`g${cols}`}>
            {(b.items || []).map((c: any) => (
              <div key={c.title} className="card">
                <CardIcon name={b.check ? 'check' : c.icon} />
                <h3>{c.title}</h3>
                <p className="mute">{c.text}</p>
                {c.note && <Note text={c.note} style={{ marginTop: 10 }} />}
              </div>
            ))}
          </div>
        </Band>
      );
    }

    case 'steps': {
      const layout = classicLayout('steps', b.variant);
      if (layout)
        return (
          <Hx key={key}>
            <HowItWorksSection
              variant={layout as any}
              badge={b.tag}
              title={b.title}
              subtitle={b.text}
              image={b.image}
              steps={(b.items || []).map((st: any, i: number) => ({ number: i + 1, icon: st.icon ? lucideFor(st.icon) : undefined, title: st.title, description: st.text }))}
            />
          </Hx>
        );
      return (
        <Band key={key} bg={b.bg}>
          <SecH title={b.title} text={b.text} locale={locale} />
          <div className="steps">
            {(b.items || []).map((s: any, i: number) => (
              <div key={s.title} data-step={ui.step(i + 1)}>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </div>
            ))}
          </div>
        </Band>
      );
    }

    case 'when-steps':
      return (
        <Band key={key} bg={b.bg}>
          <div className="split" style={{ alignItems: 'start' }}>
            <div className="stack-txt">
              <h2>{b.whenTitle}</h2>
              <div className="info" style={{ gap: 12, fontSize: 16 }}>
                {(b.when || []).map((w: string) => (
                  <div key={w}>
                    <Ic name="check" />
                    <span>{w}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="stack-txt">
              <h2>{b.stepsTitle}</h2>
              <ol className="sd-steps">
                {(b.steps || []).map((s: string) => (
                  <li key={s}>{s}</li>
                ))}
              </ol>
            </div>
          </div>
        </Band>
      );

    case 'split': {
      const text = (
        <div className="stack-txt">
          <h2>{b.title}</h2>
          {(b.paragraphs || []).map((p: any, i: number) => (
            <p key={i} className={p.muted ? 'mute' : undefined}>
              {p.text}
            </p>
          ))}
          {b.checks?.length > 0 && (
            <div className="info" style={{ gap: 16, fontSize: 16 }}>
              {b.checks.map((c: any) => (
                <div key={c.bold + c.text}>
                  <Ic name="check" />
                  <span>
                    <b>{c.bold}</b>
                    {c.text}
                  </span>
                </div>
              ))}
            </div>
          )}
          {b.info?.length > 0 && (
            <div className="info" style={{ gap: 14, fontSize: 16 }}>
              {b.info.map((c: any) => (
                <div key={c.text}>
                  <Ic name={c.icon} />
                  <span>{c.text}</span>
                </div>
              ))}
            </div>
          )}
          {b.note && <Note text={b.note} style={{ alignSelf: 'flex-start' }} />}
        </div>
      );
      const media = b.cards?.length ? (
        <div className="g2" style={{ gap: 14 }}>
          {b.cards.map((c: any) => (
            <div key={c.title} className="card">
              <Ic name={c.icon} />
              <h3>{c.title}</h3>
              <p className="mute">{c.text}</p>
            </div>
          ))}
        </div>
      ) : (
        <Ph image={b.image} alt={b.alt} icon={b.icon} style={b.minHeight ? { minHeight: b.minHeight } : undefined} />
      );
      return (
        <Band key={key} bg={b.bg}>
          <div className="split">
            {b.media === 'left' ? (
              <>
                {media}
                {text}
              </>
            ) : (
              <>
                {text}
                {media}
              </>
            )}
          </div>
        </Band>
      );
    }

    case 'table': {
      const win: number[] = b.win || [];
      return (
        <Band key={key} bg={b.bg}>
          <SecH title={b.title} text={b.text} locale={locale} />
          <div className="scroll">
            <table>
              <thead>
                <tr>
                  {(b.head || []).map((h: string, i: number) => (
                    <th key={i}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {(b.rows || []).map((row: any[], r: number) => (
                  <tr key={r}>
                    {row.map((cell, i) => (
                      <td key={i} className={win.includes(i) ? 'win' : undefined}>
                        {typeof cell === 'string' ? cell : <Note text={cell?.note} />}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Band>
      );
    }

    case 'timeline':
      return (
        <Band key={key} bg={b.bg || 'dark'}>
          <div className="sec-h">
            <div>
              {b.tag && <span className="tag">{b.tag}</span>}
              <h2 style={{ marginTop: 12 }}>{b.title}</h2>
            </div>
            {b.text && <p className="mute">{b.text}</p>}
          </div>
          <div className="tl">
            {(b.items || []).map((t: any) => (
              <div key={t.k}>
                <b>{t.k}</b>
                <p>{t.text}</p>
              </div>
            ))}
          </div>
          {b.image?.src && (
            <figure className="tl-img">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={b.image.src} alt={b.image.alt || ''} loading="lazy" />
              {b.image.caption && <figcaption className="mute">{b.image.caption}</figcaption>}
            </figure>
          )}
          {b.quote && (
            <blockquote>
              {b.quote.text}
              <small className="mute">{b.quote.source}</small>
            </blockquote>
          )}
        </Band>
      );

    case 'case-slots':
      return (
        <Band key={key} bg={b.bg}>
          <SecH title={b.title} text={b.text} locale={locale} />
          <div className={(b.items || []).length === 2 ? 'g2' : 'g3'}>
            {(b.items || []).map((c: any) => (
              <div key={c.title} className={c.before || c.image ? 'card case-card' : 'card case-card case-text'}>
                {c.before && c.after ? (
                  <div className="g2 case-pair">
                    <Ph image={c.before} icon={c.icon} caption={ui.before} />
                    <Ph image={c.after} icon={c.icon} caption={ui.after} />
                  </div>
                ) : c.image ? (
                  <Ph image={c.image} alt={c.alt} icon={c.icon} caption={c.caption} />
                ) : null}
                <span className="tag" style={{ marginTop: c.before || c.image ? 14 : 0, alignSelf: 'flex-start' }}>
                  {c.tag}
                </span>
                <h3>{c.title}</h3>
                {c.text && <p className="mute">{c.text}</p>}
                {c.quote && <blockquote className="case-quote">{c.quote}</blockquote>}
                {c.source?.url && (
                  <a className="more" href={c.source.url} target="_blank" rel="noopener">
                    {c.source.text}
                  </a>
                )}
                <Note text={c.note} />
              </div>
            ))}
          </div>
        </Band>
      );

    case 'media':
      return (
        <Band key={key} bg={b.bg}>
          <SecH title={b.title} locale={locale} />
          <div className={b.article && b.video ? 'media' : 'media solo'}>
            {b.article && (
              <div className="card stack-txt">
                <span className="tag" style={{ alignSelf: 'flex-start' }}>{b.article.tag}</span>
                <h3 style={{ margin: 0 }}>{b.article.title}</h3>
                <p className="mute">{b.article.text}</p>
                {b.article.url && (
                  <a className="more" href={b.article.url} target="_blank" rel="noopener" style={{ color: 'var(--pine)', fontWeight: 700, textDecoration: 'none' }}>
                    {b.article.linkText}
                  </a>
                )}
              </div>
            )}
            {b.video && (
              <div className="video">
                {b.video.url ? (
                  <iframe src={b.video.url} title={b.video.title} allow="encrypted-media; picture-in-picture" allowFullScreen loading="lazy" />
                ) : (
                  <>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {b.video.poster && <img src={b.video.poster} alt="" loading="lazy" />}
                    <div>
                      <div className="play" aria-label={ui.play}>
                        <svg className="ic" style={{ fill: 'currentColor', stroke: 'none' }} viewBox="0 0 24 24" aria-hidden="true">
                          <path d="M8 5l12 7-12 7z" />
                        </svg>
                      </div>
                      <b>{b.video.title}</b>
                      <br />
                      <small style={{ opacity: 0.75 }}>{b.video.subtitle}</small>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        </Band>
      );

    case 'team':
      return (
        <Band key={key} bg={b.bg}>
          <SecH title={b.title} text={b.text} locale={locale} />
          <div className="g3">
            {(b.items || []).map((m: any) => (
              <div key={m.name} className="card team-card">
                <div className="portrait">
                  {m.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={m.image} alt={m.name} loading="lazy" />
                  ) : (
                    <span className="mono" style={{ fontSize: 72 }}>{(m.initial || m.name || '?').slice(0, 1)}</span>
                  )}
                </div>
                <h3>{m.name}</h3>
                <p className="mute">{m.text}</p>
              </div>
            ))}
          </div>
        </Band>
      );

    case 'booking':
      return (
        <Band key={key} bg={b.bg}>
          <div className="split" style={{ alignItems: 'start' }}>
            <div>
              <BookingForm
                locale={locale}
                form={ctx.form || {}}
                clinics={(ctx.siteInfo.locations || []).map((l) => ({
                  id: l.id,
                  name: l.name,
                  label: l.langOptionLabel || l.languagesLabel || '',
                }))}
                initialClinic={ctx.clinic}
              />
            </div>
            <div className="stack-txt">
              {(ctx.siteInfo.locations || []).map((loc) => (
                <ClinicMini key={loc.id} loc={loc} ctx={ctx} />
              ))}
            </div>
          </div>
        </Band>
      );

    // Sections from the classic library: the block holds the section's own fields.
    case 'gallery': {
      const images = (b.images || []).filter((im: any) => im?.src);
      if (!images.length)
        return (
          <Band key={key} bg={b.bg}>
            <SecH title={b.title} text={b.subtitle} locale={locale} />
            <Note text={locale === 'zh' ? '在编辑器里为这个照片墙添加照片' : 'Add photos to this gallery in the editor'} />
          </Band>
        );
      return (
        <Hx key={key}>
          <GalleryPreviewSection variant={b.variant} badge={b.badge} title={b.title || ''} subtitle={b.subtitle} images={images} moreLink={b.moreLink ? { text: b.moreLink.text, url: localizeUrl(b.moreLink.url, locale) } : undefined} />
        </Hx>
      );
    }
    case 'conditions':
      return (
        <Hx key={key}>
          <ConditionsSection variant={b.variant} badge={b.badge} title={b.title || ''} subtitle={b.subtitle} conditions={b.conditions || []} moreLink={b.moreLink ? { text: b.moreLink.text, url: localizeUrl(b.moreLink.url, locale) } : undefined} />
        </Hx>
      );
    case 'firstVisit':
      return (
        <Hx key={key}>
          <FirstVisitSection badge={b.badge} title={b.title || ''} subtitle={b.subtitle} steps={(b.steps || []).map((st: any, i: number) => ({ number: i + 1, ...st }))} cta={b.cta?.link ? { ...b.cta, link: { ...b.cta.link, url: localizeUrl(b.cta.link.url, locale) } } : undefined} />
        </Hx>
      );
    case 'seoHub':
      return (
        <Hx key={key}>
          <SeoHubLinksSection badge={b.badge} title={b.title || ''} subtitle={b.subtitle} links={(b.links || []).map((l: any) => ({ text: l.text, url: localizeUrl(l.url, locale) }))} />
        </Hx>
      );
    case 'caseStudies':
      return (
        <Hx key={key}>
          <CaseStudiesPreviewSection locale={locale} badge={b.badge} title={b.title || ''} subtitle={b.subtitle} cases={b.cases || []} moreLink={b.moreLink ? { text: b.moreLink.text, url: b.moreLink.url } : undefined} />
        </Hx>
      );

    case 'cta': {
      const layout = classicLayout('cta', b.variant);
      if (layout) return <CtaClassic key={key} ctx={ctx} block={b} layout={layout} />;
      return <CtaBand key={key} ctx={ctx} block={b} />;
    }

    default:
      return null;
  }
}

/** One block on its own (used to show signature layouts on classic pages). */
export function BlockView({ block, ctx }: { block: SgBlock; ctx: Ctx }) {
  return <>{renderBlock(block, ctx, 0)}</>;
}

export default function Blocks({ blocks, ctx }: { blocks?: SgBlock[]; ctx: Ctx }) {
  // Blocks marked hidden in the admin page builder are skipped; each block is
  // wrapped (display:contents = no layout effect) so the admin preview can
  // find it. data-section index = position in the page's blocks array.
  return (
    <>
      {(blocks || []).map((b, i) =>
        (b as { hidden?: boolean }).hidden ? null : (
          <div key={`sec-${i}`} data-section={`block-${i}`} style={{ display: 'contents' }}>
            {renderBlock(b, ctx, i)}
          </div>
        )
      )}
    </>
  );
}
