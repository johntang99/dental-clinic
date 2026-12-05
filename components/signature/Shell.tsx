import type { CSSProperties, ReactNode } from 'react';
import type { Locale } from '@/lib/types';
import { localizeUrl, type SignatureContext } from '@/lib/signature/data';
import { IconSprite, Ic } from './Icons';
import { paren } from './Blocks';
import NavBar from './NavBar';
import LangSwitch from './LangSwitch';
import '@/styles/signature.css';

type Theme = {
  colors?: any;
  typography?: {
    fonts?: Record<string, string>;
    fontStylesheets?: string[];
    localeFonts?: Record<string, { body?: string; display?: string; stylesheet?: string }>;
  };
  signature?: Record<string, any>;
} | null;

/** theme.json -> CSS custom properties consumed by styles/signature.css */
function themeVars(theme: Theme, locale: Locale): CSSProperties {
  const c = theme?.colors || {};
  const s = theme?.signature || {};
  const fonts = theme?.typography?.fonts || {};
  const lf = theme?.typography?.localeFonts?.[locale];
  const grad: string[] | undefined = s.darkGradient;
  const vars: Record<string, string | undefined> = {
    '--pine': c.primary?.DEFAULT,
    '--pine-deep': c.primary?.dark,
    '--bg': c.backdrop?.primary,
    '--field': c.backdrop?.secondary || c.primary?.['50'],
    '--gold': c.secondary?.DEFAULT,
    '--gold-50': c.secondary?.['50'],
    '--cu': s.copper || c.secondary?.dark,
    '--accent-text': s.accentText || c.secondary?.light,
    '--ink': s.ink,
    '--mute': s.mute,
    '--line': s.line,
    '--card': s.card,
    '--dark-bg': grad?.length === 3
      ? `${grad[1]} linear-gradient(120deg,${grad[0]} 0%,${grad[1]} 55%,${grad[2]} 100%)`
      : undefined,
    '--font-body-sg': lf?.body ? `${lf.body}, ${fonts.body || 'sans-serif'}` : fonts.body,
    '--font-display-sg': lf?.display
      ? `${lf.display}, ${fonts.display || 'serif'}`
      : fonts.display,
  };
  return Object.fromEntries(Object.entries(vars).filter(([, v]) => v)) as CSSProperties;
}

export default function Shell({
  ctx,
  theme,
  supportedLocales,
  children,
}: {
  ctx: SignatureContext;
  theme: Theme;
  supportedLocales: Locale[];
  children: ReactNode;
}) {
  const { locale, ui, siteInfo, header, footer } = ctx;
  const locations = siteInfo.locations || [];
  const stylesheets = [
    ...(theme?.typography?.fontStylesheets || []),
    theme?.typography?.localeFonts?.[locale]?.stylesheet,
  ].filter(Boolean) as string[];
  const L = (url?: string) => localizeUrl(url, locale);

  return (
    <div className="sg" lang={ui.htmlLang} style={themeVars(theme, locale)}>
      {stylesheets.length > 0 && (
        <>
          <link rel="preconnect" href="https://fonts.googleapis.com" />
          <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
          {stylesheets.map((href) => (
            <link key={href} rel="stylesheet" href={href} />
          ))}
        </>
      )}
      <IconSprite />

      <div className="util">
        <div className="wrap">
          <div className="row" style={{ gap: 18 }}>
            {locations.map((loc) => (
              <a key={loc.id} href={`tel:${loc.phoneRaw || loc.phone}`} data-track={`call_${loc.id}`}>
                {header.util?.phonePrefix?.[loc.id] || loc.name} <b>{loc.phone}</b>
              </a>
            ))}
          </div>
          <LangSwitch locale={locale} locales={supportedLocales} label={ui.language} />
        </div>
      </div>

      <NavBar
        locale={locale}
        homeHref={L('/')}
        homeLabel={ui.home}
        menuLabel={ui.menu}
        logo={header.logo || {}}
        items={(header.nav || []).map((item) => ({ ...item, href: L(item.url) }))}
      />

      <main id="main-content" tabIndex={-1}>
        {children}
      </main>

      <footer className="band">
        <div className="wrap">
          <div className="fgrid">
            <div>
              <h4>{footer.about?.title}</h4>
              <p>{footer.about?.text}</p>
            </div>
            {locations.map((loc) => (
              <div key={loc.id} className="footer-clinic">
                <h4>{loc.footerTitle || loc.name}</h4>
                <p>
                  {loc.address}
                  <br />
                  {loc.city}
                  {loc.footerNote}
                  <br />
                  {loc.phone}
                  {paren(loc.languagesLabel, locale)}
                  {loc.footerHours ? (
                    <>
                      <br />
                      {loc.footerHours}
                    </>
                  ) : null}
                </p>
                <a href={L(`/clinics/${loc.id}`)}>{footer.clinicLinkText}</a>
              </div>
            ))}
            <div>
              <h4>{footer.quickLinks?.title}</h4>
              {(footer.quickLinks?.links || []).map((link) => (
                <a key={link.url + link.text} href={L(link.url)}>
                  {link.text}
                </a>
              ))}
            </div>
          </div>
          <div className="legal">
            <span>{footer.legal?.left}</span>
            <span>{footer.legal?.right}</span>
          </div>
        </div>
      </footer>

      <nav className="mbar" aria-label={ui.menu}>
        {locations.map((loc) => (
          <a key={loc.id} href={`tel:${loc.phoneRaw || loc.phone}`} data-track={`call_${loc.id}`}>
            <Ic name="phone" />
            {header.mobileBar?.[loc.id] || loc.short || loc.name}
          </a>
        ))}
        <a className="p" href={L('/book')}>
          <Ic name="cal" />
          {header.mobileBar?.book || 'Book'}
        </a>
      </nav>
    </div>
  );
}
