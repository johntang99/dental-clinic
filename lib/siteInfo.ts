import type { SiteInfo } from './types';

/**
 * Returns a neutral display name while preserving legacy `clinicName` support.
 */
export function getSiteDisplayName(
  siteInfo?: Partial<SiteInfo> | null,
  fallback = 'Business'
): string {
  const fromBusinessName = siteInfo?.businessName?.trim();
  if (fromBusinessName) return fromBusinessName;

  const fromLegacyName = siteInfo?.clinicName?.trim();
  if (fromLegacyName) return fromLegacyName;

  return fallback;
}

/** "tel:" link for a display phone number such as "(212) 555-0100". */
export function toTelLink(phone?: string | null): string {
  const raw = (phone || '').trim();
  if (!raw) return '';
  const digits = raw.replace(/[^0-9]/g, '');
  if (raw.startsWith('+')) return `tel:+${digits}`;
  return `tel:${digits.length === 10 ? `+1${digits}` : digits}`;
}

const CALL_LABEL: Record<string, string> = { en: 'Call', zh: '致电', ko: '전화', es: 'Llamar' };

/**
 * "Call (xxx) xxx-xxxx" button built from the site's own phone number
 * (site.json), used wherever a page has no CTA of its own. Returns
 * undefined when the site has no phone, so no made-up number is shown.
 */
export function getSiteCallCta(
  siteInfo?: Partial<SiteInfo> | null,
  locale = 'en'
): { text: string; link: string } | undefined {
  const phone = siteInfo?.phone?.trim();
  if (!phone) return undefined;
  return { text: `${CALL_LABEL[locale] || CALL_LABEL.en} ${phone}`, link: toTelLink(phone) };
}
