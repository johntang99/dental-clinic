/**
 * Shared section layouts: for each section kind, the signature skin's own look
 * plus the classic layouts. Both skins render every id in the list (see
 * components/sections/bridge.tsx), so every site offers the same choices.
 * Labels and thumbnails live in lib/page-builder/registry.ts / VariantThumb.
 */
export const SHARED_LAYOUTS = {
  reviews: { sg: 'side-carousel', classic: ['carousel', 'grid', 'masonry', 'slider-vertical', 'featured-single'] },
  articles: { sg: 'card-row', classic: ['cards-grid', 'featured-side', 'list-detailed', 'carousel'] },
  steps: { sg: 'top-rule', classic: ['horizontal', 'vertical', 'cards', 'vertical-image-right'] },
  cards: { sg: 'icon-cards', classic: ['cards', 'grid-icons', 'list'] },
  stats: { sg: 'dark-band', classic: ['grid-2x2', 'horizontal-row', 'vertical-cards'] },
  cta: { sg: 'band', classic: ['centered', 'split', 'banner', 'card-elevated'] },
  head: { sg: 'page-header' },
} as const;

export type SharedKind = keyof typeof SHARED_LAYOUTS;

/** The classic layout to render, or undefined when the signature look applies. */
export function classicLayout(kind: Exclude<SharedKind, 'head'>, variant?: string): string | undefined {
  const list = SHARED_LAYOUTS[kind].classic as readonly string[];
  return variant && list.includes(variant) ? variant : undefined;
}

/** True when a classic section should render the signature look. */
export function isSgLayout(kind: SharedKind, variant?: string): boolean {
  return variant === SHARED_LAYOUTS[kind].sg;
}
