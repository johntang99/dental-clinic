'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { Ic } from './Icons';

interface NavItem {
  key?: string;
  label: string;
  href: string;
  hot?: boolean;
  book?: boolean;
}

/** Longest matching href wins, so /services/lanap lights "LANAP", not "Services". */
function activeHref(pathname: string, items: NavItem[]): string | null {
  const clean = pathname.replace(/\/$/, '');
  let best: string | null = null;
  for (const item of items) {
    const href = item.href.replace(/\/$/, '');
    const isHome = href.split('/').filter(Boolean).length === 1;
    const match = isHome ? clean === href : clean === href || clean.startsWith(`${href}/`);
    if (match && (!best || href.length > best.length)) best = href;
  }
  return best;
}

export default function NavBar({
  homeHref,
  homeLabel,
  menuLabel,
  logo,
  items,
}: {
  locale: string;
  homeHref: string;
  homeLabel: string;
  menuLabel: string;
  logo: { title?: string; subtitle?: string; image?: string };
  items: NavItem[];
}) {
  const pathname = usePathname() || '';
  const [open, setOpen] = useState(false);
  const current = activeHref(pathname, items);

  useEffect(() => setOpen(false), [pathname]);

  return (
    <header className="top">
      <div className="wrap">
        <a className="logo" href={homeHref} aria-label={homeLabel}>
          {logo.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={logo.image} alt="" width={40} height={40} />
          ) : (
            <svg viewBox="0 0 40 40" aria-hidden="true">
              <rect width="40" height="40" rx="11" fill="var(--pine)" />
              <path
                d="M13 9.5c-3 0-4.6 2.3-4.6 5.2 0 2.8 1.1 4.6 1.8 7.3.6 2.5 1 8.5 3 8.5 1.9 0 1.9-5.8 6.8-5.8s4.9 5.8 6.8 5.8c2 0 2.4-6 3-8.5.7-2.7 1.8-4.5 1.8-7.3 0-2.9-1.6-5.2-4.6-5.2-2.3 0-3.5 1.4-7 1.4s-4.7-1.4-7-1.4z"
                fill="none"
                stroke="#fff"
                strokeWidth="2"
              />
            </svg>
          )}
          <span>
            <b>{logo.title}</b>
            <small>{logo.subtitle}</small>
          </span>
        </a>
        <nav className={`main${open ? ' open' : ''}`} id="nav">
          {items.map((item) => {
            const on = current === item.href.replace(/\/$/, '');
            const cls = [item.hot ? 'hot' : '', item.book ? 'book' : '', on && !item.book ? 'on' : '']
              .filter(Boolean)
              .join(' ');
            return (
              <a
                key={item.href + item.label}
                href={item.href}
                className={cls || undefined}
                aria-current={on ? 'page' : undefined}
                data-track={item.book ? 'cta_book_nav' : undefined}
              >
                {item.label}
              </a>
            );
          })}
        </nav>
        <button
          className="burger"
          type="button"
          aria-label={menuLabel}
          aria-expanded={open}
          aria-controls="nav"
          onClick={() => setOpen((v) => !v)}
        >
          <Ic name="menu" />
        </button>
      </div>
    </header>
  );
}
