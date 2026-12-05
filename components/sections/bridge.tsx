/**
 * Lets the two skins use each other's section layouts, so every site offers
 * the same layout list for a section (see lib/page-builder/registry.ts).
 *
 *  - Hx      : a classic (Tailwind) layout placed on a signature page. The
 *              signature skin's element rules skip `.hx *`; the theme's
 *              --primary… variables are injected by app/[locale]/layout.tsx.
 *  - SgEmbed : a signature layout placed on a classic page. `.sg.sg-embed`
 *              maps the classic theme colours onto the signature tokens
 *              (styles/signature.css) and brings the icon sprite along.
 */
import type { ReactNode } from 'react';
import type { SignatureContext } from '@/lib/signature/data';
import { getUi } from '@/lib/signature/i18n';
import type { Locale } from '@/lib/types';
import { IconSprite } from '@/components/signature/Icons';
import '@/styles/signature.css';

export function Hx({ children }: { children: ReactNode }) {
  return <div className="hx">{children}</div>;
}

export function SgEmbed({ children }: { children: ReactNode }) {
  return (
    <div className="sg sg-embed">
      <IconSprite />
      {children}
    </div>
  );
}

const LOCALES: Locale[] = ['en', 'zh', 'es', 'ko'];

/** Page locale for classic sections that don't receive one: taken from a localized link. */
export function localeFrom(locale: string | undefined, ...urls: Array<string | undefined>): Locale {
  if (locale) return locale as Locale;
  for (const u of urls) {
    const m = /^\/([a-z]{2})(\/|$)/.exec(u || '');
    if (m && LOCALES.includes(m[1] as Locale)) return m[1] as Locale;
  }
  return 'en' as Locale;
}

/** Minimal signature context for rendering a signature block on a classic page. */
export function embedCtx(locale: Locale, extra: Partial<SignatureContext> = {}): SignatureContext {
  return {
    siteId: '',
    locale,
    ui: getUi(locale),
    siteInfo: { locations: [] } as unknown as SignatureContext['siteInfo'],
    header: {} as SignatureContext['header'],
    footer: {} as SignatureContext['footer'],
    services: [],
    posts: [],
    ...extra,
  };
}

/** Signature icon names → lucide names (classic layouts on signature pages). */
const SG_TO_LUCIDE: Record<string, string> = {
  tooth: 'smile', implant: 'wrench', laser: 'zap', gum: 'smile', shield: 'shield-check', cal: 'calendar',
  phone: 'phone', pin: 'map-pin', clock: 'clock', globe: 'globe', brush: 'brush', crown: 'crown',
  spark: 'sparkles', child: 'baby', root: 'activity', scan: 'scan', card: 'credit-card', align: 'smile',
  check: 'check', book: 'book-open', star: 'star', arrow: 'arrow-right', car: 'car', train: 'train-front',
};
export const lucideFor = (name?: string) => SG_TO_LUCIDE[name || 'tooth'] || name || 'smile';
