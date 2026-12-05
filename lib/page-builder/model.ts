/**
 * Page-builder model: turns a page's JSON (+ layout file for classic pages)
 * into one list of sections the editor can show, reorder and hide, and
 * applies those edits back to the right file. Pure functions — no I/O.
 */
import { CLASSIC_PAGES, PAGE_SETTING_KEYS, SECTION_TYPES, type ClassicSectionDef } from './registry';
import { BLOCK_PREFIX } from '@/lib/blocks/starters';

export type PageModel = 'classic' | 'signature';

export interface BuilderSection {
  /** unique within the page: layout id, 'hero', 'head', 'block-3', 'cta', 'seo', 'other' */
  key: string;
  /** SECTION_TYPES key */
  type: string;
  /** extra label (e.g. block title) */
  subtitle?: string;
  hidden: boolean;
  movable: boolean;
  hideable: boolean;
  removable: boolean;
  /** value of data-section in the rendered page, if the preview can scroll to it */
  anchor?: string;
  /** content paths edited by this section */
  paths: string[][];
  variantPaths?: string[][];
  /** fixed sections are pinned top/bottom (shown with a pin icon) */
  pinned?: 'top' | 'bottom';
  /** signature blocks: index in blocks[] */
  blockIndex?: number;
}

export interface LayoutFile {
  sections: Array<{ id: string; [k: string]: unknown }>;
}

export const getAt = (obj: any, path: string[]) =>
  path.reduce((acc, k) => (acc == null ? undefined : acc[k]), obj);

export function setAt<T extends Record<string, any>>(obj: T, path: string[], value: unknown): T {
  if (!path.length) return value as T;
  const [head, ...rest] = path;
  const base: any = Array.isArray(obj) ? [...obj] : { ...(obj || {}) };
  base[head] = rest.length ? setAt(base[head] ?? (/^\d+$/.test(rest[0]) ? [] : {}), rest, value) : value;
  return base;
}

const hasValue = (v: unknown) =>
  v !== undefined && v !== null && !(typeof v === 'object' && !Array.isArray(v) && Object.keys(v as object).length === 0);

// ── classic ───────────────────────────────────────────────────────────

function classicSection(def: ClassicSectionDef, hidden: boolean, movable: boolean): BuilderSection {
  return {
    key: def.id,
    type: def.type,
    hidden,
    movable,
    hideable: movable,
    removable: false,
    anchor: def.id,
    paths: def.paths,
    variantPaths: def.variantPaths,
  };
}

function genericFor(key: string): BuilderSection {
  const type = SECTION_TYPES[key] ? key : 'generic';
  return {
    key,
    type,
    subtitle: type === 'generic' ? key : undefined,
    hidden: false,
    movable: false,
    hideable: false,
    removable: false,
    paths: [[key]],
    variantPaths: SECTION_TYPES[type]?.variants ? [[key, 'variant']] : undefined,
  };
}

function seoSection(content: any): BuilderSection[] {
  return content && 'seo' in content
    ? [{ key: 'seo', type: 'seo', hidden: false, movable: false, hideable: false, removable: false, paths: [['seo']], pinned: 'top' }]
    : [];
}

/** A block added to a classic page (layout entry `block:<id>`). */
function classicBlockSection(content: any, key: string, hidden: boolean): BuilderSection | null {
  const blocks: any[] = Array.isArray(content?.blocks) ? content.blocks : [];
  const i = blocks.findIndex((b) => `${BLOCK_PREFIX}${b?.id}` === key);
  if (i < 0) return null;
  const b = blocks[i];
  return {
    key,
    type: SECTION_TYPES[b?.type] ? b.type : 'generic',
    subtitle: typeof b?.title === 'string' && b.title ? b.title : undefined,
    hidden,
    movable: true,
    hideable: true,
    removable: true,
    anchor: key,
    paths: [['blocks', String(i)]],
    variantPaths: SECTION_TYPES[b?.type]?.variants ? [['blocks', String(i), 'variant']] : undefined,
    blockIndex: i,
  };
}

export function classicSections(slug: string, content: any, layout: LayoutFile | null): BuilderSection[] {
  const page = CLASSIC_PAGES[slug];
  const out: BuilderSection[] = [...seoSection(content)];
  const claimed = new Set<string>(['seo']);

  if (page) {
    const defs = new Map(page.sections.map((d) => [d.id, d]));
    const present = (d: ClassicSectionDef) => d.paths.some((p) => hasValue(getAt(content, p)));
    const useLayout = page.layout && Boolean(layout?.sections?.length);
    const listed: string[] = useLayout ? layout!.sections.map((s) => s.id) : [];

    if (useLayout) {
      for (const id of listed) {
        if (id.startsWith(BLOCK_PREFIX)) {
          const sec = classicBlockSection(content, id, false);
          if (sec) out.push(sec);
          continue;
        }
        const def = defs.get(id) || { id, type: SECTION_TYPES[id] ? id : 'generic', paths: [[id]] };
        out.push(classicSection(def, false, true));
      }
      for (const def of page.sections) {
        if (!listed.includes(def.id) && present(def)) out.push(classicSection(def, true, true));
      }
    } else {
      // No layout file yet: the page shows every section that has content,
      // in template order. Editing order/visibility creates the layout file.
      for (const def of page.sections) {
        if (present(def)) out.push(classicSection(def, false, page.layout));
      }
    }
    // added blocks not placed by the layout file are hidden
    for (const b of Array.isArray(content?.blocks) ? content.blocks : []) {
      const key = `${BLOCK_PREFIX}${b?.id}`;
      if (b?.id && !(useLayout && listed.includes(key))) {
        const sec = classicBlockSection(content, key, true);
        if (sec) out.push(sec);
      }
    }
    for (const sec of out) sec.paths.forEach((p) => claimed.add(p[0]));
    claimed.add('blocks');
  }

  const leftovers = Object.keys(content || {}).filter((k) => !claimed.has(k) && !PAGE_SETTING_KEYS.has(k));
  if (page) {
    if (leftovers.length) {
      out.push({
        key: 'other',
        type: 'generic',
        subtitle: leftovers.join(', '),
        hidden: false,
        movable: false,
        hideable: false,
        removable: false,
        paths: leftovers.map((k) => [k]),
        pinned: 'bottom',
      });
    }
  } else {
    for (const k of leftovers) out.push(genericFor(k));
  }
  return out;
}

/** New layout file from the editor's visible order (keeps extra props of existing entries). */
export function classicLayoutFrom(sections: BuilderSection[], previous: LayoutFile | null): LayoutFile {
  const prev = new Map((previous?.sections || []).map((s) => [s.id, s]));
  return {
    ...(previous || {}),
    sections: sections
      .filter((s) => s.movable && !s.hidden)
      .map((s) => prev.get(s.key) || { id: s.key }),
  };
}

// ── signature ─────────────────────────────────────────────────────────

export function signatureSections(content: any): BuilderSection[] {
  const out: BuilderSection[] = [...seoSection(content)];
  if (content?.hero) {
    out.push({ key: 'hero', type: 'hero', hidden: false, movable: false, hideable: false, removable: false, anchor: 'hero', paths: [['hero']], variantPaths: [['hero', 'variant']], pinned: 'top' });
  }
  if (content?.head) {
    out.push({ key: 'head', type: 'sg-head', hidden: false, movable: false, hideable: false, removable: false, anchor: 'head', paths: [['head']], variantPaths: [['head', 'variant']], pinned: 'top' });
  }
  (Array.isArray(content?.blocks) ? content.blocks : []).forEach((b: any, i: number) => {
    out.push({
      key: `block-${i}`,
      type: SECTION_TYPES[b?.type] ? b.type : 'generic',
      subtitle: typeof b?.title === 'string' && b.title ? b.title : undefined,
      hidden: Boolean(b?.hidden),
      movable: true,
      hideable: true,
      removable: true,
      anchor: `block-${i}`,
      paths: [['blocks', String(i)]],
      variantPaths: SECTION_TYPES[b?.type]?.variants ? [['blocks', String(i), 'variant']] : undefined,
      blockIndex: i,
    });
  });
  // Booking bar: always listed so it can be switched on for any page; its text
  // lives in footer settings (shared by every page), the page only says yes/no.
  out.push({ key: 'cta', type: 'sg-cta', hidden: !content?.cta, movable: false, hideable: true, removable: false, anchor: 'cta', paths: [['cta']], variantPaths: [['cta', 'variant']], pinned: 'bottom' });
  const known = new Set(['seo', 'hero', 'head', 'blocks', 'cta']);
  for (const k of Object.keys(content || {})) {
    if (!known.has(k)) out.push({ ...genericFor(k), pinned: 'bottom' });
  }
  return out;
}

export function moveBlock(content: any, from: number, to: number) {
  const blocks = [...(content.blocks || [])];
  const [b] = blocks.splice(from, 1);
  blocks.splice(to, 0, b);
  return { ...content, blocks };
}

export function setBlockHidden(content: any, index: number, hidden: boolean) {
  const blocks = [...(content.blocks || [])];
  const b = { ...blocks[index] };
  if (hidden) b.hidden = true;
  else delete b.hidden;
  blocks[index] = b;
  return { ...content, blocks };
}

/** Signature booking bar on/off (page.cta). */
export function setCtaShown(content: any, shown: boolean) {
  const next = { ...content };
  if (shown) next.cta = true;
  else delete next.cta;
  return next;
}

/** Classic page: add a block and place it in the layout after `afterKey` (or at the end). */
export function insertClassicBlock(
  content: any,
  sections: BuilderSection[],
  layout: LayoutFile | null,
  block: any,
  id: string,
  afterKey?: string
): { content: any; layout: LayoutFile; key: string } {
  const copy = JSON.parse(JSON.stringify(block));
  delete copy.hidden;
  copy.id = id;
  const key = `${BLOCK_PREFIX}${id}`;
  const visible = sections.filter((s) => s.movable && !s.hidden);
  const idx = afterKey ? visible.findIndex((s) => s.key === afterKey) : -1;
  const at = idx < 0 ? visible.length : idx + 1;
  visible.splice(at, 0, { key, type: copy.type, hidden: false, movable: true, hideable: true, removable: true, paths: [] });
  return { content: { ...content, blocks: [...(content.blocks || []), copy] }, layout: classicLayoutFrom(visible, layout), key };
}

/** Classic page: remove a block and its layout entry. */
export function removeClassicBlock(content: any, layout: LayoutFile | null, key: string) {
  const blocks = (content.blocks || []).filter((b: any) => `${BLOCK_PREFIX}${b?.id}` !== key);
  const next = { ...content, blocks };
  if (!blocks.length) delete next.blocks;
  return {
    content: next,
    layout: layout ? { ...layout, sections: (layout.sections || []).filter((s) => s.id !== key) } : layout,
  };
}

export function removeBlock(content: any, index: number) {
  const blocks = [...(content.blocks || [])];
  blocks.splice(index, 1);
  return { ...content, blocks };
}

export function insertBlock(content: any, block: any, at: number) {
  const blocks = [...(content.blocks || [])];
  const copy = JSON.parse(JSON.stringify(block));
  delete copy.hidden;
  blocks.splice(at, 0, copy);
  return { ...content, blocks };
}

export function sectionsFor(model: PageModel, slug: string, content: any, layout: LayoutFile | null) {
  return model === 'signature' ? signatureSections(content) : classicSections(slug, content, layout);
}
