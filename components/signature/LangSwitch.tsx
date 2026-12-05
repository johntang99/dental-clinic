'use client';

import { usePathname } from 'next/navigation';
import { switchLocale } from '@/lib/i18n';
import { languageLabels } from '@/lib/signature/i18n';
import type { Locale } from '@/lib/types';

/** Only the site's own languages, and the same page in the other language. */
export default function LangSwitch({
  locale,
  locales,
  label,
}: {
  locale: Locale;
  locales: Locale[];
  label: string;
}) {
  const pathname = usePathname() || `/${locale}`;
  if (locales.length < 2) return null;
  return (
    <div className="lang" role="group" aria-label={label}>
      {locales.map((code) => (
        <a
          key={code}
          href={switchLocale(pathname, code)}
          hrefLang={code}
          aria-current={code === locale ? 'true' : undefined}
          className={code === locale ? 'on' : undefined}
        >
          {languageLabels[code]}
        </a>
      ))}
    </div>
  );
}
