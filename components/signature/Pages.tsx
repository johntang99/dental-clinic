import { notFound } from 'next/navigation';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { pruneSchema } from '@/lib/structured-data';
import { loadSignatureContext, loadSignaturePage, localizeUrl, type SignatureContext } from '@/lib/signature/data';
import type { SgPageHead, SgPage } from '@/lib/signature/types';
import type { Locale } from '@/lib/types';
import Blocks, { Btn, CtaBand, CtaClassic, FaqSchema, Ph, Reviews, mapsUrl, type BlockExtras } from './Blocks';
import { classicLayout } from '@/lib/section-layouts';
import type { HeroSlide } from './HeroRotate';
import Hero from '@/components/sections/Hero';
import MapSvg from './MapSvg';
import { Ic } from './Icons';

type Crumb = { label: string; url?: string };

export function PageHead({ head, ctx, crumbs }: { head: SgPageHead; ctx: SignatureContext; crumbs: Crumb[] }) {
  return (
    <div className="phead">
      <div className="wrap">
        <div className="stack-txt">
          <nav className="crumb" aria-label="breadcrumb">
            {crumbs.map((c, i) => (
              <span key={i}>
                {i > 0 && ' / '}
                {c.url ? <a href={localizeUrl(c.url, ctx.locale)}>{c.label}</a> : c.label}
              </span>
            ))}
          </nav>
          <h1>{head.title}</h1>
          {head.lead && <p className="lead">{head.lead}</p>}
          {head.buttons?.length ? (
            <div className="row">
              {head.buttons.map((b) => (
                <Btn key={b.url + b.text} b={b} locale={ctx.locale} />
              ))}
            </div>
          ) : null}
        </div>
        <Ph image={head.image} alt={head.alt} icon={head.icon} eager />
      </div>
    </div>
  );
}

const firstLine = (s?: string) => (s || '').split('\n')[0];

/** Page top: the signature page header, or any shared hero layout (head.variant). */
function Top({ head, ctx, crumbs }: { head: SgPageHead; ctx: SignatureContext; crumbs: Crumb[] }) {
  if (!head.variant || head.variant === 'page-header') return <PageHead head={head} ctx={ctx} crumbs={crumbs} />;
  // Two buttons like the home page: the page's own, else the booking bar's first two
  // (book online + phone); icons as on the home page.
  const own = (head.buttons || []).filter((b) => b?.text);
  const source = own.length ? own : (ctx.footer.cta?.buttons || []).slice(0, 2);
  const [primary, secondary] = source.map((b) => ({
    text: b.text,
    link: localizeUrl(b.url, ctx.locale),
    icon: b.icon || (b.url?.startsWith('tel:') ? 'phone' : 'cal'),
    track: b.track,
  }));
  return (
    <Hero
      skin="signature"
      variant={head.variant}
      businessName={head.title}
      tagline={head.lead || ''}
      description=""
      image={head.image}
      primaryCta={primary}
      secondaryCta={secondary}
      photoContentPosition={head.photoContentPosition}
      photoOverlayOpacity={head.photoOverlayOpacity}
      priority
    />
  );
}

/** Page-level booking bar (page.cta): signature band or a classic layout. */
function PageCta({ ctx, cta }: { ctx: SignatureContext; cta: SgPage['cta'] }) {
  if (!cta) return null;
  const layout = classicLayout('cta', typeof cta === 'object' ? cta.variant : undefined);
  return (
    <div data-section="cta" style={{ display: 'contents' }}>
      {layout ? <CtaClassic ctx={ctx} layout={layout} /> : <CtaBand ctx={ctx} />}
    </div>
  );
}

function crumbsFor(ctx: SignatureContext, head: SgPageHead, parent?: Crumb): Crumb[] {
  return [{ label: ctx.ui.home, url: '/' }, ...(parent ? [parent] : []), { label: head.crumbLabel || firstLine(head.title) }];
}

/* -------------------------------------------------------------------- home */

export async function SignatureHome({ siteId, locale }: { siteId: string; locale: Locale }) {
  const [ctx, page] = await Promise.all([loadSignatureContext(siteId, locale), loadSignaturePage(siteId, locale, 'home')]);
  if (!page) notFound();
  const hero = page.hero || {};
  const slides: HeroSlide[] = (hero.slides || []).map((s: any) => ({
    ...s,
    primary: s.primary ? { ...s.primary, href: localizeUrl(s.primary.url, locale) } : undefined,
    secondary: s.secondary ? { ...s.secondary, href: localizeUrl(s.secondary.url, locale) } : undefined,
  }));
  return (
    <>
      {slides.length > 0 && (
        <div data-section="hero" style={{ display: 'contents' }}>
          <Hero
            skin="signature"
            variant={hero.variant || 'photo-rotate'}
            slides={slides}
            interval={hero.interval}
            rotateLabel={hero.label}
            switcherLabel={ctx.ui.carousel}
            tagline=""
            description=""
            photoContentPosition={hero.photoContentPosition}
            photoOverlayOpacity={hero.photoOverlayOpacity}
            priority
          />
        </div>
      )}
      <Blocks blocks={page.blocks} ctx={ctx} />
      <PageCta ctx={ctx} cta={page.cta} />
    </>
  );
}

/* ---------------------------------------------------------- standard pages */

export async function SignatureStandard({
  siteId,
  locale,
  page: pageName,
  extras,
}: {
  siteId: string;
  locale: Locale;
  page: string;
  extras?: BlockExtras;
}) {
  const [ctx, page] = await Promise.all([loadSignatureContext(siteId, locale), loadSignaturePage(siteId, locale, pageName)]);
  if (!page) notFound();
  const full = { ...ctx, ...(extras || {}), form: extras?.form ?? page.form };
  return (
    <>
      {page.head && (
        <div data-section="head" style={{ display: 'contents' }}>
          <Top head={page.head} ctx={ctx} crumbs={crumbsFor(ctx, page.head)} />
        </div>
      )}
      <Blocks blocks={page.blocks} ctx={full} />
      <PageCta ctx={ctx} cta={page.cta} />
    </>
  );
}

/* ---------------------------------------------------------------- services */

export async function SignatureService({ siteId, locale, slug }: { siteId: string; locale: Locale; slug: string }) {
  const ctx = await loadSignatureContext(siteId, locale);
  const service = ctx.services.find((s) => s.slug === slug);
  if (!service) notFound();
  const head = service.head || { title: service.title };
  const parent = service.featured ? undefined : { label: ctx.ui.services, url: '/services' };
  return (
    <>
      <div data-section="head" style={{ display: 'contents' }}>
        <Top head={head} ctx={ctx} crumbs={crumbsFor(ctx, head, parent)} />
      </div>
      <Blocks blocks={service.blocks} ctx={{ ...ctx, currentSlug: slug }} />
      {/* service pages show the booking bar unless cta: false; { variant } picks its layout */}
      <PageCta ctx={ctx} cta={service.cta === false ? undefined : service.cta ?? true} />
    </>
  );
}

/* --------------------------------------------------------------- articles */

export async function SignatureArticle({ siteId, locale, slug }: { siteId: string; locale: Locale; slug: string }) {
  const [ctx, blogPage] = await Promise.all([loadSignatureContext(siteId, locale), loadSignaturePage(siteId, locale, 'blog')]);
  const post = ctx.posts.find((p) => p.slug === slug);
  if (!post) notFound();
  const labels = (blogPage as SgPage | null)?.article || {};
  const knowledge = blogPage?.head?.title || ctx.ui.knowledge;
  const faq = (post.faq || []).map((f) => ({ q: f.question, a: f.answer }));
  const related = ctx.services.filter((s) => (post.relatedServices || []).includes(s.slug));
  const body = post.contentMarkdown || post.content || '';
  const articleSchema = pruneSchema({
    '@context': 'https://schema.org',
    '@type': 'MedicalWebPage',
    headline: post.title,
    description: post.excerpt,
    image: post.image,
    datePublished: post.publishDate,
    dateModified: post.publishDate,
    inLanguage: ctx.ui.htmlLang,
    reviewedBy: post.reviewedBy ? { '@type': 'Person', name: post.reviewedBy } : undefined,
    publisher: { '@type': 'Dentist', name: ctx.siteInfo.businessName },
  });
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }} />
      <PageHead
        head={{ title: post.title, lead: post.excerpt, image: post.image, icon: post.icon }}
        ctx={ctx}
        crumbs={[{ label: ctx.ui.home, url: '/' }, { label: knowledge, url: '/blog' }, { label: post.title }]}
      />
      <div className="band">
        <div className="wrap">
          <div className="art-meta">
            {post.category && <span className="tag">{post.category}</span>}
            {post.author && <span>{post.author}</span>}
            {post.readTime && <span>{post.readTime}</span>}
            {post.publishDate && <span>{ctx.ui.updated} {post.publishDate}</span>}
          </div>
          <article className="md" style={{ marginTop: 28 }}>
            <ReactMarkdown remarkPlugins={[remarkGfm]}>{body}</ReactMarkdown>
          </article>
          <p style={{ marginTop: 36 }}>
            <a className="btn ghost" href={localizeUrl('/blog', locale)}>
              {labels.backText || `← ${knowledge}`}
            </a>
          </p>
        </div>
      </div>
      {faq.length > 0 && (
        <div className="band field">
          <div className="wrap">
            <FaqSchema items={faq} />
            <div className="split" style={{ alignItems: 'start' }}>
              <div className="stack-txt">
                <h2>{labels.faqTitle}</h2>
                {labels.disclaimer && <p className="mute">{labels.disclaimer}</p>}
              </div>
              <div>
                {faq.map((f, i) => (
                  <details key={f.q} open={i === 0}>
                    <summary>{f.q}</summary>
                    <p>{f.a}</p>
                  </details>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
      {related.length > 0 && (
        <div className="band">
          <div className="wrap">
            <div className="sec-h">
              <h2>{labels.relatedTitle || ctx.ui.services}</h2>
            </div>
            <div className="g4">
              {related.map((s) => (
                <a key={s.slug} className="card svc-card" href={localizeUrl(`/services/${s.slug}`, locale)}>
                  <Ic name={s.icon} />
                  <h3>{s.title}</h3>
                  <span className="more">{ctx.ui.more}</span>
                </a>
              ))}
            </div>
          </div>
        </div>
      )}
      <CtaBand ctx={ctx} />
    </>
  );
}

/* ----------------------------------------------------------------- clinics */

export async function SignatureClinic({ siteId, locale, id }: { siteId: string; locale: Locale; id: string }) {
  const ctx = await loadSignatureContext(siteId, locale);
  const loc = (ctx.siteInfo.locations || []).find((l) => l.id === id);
  if (!loc) notFound();
  const { ui } = ctx;
  const tags = ctx.siteInfo.clinicServices || [];
  return (
    <>
      <div className="phead">
        <div className="wrap">
          <div className="stack-txt">
            <nav className="crumb" aria-label="breadcrumb">
              <a href={localizeUrl('/', locale)}>{ui.home}</a> / {ui.clinics} / {loc.area}
            </nav>
            <h1 className="clinic-h1">
              {loc.name}
              {loc.brand && <small>{loc.brand}</small>}
            </h1>
            {loc.intro && <p className="lead">{loc.intro}</p>}
            <div className="row">
              <a className="btn" href={localizeUrl(`/book?clinic=${loc.id}`, locale)} data-track={`cta_book_${loc.id}`}>
                {ui.bookClinic(loc.short || loc.name)}
              </a>
              <a className="btn ghost" href={`tel:${loc.phoneRaw || loc.phone}`} data-track={`call_${loc.id}`}>
                <Ic name="phone" />
                {loc.phone}
              </a>
            </div>
          </div>
          <Ph image={loc.image} alt={loc.name} icon="pin" caption={loc.photoCaption ?? ui.photoPending} eager />
        </div>
      </div>
      <div className="band">
        <div className="wrap g4">
          <div className="card">
            <Ic name="pin" />
            <h3>{ui.address}</h3>
            <p className="mute">{loc.addressFull}</p>
          </div>
          <div className="card">
            <Ic name="phone" />
            <h3>{ui.phone}</h3>
            <p className="mute">
              <b style={{ color: 'var(--ink)' }}>{loc.phone}</b>
              <br />
              {loc.languagesLabel}
            </p>
          </div>
          <div className="card">
            <Ic name="clock" />
            <h3>{ui.hours}</h3>
            <p className="mute">{loc.hoursText}</p>
          </div>
          <div className="card">
            <Ic name={loc.transit?.icon || 'pin'} />
            <h3>{ui.transit}</h3>
            <p className="mute">{loc.transit?.text}</p>
          </div>
        </div>
      </div>
      <div className="band field">
        <div className="wrap split">
          <a className="mapcard" href={mapsUrl(loc)} target="_blank" rel="noopener" data-track={`map_${loc.id}`}>
            <MapSvg seedKey={loc.id} label={loc.name} ariaLabel={ui.mapLabel} />
            <div>
              <b>{ui.openInMaps}</b>
              <span>{ui.navigate} →</span>
            </div>
          </a>
          <div className="stack-txt">
            <h2>{ui.clinicServices}</h2>
            <div className="kw">
              {tags.map((t) => (
                <span key={t} className="tag">
                  {t}
                </span>
              ))}
            </div>
            <p className="mute">
              {loc.pageNote} {loc.gbpName && (
                <>
                  {ui.gbpName}
                  <b>{loc.gbpName}</b>
                </>
              )}
            </p>
          </div>
        </div>
      </div>
      <div className="band">
        <div className="wrap">
          <Reviews ctx={ctx} clinic={loc.short} />
        </div>
      </div>
      <CtaBand ctx={ctx} />
    </>
  );
}
