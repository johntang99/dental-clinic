/**
 * Small wireframe pictures of section variants for the page builder.
 * Each thumbnail is a list of shapes on a 120×76 canvas:
 *   i = image, h = heading bar, t = text lines, b = button, c = card outline,
 *   p = photo filling the area (darkened, text sits on top), x = light text on photo,
 *   o = dots row (carousel indicator)
 */
type Shape = [kind: 'i' | 'h' | 't' | 'b' | 'c' | 'p' | 'x' | 'o', x: number, y: number, w: number, h: number];

const cards = (n: number, y = 22, h = 44, gap = 4, x0 = 8, total = 104): Shape[] => {
  const w = (total - gap * (n - 1)) / n;
  return Array.from({ length: n }, (_, i) => ['c', x0 + i * (w + gap), y, w, h] as Shape);
};
const imgCards = (n: number, y = 22, h = 44): Shape[] => {
  const gap = 4;
  const w = (104 - gap * (n - 1)) / n;
  return Array.from({ length: n }).flatMap((_, i) => {
    const x = 8 + i * (w + gap);
    return [['c', x, y, w, h], ['i', x + 2, y + 2, w - 4, h * 0.45], ['t', x + 3, y + h * 0.55, w - 6, h * 0.35]] as Shape[];
  });
};
const title: Shape[] = [['h', 34, 7, 52, 5], ['t', 40, 14, 40, 3]];

const THUMBS: Record<string, Shape[]> = {
  // hero
  'hero:centered': [['p', 0, 0, 120, 76], ['x', 30, 24, 60, 6], ['x', 36, 34, 48, 3], ['b', 46, 46, 28, 7]],
  'hero:split-photo-right': [['h', 8, 20, 46, 6], ['t', 8, 30, 46, 12], ['b', 8, 48, 22, 7], ['i', 62, 10, 50, 56]],
  'hero:split-photo-left': [['i', 8, 10, 50, 56], ['h', 66, 20, 46, 6], ['t', 66, 30, 46, 12], ['b', 66, 48, 22, 7]],
  'hero:overlap': [['i', 30, 6, 84, 64], ['c', 6, 18, 50, 40], ['h', 10, 24, 40, 5], ['t', 10, 33, 40, 10], ['b', 10, 47, 20, 6]],
  'hero:photo-background': [['p', 0, 0, 120, 76], ['x', 10, 26, 54, 6], ['x', 10, 36, 44, 3], ['b', 10, 48, 26, 7]],
  'hero:photo-screenwide-top': [['i', 0, 0, 120, 40], ['h', 8, 46, 60, 5], ['t', 8, 54, 70, 8], ['b', 8, 65, 22, 6]],
  'hero:video-background': [['p', 0, 0, 120, 76], ['x', 10, 26, 54, 6], ['b', 10, 40, 26, 7], ['c', 92, 54, 18, 12]],
  'hero:gallery-background': [['p', 0, 0, 120, 76], ['x', 10, 26, 54, 6], ['b', 10, 40, 26, 7], ['o', 50, 66, 20, 4]],
  'hero:gallery-screenwide-top': [['i', 0, 0, 120, 40], ['o', 50, 34, 20, 4], ['h', 8, 46, 60, 5], ['t', 8, 54, 70, 8]],
  'hero:smile-draw': [['h', 8, 20, 46, 6], ['t', 8, 30, 46, 12], ['b', 8, 48, 22, 7], ['c', 66, 16, 44, 44]],
  'hero:photo-rotate': [['p', 0, 0, 120, 76], ['x', 10, 22, 50, 6], ['x', 10, 32, 40, 3], ['b', 10, 42, 24, 7], ['o', 10, 64, 40, 4]],
  // testimonials / reviews
  'testimonials:carousel': [...title, ...cards(3, 24, 38), ['o', 50, 67, 20, 4]],
  'testimonials:grid': [...title, ...cards(3, 22, 22), ...cards(3, 48, 22)],
  'testimonials:masonry': [...title, ['c', 8, 22, 33, 30], ['c', 8, 55, 33, 16], ['c', 44, 22, 32, 18], ['c', 44, 43, 32, 28], ['c', 79, 22, 33, 24], ['c', 79, 49, 33, 22]],
  'testimonials:slider-vertical': [...title, ['c', 24, 24, 72, 40], ['o', 104, 30, 4, 28]],
  'testimonials:featured-single': [['h', 20, 16, 80, 8], ['t', 24, 30, 72, 14], ['t', 44, 52, 32, 4]],
  // how it works
  'howItWorks:horizontal': [...title, ...cards(4, 26, 30)],
  'howItWorks:vertical': [...title, ['c', 26, 22, 68, 14], ['c', 26, 39, 68, 14], ['c', 26, 56, 68, 14]],
  'howItWorks:cards': [...title, ...imgCards(3, 22, 46)],
  'howItWorks:vertical-image-right': [['h', 8, 8, 40, 5], ['c', 8, 18, 52, 15], ['c', 8, 36, 52, 15], ['c', 8, 54, 52, 15], ['i', 66, 12, 46, 56]],
  // conditions
  'conditions:grid-cards': [...title, ...cards(4, 22, 20), ...cards(4, 46, 20)],
  'conditions:categories-tabs': [...title, ['b', 20, 22, 18, 5], ['c', 41, 22, 18, 5], ['c', 62, 22, 18, 5], ...cards(3, 32, 34)],
  'conditions:list-detailed': [...title, ['t', 12, 24, 96, 10], ['t', 12, 38, 96, 10], ['t', 12, 52, 96, 10]],
  'conditions:icon-grid': [...title, ...Array.from({ length: 8 }).map((_, i) => ['c', 14 + (i % 4) * 24, 24 + Math.floor(i / 4) * 24, 18, 18] as Shape)],
  // services
  'services:grid-cards-2x': [...title, ...imgCards(2, 22, 48)],
  'services:grid-cards-3x': [...title, ...imgCards(3, 22, 48)],
  'services:featured-large': [...title, ['c', 8, 22, 54, 48], ['i', 10, 24, 50, 26], ['c', 66, 22, 46, 22], ['c', 66, 48, 46, 22]],
  'services:list-horizontal': [...title, ...imgCards(4, 22, 44), ['o', 50, 69, 20, 4]],
  'services:accordion': [...title, ['c', 16, 22, 88, 8], ['c', 16, 32, 88, 20], ['c', 16, 54, 88, 8], ['c', 16, 64, 88, 8]],
  'services:tabs': [...title, ['b', 14, 22, 20, 5], ['c', 36, 22, 20, 5], ['c', 58, 22, 20, 5], ['i', 14, 32, 44, 36], ['t', 62, 34, 44, 20]],
  'services:detail-alternating': [['i', 8, 6, 46, 28], ['t', 60, 10, 52, 18], ['t', 8, 44, 52, 18], ['i', 66, 40, 46, 28]],
  'services:detail-image-right': [['t', 8, 10, 52, 18], ['i', 66, 6, 46, 28], ['t', 8, 44, 52, 18], ['i', 66, 40, 46, 28]],
  // blog
  'blog:cards-grid': [...title, ...imgCards(3, 22, 48)],
  'blog:featured-side': [...title, ['i', 8, 22, 56, 46], ['t', 70, 24, 42, 10], ['t', 70, 40, 42, 10], ['t', 70, 56, 42, 10]],
  'blog:list-detailed': [...title, ['i', 12, 22, 22, 14], ['t', 38, 23, 70, 12], ['i', 12, 40, 22, 14], ['t', 38, 41, 70, 12], ['i', 12, 58, 22, 14], ['t', 38, 59, 70, 12]],
  'blog:carousel': [...title, ...imgCards(3, 22, 42), ['o', 50, 68, 20, 4]],
  // gallery
  'gallery:grid-uniform': [...title, ...Array.from({ length: 8 }).map((_, i) => ['i', 8 + (i % 4) * 26.5, 22 + Math.floor(i / 4) * 26, 24, 24] as Shape)],
  'gallery:grid-masonry': [...title, ['i', 8, 22, 32, 28], ['i', 8, 53, 32, 18], ['i', 44, 22, 32, 18], ['i', 44, 43, 32, 28], ['i', 80, 22, 32, 30], ['i', 80, 55, 32, 16]],
  'gallery:carousel': [...title, ['i', 8, 22, 104, 42], ['o', 50, 68, 20, 4]],
  // why choose us
  'whyChooseUs:cards': [...title, ...cards(3, 22, 46)],
  'whyChooseUs:grid-icons': [...title, ...Array.from({ length: 6 }).map((_, i) => ['c', 12 + (i % 3) * 34, 24 + Math.floor(i / 3) * 24, 28, 18] as Shape)],
  'whyChooseUs:list': [...title, ['t', 20, 24, 80, 10], ['t', 20, 38, 80, 10], ['t', 20, 52, 80, 10]],
  // cta
  'cta:centered': [['c', 0, 14, 120, 48], ['h', 30, 24, 60, 6], ['t', 36, 34, 48, 4], ['b', 40, 44, 18, 7], ['b', 62, 44, 18, 7]],
  'cta:split': [['c', 0, 14, 120, 48], ['h', 8, 26, 50, 6], ['t', 8, 36, 50, 8], ['i', 66, 18, 48, 40]],
  'cta:banner': [['p', 0, 22, 120, 32], ['x', 8, 34, 60, 6], ['b', 86, 33, 26, 8]],
  'cta:card-elevated': [['c', 14, 12, 92, 52], ['h', 30, 24, 60, 6], ['t', 36, 34, 48, 4], ['b', 46, 46, 28, 7]],
  // intro / text
  'intro:centered': [['h', 30, 20, 60, 6], ['t', 20, 32, 80, 22]],
  'intro:left': [['h', 8, 20, 60, 6], ['t', 8, 32, 80, 22]],
  'profile:split': [['i', 8, 10, 38, 56], ['h', 54, 14, 50, 6], ['t', 54, 26, 58, 34]],
  'profile:stacked': [['i', 42, 6, 36, 30], ['h', 30, 42, 60, 5], ['t', 20, 52, 80, 18]],
  'credentialsList:list': [['h', 8, 8, 50, 5], ['c', 8, 18, 104, 14], ['c', 8, 35, 104, 14], ['c', 8, 52, 104, 14]],
  'credentialsList:grid': [['h', 8, 8, 50, 5], ...cards(2, 18, 22), ...cards(2, 44, 22)],
  'specializations:grid-2': [...title, ...cards(2, 22, 22), ...cards(2, 47, 22)],
  'specializations:grid-3': [...title, ...cards(3, 22, 22), ...cards(3, 47, 22)],
  'specializations:list': [...title, ['t', 20, 24, 80, 10], ['t', 20, 38, 80, 10], ['t', 20, 52, 80, 10]],
  'philosophy:cards': [...title, ...cards(2, 22, 22), ...cards(2, 47, 22)],
  'philosophy:timeline': [...title, ['c', 16, 24, 4, 44], ['t', 26, 24, 80, 10], ['t', 26, 40, 80, 10], ['t', 26, 56, 80, 10]],
  'journey:prose': [['h', 8, 10, 60, 6], ['t', 8, 22, 104, 44]],
  'journey:card': [['c', 8, 8, 104, 60], ['h', 16, 16, 60, 6], ['t', 16, 28, 88, 32]],
  'affiliations:compact': [['h', 8, 8, 40, 5], ['t', 8, 18, 48, 40], ['h', 64, 8, 40, 5], ['t', 64, 18, 48, 40]],
  'affiliations:detailed': [['h', 8, 8, 40, 5], ['c', 8, 18, 48, 22], ['c', 8, 44, 48, 22], ['h', 64, 8, 40, 5], ['t', 64, 18, 48, 48]],
  'clinic:split': [['t', 8, 14, 50, 44], ['i', 64, 10, 48, 56]],
  'clinic:cards': [...title, ...cards(3, 22, 46)],
  'statistics:grid-2x2': [...title, ...cards(2, 22, 22), ...cards(2, 47, 22)],
  'statistics:horizontal-row': [...title, ...cards(4, 30, 22)],
  'statistics:vertical-cards': [...title, ['c', 30, 22, 60, 14], ['c', 30, 39, 60, 14], ['c', 30, 56, 60, 14]],
  'categoriesLayout:categories-tabs': [...title, ['b', 20, 22, 18, 5], ['c', 41, 22, 18, 5], ['c', 62, 22, 18, 5], ...cards(3, 32, 34)],
  'categoriesLayout:category-detail-alternating': [['i', 8, 6, 46, 28], ['t', 60, 10, 52, 18], ['t', 8, 44, 52, 18], ['i', 66, 40, 46, 28]],
};

// service catalog — same pictures for the classic services list and the signature hub
const CATALOG_THUMBS: Record<string, Shape[]> = {
  'icon-cards': [...title, ...[0, 1, 2].flatMap((i) => [['c', 8 + i * 36, 22, 32, 46], ['b', 12 + i * 36, 26, 6, 6], ['t', 12 + i * 36, 36, 22, 3], ['t', 12 + i * 36, 42, 18, 14]] as Shape[])],
  'photo-cards': [...title, ...imgCards(3, 22, 48)],
  'compact-list': [...title, ...[0, 1, 2, 3].flatMap((r) => [0, 1].flatMap((c) => [['b', 8 + c * 54, 24 + r * 12, 6, 6], ['t', 18 + c * 54, 25 + r * 12, 36, 3], ['c', 8 + c * 54, 33 + r * 12, 50, 0.5]] as Shape[]))],
  alternating: [['i', 8, 6, 46, 28], ['h', 62, 10, 34, 4], ['t', 62, 17, 48, 10], ['b', 62, 29, 18, 5], ['h', 8, 46, 34, 4], ['t', 8, 53, 48, 10], ['b', 8, 65, 18, 5], ['i', 66, 42, 46, 28]],
  featured: [...title, ['c', 8, 22, 51, 32], ['i', 10, 24, 47, 18], ['c', 61, 22, 51, 32], ['i', 63, 24, 47, 18], ...cards(4, 58, 12)],
  'category-detail': [['i', 64, 4, 48, 26], ['h', 8, 8, 40, 5], ['t', 8, 16, 48, 12], ['c', 8, 36, 104, 16], ['t', 12, 41, 28, 6], ['t', 46, 41, 28, 6], ['t', 80, 41, 28, 6], ['c', 8, 55, 104, 16], ['t', 12, 60, 28, 6], ['t', 46, 60, 28, 6], ['t', 80, 60, 28, 6]],
  'category-tabs': [...title, ['b', 22, 22, 22, 6], ['c', 49, 22, 22, 6], ['c', 76, 22, 22, 6], ...cards(3, 34, 34)],
  accordion: [...title, ['c', 16, 22, 88, 9], ['c', 16, 33, 88, 22], ['t', 22, 39, 60, 10], ['c', 16, 57, 88, 9], ['c', 16, 68, 88, 6]],
};
for (const [variant, shapes] of Object.entries(CATALOG_THUMBS)) {
  THUMBS[`servicesList:${variant}`] = shapes;
  THUMBS[`services-hub:${variant}`] = shapes;
  THUMBS[`services-grid:${variant}`] = shapes;
  THUMBS[`related-services:${variant}`] = shapes;
  if (!THUMBS[`services:${variant}`] || variant === 'accordion') THUMBS[`services:${variant}`] = shapes;
}
THUMBS['services:grid-cards'] = THUMBS['services:detail-alternating'];

// signature looks of the shared sections (lib/section-layouts.ts)
Object.assign(THUMBS, {
  'hero:page-header': [['h', 8, 12, 30, 3], ['h', 8, 22, 48, 7], ['t', 8, 34, 48, 10], ['b', 8, 50, 22, 7], ['i', 64, 10, 48, 56]],
  'testimonials:side-carousel': [['h', 8, 18, 40, 6], ['t', 8, 30, 40, 12], ['b', 8, 48, 24, 7], ['c', 56, 14, 56, 46], ['t', 62, 22, 44, 14], ['o', 74, 64, 20, 4]],
  'blog:card-row': [...title, ...imgCards(3, 22, 50)],
  'howItWorks:top-rule': [...title, ...[0, 1, 2, 3, 4].flatMap((i) => [['b', 8 + i * 21.5, 28, 18, 1.6], ['t', 8 + i * 21.5, 34, 18, 16]] as Shape[])],
  'whyChooseUs:icon-cards': [...title, ...[0, 1, 2].flatMap((i) => [['c', 8 + i * 36, 22, 32, 44], ['h', 12 + i * 36, 27, 6, 6], ['h', 12 + i * 36, 38, 20, 3], ['t', 12 + i * 36, 45, 24, 12]] as Shape[])],
  'statistics:dark-band': [['p', 0, 20, 120, 36], ...[0, 1, 2, 3].flatMap((i) => [['x', 10 + i * 27, 30, 16, 6], ['x', 10 + i * 27, 40, 20, 2]] as Shape[])],
  'cta:band': [['p', 0, 18, 120, 40], ['x', 8, 30, 50, 6], ['x', 8, 40, 40, 2], ['x', 72, 33, 18, 8], ['x', 94, 33, 18, 8]],
} as Record<string, Shape[]>);
// same pictures for the matching sections of both page models
for (const [from, to] of [
  ['hero', 'pageHero'], ['hero', 'sg-head'], ['hero', 'serviceHero'], ['testimonials', 'reviews'], ['blog', 'articles'],
  ['howItWorks', 'steps'], ['whyChooseUs', 'cards'], ['statistics', 'stats'], ['cta', 'sg-cta'],
]) {
  for (const k of Object.keys(THUMBS)) if (k.startsWith(`${from}:`)) THUMBS[`${to}:${k.slice(from.length + 1)}`] = THUMBS[k];
}

const GENERIC: Shape[] = [...title, ['t', 16, 24, 88, 40]];

export function hasThumb(type: string, variant: string) {
  return Boolean(THUMBS[`${type}:${variant}`]);
}

export default function VariantThumb({ type, variant, className }: { type: string; variant?: string; className?: string }) {
  const shapes = (variant && THUMBS[`${type}:${variant}`]) || GENERIC;
  return (
    <svg viewBox="0 0 120 76" className={className} aria-hidden="true">
      <rect width="120" height="76" rx="4" fill="#f8fafc" />
      {shapes.map(([k, x, y, w, h], i) => {
        switch (k) {
          case 'p':
            return <rect key={i} x={x} y={y} width={w} height={h} fill="#64748b" />;
          case 'i':
            return (
              <g key={i}>
                <rect x={x} y={y} width={w} height={h} rx="2" fill="#cbd5e1" />
                <path
                  d={`M${x + w * 0.15} ${y + h * 0.8} L${x + w * 0.4} ${y + h * 0.45} L${x + w * 0.6} ${y + h * 0.65} L${x + w * 0.72} ${y + h * 0.55} L${x + w * 0.88} ${y + h * 0.8}Z`}
                  fill="#94a3b8"
                />
              </g>
            );
          case 'h':
            return <rect key={i} x={x} y={y} width={w} height={h} rx="1.5" fill="#334155" />;
          case 'x':
            return <rect key={i} x={x} y={y} width={w} height={h} rx="1.5" fill="#ffffff" />;
          case 't': {
            const lines = Math.max(1, Math.floor(h / 4));
            return (
              <g key={i}>
                {Array.from({ length: lines }).map((_, j) => (
                  <rect key={j} x={x} y={y + j * 4} width={j === lines - 1 && lines > 1 ? w * 0.6 : w} height="2" rx="1" fill="#94a3b8" />
                ))}
              </g>
            );
          }
          case 'b':
            return <rect key={i} x={x} y={y} width={w} height={h} rx={h / 2} fill="#2563eb" />;
          case 'c':
            return <rect key={i} x={x} y={y} width={w} height={h} rx="2" fill="#ffffff" stroke="#cbd5e1" />;
          case 'o':
            return (
              <g key={i}>
                {[0, 1, 2].map((j) =>
                  w >= h ? (
                    <circle key={j} cx={x + (w / 3) * j + w / 6} cy={y + h / 2} r="1.6" fill={j === 0 ? '#2563eb' : '#cbd5e1'} />
                  ) : (
                    <circle key={j} cx={x + w / 2} cy={y + (h / 3) * j + h / 6} r="1.6" fill={j === 0 ? '#2563eb' : '#cbd5e1'} />
                  )
                )}
              </g>
            );
          default:
            return null;
        }
      })}
    </svg>
  );
}
