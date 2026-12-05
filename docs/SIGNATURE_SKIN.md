# Signature skin

A second front-end design for the dental system, first used by **DC Dental · Harvardian Dental Care** (`dc-dental`). It reproduces the client-approved prototype (`clients/实惠牙科/index.html`) and reads the same content tables as every other site.

## Switching it on

`theme.json` → `"skin": "signature"`. Sites without it keep the classic components unchanged. The switch lives in `lib/signature/skin.ts`; each route checks it and renders the signature page or the classic one.

Colours, fonts and the dark band gradient also come from `theme.json` (`colors`, `typography.fonts`, `typography.fontStylesheets`, `typography.localeFonts.ko`, `signature.*`). `components/signature/Shell.tsx` turns them into CSS variables used by `styles/signature.css`. Every rule there is scoped under `.sg`.

## Pages and content

| URL | Content entry |
|---|---|
| `/` | `pages/home.json`: `hero` (variant `photo-rotate`, full-bleed rotating photos, each slide with its own text) + `blocks` |
| `/services`, `/services/{slug}` | `pages/services.json`, `services/{slug}.json` (every service uses `/services/...`) |
| `/about`, `/team`, `/case-studies`, `/blog`, `/insurance`, `/book` | `pages/{name}.json` |
| `/blog/{slug}` | `blog/{slug}.json` (`contentMarkdown`, `faq`, `relatedServices`) |
| `/clinics/{id}` | `site.json` → `locations[]` |

These routes are shared by the shell on every page: `header.json` (`logo`, `nav`), `footer.json` (`about`, `quickLinks`, `legal`, shared `cta` band and `reviews` placeholder) and `site.json` → `locations[]` (top-bar phones, footer columns, mobile call bar).

Every page entry is `{ seo, head, blocks[], cta }`. The block types are rendered in `components/signature/Blocks.tsx`:

`stats`, `programs`, `doctor`, `services-grid`, `services-hub`, `related-services`, `clinics`, `reviews`, `articles`, `faq` (emits FAQPage JSON-LD), `cards`, `steps`, `when-steps`, `split`, `table`, `timeline`, `case-slots`, `media`, `team`, `booking`, `cta`.

Any block takes `bg: "field" | "dark"`, and most take an optional `note`, which renders as the dashed “to be confirmed” tag. UI labels such as breadcrumbs, “Learn more” and “Step n” come from `lib/signature/i18n.ts` (zh, en, ko, es).

Routes the skin doesn't use return 404 on signature sites: gallery, pricing, conditions, emergency, new-patients, technology, local-SEO `[slug]`, privacy and terms. `/contact` redirects to `/book`.

## Booking requests

`/book` posts to `/api/booking/request`. The request is stored in `bookings` (`service_type = "request"`, with clinic, language, insurance and visit in `details`), so it shows in Admin → Bookings. The patient gets a confirmation email. The clinic notice goes to Admin → Booking Settings → notification emails, plus `site.json` → `locations[].email` when set. A booking link can preselect a clinic: `/book?clinic=bayside`.
