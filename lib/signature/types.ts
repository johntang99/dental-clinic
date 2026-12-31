// Content shapes read by the signature skin. All fields are optional at the
// edges so a half-filled admin entry renders what it has instead of crashing.

export interface SgButton {
  text: string;
  url: string;
  ghost?: boolean;
  icon?: string;
  track?: string;
}

export interface SgLocation {
  id: string;
  isPrimary?: boolean;
  name: string;
  brand?: string;
  area?: string;
  short?: string;
  address?: string;
  city?: string;
  addressFull?: string;
  phone?: string;
  phoneRaw?: string;
  languagesLabel?: string;
  hours?: Record<string, string>;
  hoursText?: string;
  footerHours?: string;
  /** Caption under the clinic photo; falls back to the "photo pending" label. */
  photoCaption?: string;
  transit?: { icon?: string; text?: string };
  image?: string;
  mapQuery?: string;
  lat?: number;
  lng?: number;
  intro?: string;
  footerTitle?: string;
  footerNote?: string;
  gbpName?: string;
  pageNote?: string;
  langOptionLabel?: string;
  email?: string;
}

export interface SgSiteInfo {
  businessName?: string;
  businessNameEN?: string;
  description?: string;
  phone?: string;
  locations?: SgLocation[];
  clinicServices?: string[];
  [key: string]: unknown;
}

export interface SgHeader {
  logo?: { title?: string; subtitle?: string; image?: string };
  nav?: Array<{ key?: string; label: string; url: string; hot?: boolean; book?: boolean }>;
  util?: { phonePrefix?: Record<string, string> };
  mobileBar?: Record<string, string>;
}

export interface SgFooter {
  about?: { title?: string; text?: string };
  clinicLinkText?: string;
  quickLinks?: { title?: string; links?: Array<{ text: string; url: string }> };
  legal?: { left?: string; right?: string };
  cta?: { title?: string; text?: string; buttons?: SgButton[] };
  reviews?: {
    tag?: string;
    title?: string;
    text?: string;
    button?: SgButton;
    placeholder?: string;
    /** sample or synced reviews; when present they replace the placeholder cards */
    items?: Array<{ name: string; text: string; rating?: number; service?: string; clinic?: string; date?: string }>;
    interval?: number;
    sampleNote?: string;
  };
}

export interface SgPageHead {
  title: string;
  lead?: string;
  image?: string;
  alt?: string;
  icon?: string;
  crumbLabel?: string;
  buttons?: SgButton[];
  /** layout: 'page-header' (default) or a hero layout id */
  variant?: string;
  /** photo layouts: text position and photo darkness (0–1) */
  photoContentPosition?: 'center' | 'center-below' | 'left' | 'left-below';
  photoOverlayOpacity?: number;
}

export type SgBlock = { type: string; bg?: 'field' | 'dark'; [key: string]: any };

export interface SgPage {
  seo?: { title?: string; description?: string; ogImage?: string };
  head?: SgPageHead;
  blocks?: SgBlock[];
  /** booking bar: true, or { variant } to pick its layout */
  cta?: boolean | { variant?: string };
  [key: string]: any;
}

export interface SgService extends SgPage {
  slug: string;
  order?: number;
  icon?: string;
  featured?: boolean;
  tag?: string;
  title: string;
  hubTitle?: string;
  list?: string[];
}

export interface SgPost {
  slug: string;
  title: string;
  excerpt?: string;
  image?: string;
  icon?: string;
  category?: string;
  author?: string;
  reviewedBy?: string;
  readTime?: string;
  publishDate?: string;
  published?: boolean;
  contentMarkdown?: string;
  content?: string;
  faq?: Array<{ question: string; answer: string }>;
  relatedServices?: string[];
  tags?: string[];
}
