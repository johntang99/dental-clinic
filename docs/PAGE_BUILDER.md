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
  Phase 1 previews the **saved** version (Save refreshes it); Phase 2 adds unsaved-draft preview.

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
