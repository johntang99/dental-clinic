/**
 * The hero section for every site: one list of layouts (see HERO_VARIANTS in
 * lib/page-builder/registry.ts), whatever the page model.
 *
 *  - "photo-rotate" renders HeroRotate (full-bleed slideshow, one text per slide)
 *  - every other layout renders HeroSection
 *
 * Signature pages keep their hero as `slides[]`; classic pages keep flat fields
 * (businessName, tagline, image, gallery…). Each shape is converted to the
 * other when a site picks a layout from the other family, so any site can use
 * any layout without re-entering content.
 */
import HeroSection, { type HeroSectionProps } from './HeroSection';
import { rotationMs } from '@/lib/hero-rotation';
import HeroRotate, { type HeroSlide } from '@/components/signature/HeroRotate';
import type { HeroVariant } from '@/lib/section-variants';
import '@/styles/hero-rotate.css';
import { PageHead } from '@/components/signature/Pages';
import { SgEmbed, embedCtx, localeFrom } from './bridge';

export type HeroProps = Omit<HeroSectionProps, 'variant'> & {
  variant?: string;
  /** signature content; classic content is turned into slides when needed */
  slides?: HeroSlide[];
  interval?: number;
  rotateLabel?: string;
  switcherLabel?: string;
  /** signature pages style the slideshow from signature.css */
  skin?: 'signature' | 'classic';
  /** page locale (breadcrumb of the page-header layout) */
  locale?: string;
};

const CJK = /[⺀-鿿＀-￯　-〿]$/;
/** Join the lines of a multi-line lead: no space after CJK text. */
const oneLine = (s?: string) =>
  (s || '')
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)
    .reduce((acc, l) => (acc ? acc + (CJK.test(acc) ? '' : ' ') + l : l), '');

/** Classic fields → slides (one slide per photo, same text on each). */
export function slidesFromClassic(p: HeroProps): HeroSlide[] {
  const images = Array.from(new Set([p.image, ...(p.gallery || [])].filter((s): s is string => Boolean(s && s.trim()))));
  const creds = (p.stats || []).slice(0, 3).map((s) => ({ value: s.number, label: s.label }));
  const text = {
    tone: 'dark' as const,
    kicker: p.badgeText,
    title: p.businessName || p.clinicName || p.tagline,
    titleAccent: p.businessName || p.clinicName ? p.tagline : undefined,
    lead: p.description,
    primary: p.primaryCta ? { text: p.primaryCta.text, href: p.primaryCta.link } : undefined,
    secondary: p.secondaryCta ? { text: p.secondaryCta.text, href: p.secondaryCta.link } : undefined,
    creds: creds.length ? creds : undefined,
  };
  return (images.length ? images : ['']).map((image, i) => ({
    ...text,
    id: `s${i}`,
    tab: String(i + 1),
    image: image || undefined,
    imageAlt: p.businessName || '',
  }));
}

/** Slides → classic fields (first slide's text, every slide's photo). */
export function classicFromSlides(slides: HeroSlide[]): Partial<HeroSectionProps> {
  const first = slides[0];
  if (!first) return {};
  const images = slides.map((s) => s.image).filter((s): s is string => Boolean(s));
  return {
    businessName: first.title,
    tagline: [first.titleAccent, first.titleTail].filter(Boolean).join(' · '),
    description: oneLine(first.lead),
    badgeText: first.kicker,
    primaryCta: first.primary ? { text: first.primary.text, link: first.primary.href, icon: first.primary.icon, track: first.primary.track } : undefined,
    secondaryCta: first.secondary ? { text: first.secondary.text, link: first.secondary.href, icon: first.secondary.icon, track: first.secondary.track } : undefined,
    image: images[0],
    gallery: images.slice(1),
    stats: first.creds?.map((c) => ({ number: c.value, label: oneLine(c.label) })),
  };
}

export default function Hero({ variant, slides, interval, rotateLabel, switcherLabel = '', skin = 'classic', locale, ...rest }: HeroProps) {
  if (variant === 'page-header') {
    // the signature page header (title, lead, buttons, photo) on a classic page
    const ctx = embedCtx(localeFrom(locale, rest.primaryCta?.link, rest.secondaryCta?.link));
    const title = rest.businessName || rest.clinicName || rest.tagline;
    const lead = [rest.businessName || rest.clinicName ? rest.tagline : '', rest.description].filter(Boolean).join(' ');
    const buttons = [rest.primaryCta, rest.secondaryCta].filter(Boolean).map((b, i) => ({ text: b!.text, url: b!.link, ghost: i > 0 }));
    return (
      <SgEmbed>
        <PageHead head={{ title, lead, image: rest.image, buttons }} ctx={ctx} crumbs={[{ label: ctx.ui.home, url: '/' }, { label: title }]} />
      </SgEmbed>
    );
  }
  if (variant === 'photo-rotate') {
    const list = slides?.length ? slides : slidesFromClassic(rest);
    const rotate = <HeroRotate slides={list} interval={rotationMs(interval)} label={rotateLabel} switcherLabel={switcherLabel} />;
    return skin === 'signature' ? rotate : <div className="fhx">{rotate}</div>;
  }
  const base = slides?.length ? { ...rest, ...classicFromSlides(slides) } : rest;
  // Signature pages store no photo settings: match the layout pictures (text bottom-left,
  // no overall darkening — the corner gradient keeps the text readable). Content values still win.
  const props =
    skin === 'signature'
      ? { ...base, photoContentPosition: base.photoContentPosition ?? 'left-below', photoOverlayOpacity: base.photoOverlayOpacity ?? 0 }
      : base;
  const section = <HeroSection {...(props as HeroSectionProps)} interval={interval} variant={variant as HeroVariant} />;
  // .hx opts the layout out of the signature skin's element rules (margins, link colours)
  return skin === 'signature' ? <div className="hx">{section}</div> : section;
}
