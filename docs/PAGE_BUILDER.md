# Page Builder (Admin → Page Builder 页面编辑)

One editor for every site, whatever its design. Phase 1 of the admin unification.

## What it does
- **Sections list** (left): every section of the page, in page order. Move up/down, hide/show,
  add (re-show a hidden section, or on block pages copy a block type already used on the site),
  remove (block pages).
- **Section editor** (middle): name + help text, **variant picker with thumbnails**, then all
  fields (generic form: text, photos with the media picker, lists, colours…).
- **Live preview** (right): the real page in an iframe, desktop / tablet / phone. Selecting a
  section scrolls the preview to it and outlines it. Links inside the preview are disabled.
  **Unsaved edits show in the preview** (Phase 2): ~0.7 s after you stop typing the editor stores a
  draft and the preview reloads with it (the new version loads hidden and swaps in, no flashing).
  Save publishes and deletes the draft; Discard deletes it.

URL: `/admin/pages?siteId=<id>&locale=<loc>&page=<slug>`.

## Page models
| Model | Sites | Structure | Order / visibility |
|---|---|---|---|
| classic | Hu Lin, Alex… | one key per section in `pages/<slug>.json` | `pages/<slug>.layout.json` (`sections: [{id}]`, absent = hidden) |
| signature | DC Dental | `hero`/`head` + `blocks[]` + optional `cta` | order of `blocks[]`; `hidden: true` skips a block |

The model is picked by `theme.json` `skin`. Code: `lib/page-builder/model.ts` (pure functions).

## Section library
`lib/page-builder/registry.ts` — shared, no client data:
- `SECTION_TYPES`: labels (zh/en), help text, variants (+ default).
- `CLASSIC_PAGES`: per classic page, its layout ids → section type, content paths, variant paths.
- Thumbnails: `components/admin/page-builder/VariantThumb.tsx` (shape lists on a 120×76 canvas).

To add a variant: implement it in the section component, add it to `SECTION_TYPES`, add a
thumbnail entry `'<type>:<variant>'`.

## Preview across sites
The preview loads `/<locale>/<page>?__preview_site=<siteId>` on the admin's own domain.
`middleware.ts` forwards it as `x-preview-site` (client-sent copies are stripped);
`lib/content.ts resolveSiteId` honours it **only** for a valid admin session with access to that
site. Responses are `no-store` + `noindex`.

Rendered sections carry `data-section` markers (`display:contents` wrappers or attributes — no
layout effect) so the preview can find them.

## Drafts (Phase 2)
- API: `PUT /api/admin/page-builder/draft` `{siteId, locale, files: {path: data|null}}`,
  `DELETE /api/admin/page-builder/draft?siteId=&locale=`. Needs a session with access to the
  site and content-write role. Only `pages/<slug>.json` and `pages/<slug>.layout.json`.
- Storage (`lib/page-builder/drafts.ts`): `content_entries` rows with the reserved site id
  `__page_builder_drafts__`, path `<userId>/<siteId>/<content path>` (every site query filters by
  its own site_id, so drafts never reach a live page). Ignored after 24 h. Local file mode keeps
  drafts in memory.
- Preview: `?__preview_site=<id>&__draft=1` → middleware sets `x-preview-draft` → `loadContent`
  returns the admin's own draft for that file (same session/site checks as the preview switch).

## Services section variants (shared)
`components/sections/ServiceCatalog.tsx` (+ `styles/service-catalog.css`) renders the "all services"
section for every site and skin. Callers map their own data to `CatalogItem` / `CatalogCategory`:
- classic services page: `servicesList.items` + `categories` + service detail files; variant in
  `servicesList.variant` (default `category-detail`, the original Hu Lin look).
- signature `services-hub` block: the site's service files (`hubTitle`, `list`, `head.image/lead`,
  `tag`, `featured`); variant in the block's `variant` (default `icon-cards`, the original DC look).

Variants: `icon-cards`, `photo-cards`, `compact-list`, `alternating`, `featured` (flagged services,
else the first two), `category-detail`, `category-tabs`, `accordion` (the category ones fall back to a
flat list when a site has no categories). Colours follow the skin's CSS variables.
Signature blocks whose type has variants get a variant picker automatically (`blocks[i].variant`).

The same variants are used by:
- signature `services-grid` (home; default `icon-cards`, 4 per row; photos come from the linked
  service file) and `related-services` (service pages; default `icon-cards`, 4 per row). Optional
  `cols` (2–4) sets cards per row.
- classic home `services` (`ServicesSection`): a shared variant renders ServiceCatalog; the older
  values (`grid-cards-3x`, `detail-alternating`…) still render their original design. The picker
  lists an older style (marked 旧版) only while the section still uses it (`VariantDef.legacy`).

## Hero layouts (shared)
`components/sections/Hero.tsx` is the hero for every site and page model; one list of 11 layouts
(`HERO_VARIANTS`): `photo-rotate` (slideshow, `components/signature/HeroRotate.tsx`) plus the 10
`HeroSection` layouts. Content shape is converted when a site picks a layout from the other family:
- signature `hero.slides[]` → first slide's text, every slide's photo (`classicFromSlides`).
- classic flat fields → one slide per photo (`image` + `gallery`), same text (`slidesFromClassic`).

On signature sites the HeroSection layouts sit in `.hx`, which the skin's element rules skip
(`:where(:not(.hx *))` in `styles/signature.css`); the theme's `--primary`… variables are injected
for them. On classic sites the slideshow sits in `.fhx` (`styles/hero-rotate.css`).

## Booking bar
Signature pages list 预约栏 on every page (pinned bottom); hiding it removes `cta` from the page,
showing it (eye icon or 添加 Add) sets `cta: true`. Its text is in footer settings, shared by all pages.
Classic pages use their `cta` section (per-page text, 4 layouts).

## Shared section layouts (both page models)
Every matching section offers one layout list: the signature look first, then the classic layouts.
Ids per kind: `lib/section-layouts.ts`; labels: registry `*_VARIANTS`; thumbnails are copied between
the matching types in `VariantThumb.tsx`.

| Kind | Signature block (default) | Classic section (default) | Layouts |
|---|---|---|---|
| Reviews | `reviews` (`side-carousel`) | `testimonials` (`carousel`) | + carousel, grid, masonry, slider-vertical, featured-single |
| Articles | `articles` (`card-row`) | `blog` (`cards-grid`) | + cards-grid, featured-side, list-detailed, carousel |
| Steps | `steps` (`top-rule`) | `howItWorks` (`horizontal`) | + horizontal, vertical, cards, vertical-image-right |
| Cards | `cards` (`icon-cards`) | `whyChooseUs` (`cards`) | + cards, grid-icons, list |
| Stats | `stats` (`dark-band`) | `statistics` (`grid-2x2`) | + grid-2x2, horizontal-row, vertical-cards |
| Booking bar | `page.cta` / `cta` block (`band`) | `cta` (`centered`) | + centered, split, banner, card-elevated |
| Page top | `head` (`page-header`) | inner-page `hero` = `pageHero` | + the 11 hero layouts |

How it renders (`components/sections/bridge.tsx`):
- signature page, classic layout → `Blocks.tsx` maps the block to the classic component inside `.hx`.
- classic page, signature look → the classic component builds a block and renders `BlockView` inside
  `.sg.sg-embed` (classic theme colours mapped onto the signature tokens; icon sprite included).
`page.cta` may be `true` or `{ variant }`; `head.variant` picks the page top layout.
Classic sections take an optional `locale` for the signature layouts' labels and links.

## Section library (添加 Add) — every site
The Add dialog has three groups: sections this page can show again, copies of sections already on the
site (signature), and new sections from `lib/blocks/starters.ts` (`LIBRARY_TYPES`, starter content in
zh/en with placeholder text to replace). A page with its own booking bar re-shows it instead of adding one.

Classic pages hold added sections in `blocks[]` (each with an `id`); the layout file places them with
`{ "id": "block:<id>" }` among the template sections. Blocks not in the layout file are hidden.
- Render: `components/sections/PageBlocks.tsx` — home renders `PageBlock` in layout order; inner pages
  render `PageBlocks` (CSS `order` = layout index). Blocks use the signature block renderer inside
  `SgEmbed`, with a context built from the classic site (blog posts, services, `site.json` locations,
  `testimonials.json` reviews; clinic buttons go to `/contact`).
- New shared-kind blocks on classic sites start on the classic layout (`CLASSIC_START_VARIANT`).
- Editor: `insertClassicBlock` / `removeClassicBlock` in `lib/page-builder/model.ts`.

## Every page of every site
- Pages listed: `pages/*.json` that have a public route (`hasPublicPage`), plus service detail pages
  `services/<slug>.json` (listed after 服务 Services; drafts and `loadAllItems` honour them).
- Where added sections go (`usesBlockList`):
  - classic pages with a template (`CLASSIC_PAGES`): placed by the layout file (`block:<id>`).
  - signature pages, service pages and fixed-template classic pages (blog, insurance, emergency,
    technology): `blocks[]` order, after the page's own content (`ListBlocks`), before the booking bar.
- Service pages: signature = page top (12 layouts) + blocks + booking bar (shown unless `cta: false`,
  `{ variant }` picks its layout). Classic = 服务页首屏 (`heroVariant`, 4 layouts), 服务内容 (fixed),
  added sections, booking bar (`cta.variant`).
- Library also has the classic sections gallery, conditions, firstVisit, caseStudies, seoHub as
  blocks (block fields = the section's own props); an empty gallery shows an "add photos" note.
