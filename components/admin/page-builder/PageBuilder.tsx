'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { SignatureFieldsForm, labelFor } from '@/components/admin/panels/SignatureFieldsForm';
import { ImagePickerModal } from '@/components/admin/ImagePickerModal';
import VariantThumb from './VariantThumb';
import { RotationSecondsField } from '@/components/admin/panels/RotationSecondsField';
import { ROTATING_HERO_VARIANTS } from '@/lib/hero-rotation';
import { PAGE_LABELS, SECTION_TYPES, pagePath } from '@/lib/page-builder/registry';
import { BLOCK_PREFIX, LIBRARY_TYPES, newBlockId, starterBlock } from '@/lib/blocks/starters';
import {
  type BuilderSection,
  type LayoutFile,
  type PageModel,
  classicLayoutFrom,
  getAt,
  insertBlock,
  insertClassicBlock,
  removeClassicBlock,
  setCtaShown,
  usesBlockList,
  hasPublicPage,
  moveBlock,
  removeBlock,
  sectionsFor,
  setAt,
  setBlockHidden,
} from '@/lib/page-builder/model';

interface SiteOption {
  id: string;
  name: string;
  defaultLocale?: string;
  supportedLocales?: string[];
}

type Device = 'desktop' | 'tablet' | 'phone';
const DEVICE_WIDTH: Record<Device, number> = { desktop: 1280, tablet: 820, phone: 390 };
const DEVICE_LABEL: Record<Device, string> = { desktop: '电脑 Desktop', tablet: '平板 Tablet', phone: '手机 Phone' };
const LOCALE_LABEL: Record<string, string> = { zh: '中文', en: 'English', ko: '한국어', es: 'Español' };
const PAGE_ORDER = ['home', 'about', 'services', 'team', 'case-studies', 'blog', 'insurance', 'pricing', 'new-patients', 'contact', 'book', 'gallery', 'conditions'];

async function fetchJsonFile(siteId: string, locale: string, path: string): Promise<any | null> {
  const res = await fetch(`/api/admin/content/file?siteId=${encodeURIComponent(siteId)}&locale=${locale}&path=${encodeURIComponent(path)}`);
  if (!res.ok) return null;
  const payload = await res.json();
  try {
    return payload?.content ? JSON.parse(payload.content) : null;
  } catch {
    return null;
  }
}

async function saveJsonFile(siteId: string, locale: string, path: string, data: unknown) {
  const res = await fetch('/api/admin/content/file', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ siteId, locale, path, content: JSON.stringify(data, null, 2) }),
  });
  if (!res.ok) {
    const payload = await res.json().catch(() => ({}));
    throw new Error(payload?.message || `Save failed (${res.status})`);
  }
}

const pageLabel = (slug: string) => {
  if (slug.startsWith('services/')) return `　服务页 · ${slug.slice(9)}`;
  const l = PAGE_LABELS[slug];
  return l ? `${l.zh} ${l.en}` : slug;
};

/** Content file of a builder page: pages/<slug>.json, or services/<slug>.json for service pages. */
const fileOf = (slug: string) => (slug.startsWith('services/') ? `${slug}.json` : `pages/${slug}.json`);

export default function PageBuilder({
  sites,
  initialSiteId,
  initialLocale,
  initialPage,
}: {
  sites: SiteOption[];
  initialSiteId: string;
  initialLocale: string;
  initialPage?: string;
}) {
  const [siteId, setSiteId] = useState(initialSiteId);
  const site = sites.find((s) => s.id === siteId);
  const siteLocales = site?.supportedLocales?.length ? site.supportedLocales : [site?.defaultLocale || 'en'];
  const [locale, setLocale] = useState(siteLocales.includes(initialLocale) ? initialLocale : siteLocales[0]);
  const [model, setModel] = useState<PageModel>('classic');
  const [pages, setPages] = useState<string[]>([]);
  const [slug, setSlug] = useState(initialPage || 'home');
  const [content, setContent] = useState<any>(null);
  const [layout, setLayout] = useState<LayoutFile | null>(null);
  const [savedContent, setSavedContent] = useState('');
  const [savedLayout, setSavedLayout] = useState('');
  const [selected, setSelected] = useState<string>('');
  const [device, setDevice] = useState<Device>('desktop');
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);
  const [showLibrary, setShowLibrary] = useState(false);
  const [libraryItems, setLibraryItems] = useState<Array<{ from: string; block: any }> | null>(null);
  const [confirmRemove, setConfirmRemove] = useState<string>('');
  const [imagePath, setImagePath] = useState<string[] | null>(null);

  const dirtyContent = content !== null && JSON.stringify(content) !== savedContent;
  const dirtyLayout = model === 'classic' && layout !== null && JSON.stringify(layout) !== savedLayout;
  const dirty = dirtyContent || dirtyLayout;

  // keep the URL shareable (site / language / page)
  useEffect(() => {
    const url = new URL(window.location.href);
    url.searchParams.set('siteId', siteId);
    url.searchParams.set('locale', locale);
    url.searchParams.set('page', slug);
    window.history.replaceState(null, '', url.toString());
  }, [siteId, locale, slug]);

  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => {
      if (dirty) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  // site → model (theme skin) + page list
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const theme = await fetchJsonFile(siteId, locale, 'theme.json');
      const res = await fetch(`/api/admin/content/files?siteId=${encodeURIComponent(siteId)}&locale=${locale}`);
      const payload = res.ok ? await res.json() : { files: [] };
      if (cancelled) return;
      const paths: string[] = (payload.files || []).map((f: { path: string }) => f.path);
      const found: string[] = paths
        .filter((p: string) => /^pages\/[^/]+\.json$/.test(p) && !p.endsWith('.layout.json'))
        .map((p: string) => p.slice(6, -5));
      // service detail pages, listed after the services page
      const servicePages = paths
        .filter((p: string) => /^services\/[a-z0-9-]+\.json$/.test(p))
        .map((p: string) => p.slice(0, -5))
        .sort();
      const unique = Array.from(new Set(found)).sort((a, b) => {
        const ia = PAGE_ORDER.indexOf(a);
        const ib = PAGE_ORDER.indexOf(b);
        return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib) || a.localeCompare(b);
      });
      const nextModel: PageModel = theme?.skin === 'signature' ? 'signature' : 'classic';
      setModel(nextModel);
      const routed = unique.filter((p) => hasPublicPage(nextModel, p));
      unique.splice(0, unique.length, ...routed);
      const si = unique.indexOf('services');
      const all = si >= 0 ? [...unique.slice(0, si + 1), ...servicePages, ...unique.slice(si + 1)] : [...unique, ...servicePages];
      setPages(all);
      setSlug((cur) => (all.includes(cur) ? cur : all[0] || 'home'));
    })();
    return () => {
      cancelled = true;
    };
  }, [siteId, locale]);

  // page → content (+ layout)
  const loadPage = useCallback(async () => {
    setStatus('');
    setContent(null);
    setLibraryItems(null);
    const [c, l] = await Promise.all([
      fetchJsonFile(siteId, locale, fileOf(slug)),
      model === 'classic' && !slug.startsWith('services/') ? fetchJsonFile(siteId, locale, `pages/${slug}.layout.json`) : Promise.resolve(null),
    ]);
    setContent(c || {});
    setSavedContent(JSON.stringify(c || {}));
    setLayout(l);
    setSavedLayout(JSON.stringify(l));
  }, [siteId, locale, slug, model]);

  useEffect(() => {
    if (pages.includes(slug)) loadPage();
  }, [pages, slug, loadPage]);

  const sections = useMemo(
    () => (content ? sectionsFor(model, slug, content, layout) : []),
    [model, slug, content, layout]
  );
  useEffect(() => {
    if (!sections.find((s) => s.key === selected)) {
      setSelected(sections.find((s) => s.key !== 'seo')?.key || sections[0]?.key || '');
    }
  }, [sections, selected]);
  const current = sections.find((s) => s.key === selected) || null;

  const guardSwitch = (fn: () => void) => {
    if (dirty && !window.confirm('有未保存的修改，确定离开？ You have unsaved changes — leave anyway?')) return;
    fn();
  };

  // ── edits ────────────────────────────────────────────────────────────
  const writeLayout = (next: BuilderSection[]) => setLayout(classicLayoutFrom(next, layout));
  // block pages and service pages keep added sections in blocks[] order (no layout file)
  const servicePage = slug.startsWith('services/');
  const listBlocks = usesBlockList(model, slug);

  const move = (sec: BuilderSection, dir: -1 | 1) => {
    if (listBlocks && sec.blockIndex !== undefined) {
      const to = sec.blockIndex + dir;
      if (to < 0 || to >= (content.blocks || []).length) return;
      setContent(moveBlock(content, sec.blockIndex, to));
      setSelected(`block-${to}`);
      return;
    }
    const movable = sections.filter((s) => s.movable);
    const i = movable.findIndex((s) => s.key === sec.key);
    const j = i + dir;
    if (j < 0 || j >= movable.length) return;
    const next = [...movable];
    [next[i], next[j]] = [next[j], next[i]];
    writeLayout(next);
  };

  const toggleHidden = (sec: BuilderSection) => {
    if (listBlocks && sec.blockIndex !== undefined) {
      setContent(setBlockHidden(content, sec.blockIndex, !sec.hidden));
      return;
    }
    if (model === 'signature' && sec.key === 'cta') {
      setContent(setCtaShown(content, sec.hidden, servicePage));
      return;
    }
    const movable = sections.filter((s) => s.movable).map((s) => (s.key === sec.key ? { ...s, hidden: !s.hidden } : s));
    writeLayout(movable);
  };

  const remove = (sec: BuilderSection) => {
    if (sec.blockIndex === undefined) return;
    if (!listBlocks && sec.key.startsWith(BLOCK_PREFIX)) {
      const next = removeClassicBlock(content, layout, sec.key);
      setContent(next.content);
      setLayout(next.layout);
      setConfirmRemove('');
      return;
    }
    setContent(removeBlock(content, sec.blockIndex));
    setConfirmRemove('');
  };

  const setVariant = (sec: BuilderSection, variant: string) => {
    let next = content;
    for (const p of sec.variantPaths || []) {
      if (getAt(next, p.slice(0, -1)) === undefined && p.length > 1) continue;
      next = setAt(next, p, variant);
    }
    setContent(next);
  };

  const updateField = (base: string[], path: string[], value: unknown) => {
    setContent((prev: any) => setAt(prev, [...base, ...path], value));
  };

  const openLibrary = async () => {
    setShowLibrary(true);
    if (libraryItems) return;
    if (model !== 'signature') {
      setLibraryItems([]);
      return;
    }
    // Starting points = one example of each block type used on this site.
    const found = new Map<string, { from: string; block: any }>();
    for (const p of pages) {
      const c = p === slug ? content : await fetchJsonFile(siteId, locale, fileOf(p));
      for (const b of c?.blocks || []) {
        if (b?.type && !found.has(b.type)) found.set(b.type, { from: p, block: b });
      }
    }
    setLibraryItems(Array.from(found.values()));
  };

  const addBlock = (block: any) => {
    if (!listBlocks) {
      const next = insertClassicBlock(content, sections, layout, block, newBlockId(), current?.key);
      setContent(next.content);
      setLayout(next.layout);
      setSelected(next.key);
      setShowLibrary(false);
      return;
    }
    const at = current?.blockIndex !== undefined ? current.blockIndex + 1 : (content.blocks || []).length;
    setContent(insertBlock(content, block, at));
    setSelected(`block-${at}`);
    setShowLibrary(false);
  };

  // ── drafts: unsaved edits shown in the preview ───────────────────────
  const layoutPath = `pages/${slug}.layout.json`;
  const draftFiles = () => ({
    [fileOf(slug)]: content,
    // block and service pages have no layout file; null clears any stale layout draft
    ...(slug.startsWith('services/') ? {} : { [layoutPath]: model === 'classic' ? layout : null }),
  });
  const clearServerDrafts = () =>
    fetch(`/api/admin/page-builder/draft?siteId=${encodeURIComponent(siteId)}&locale=${locale}`, { method: 'DELETE' }).catch(() => undefined);

  const save = async () => {
    setBusy(true);
    setStatus('保存中… Saving…');
    try {
      if (dirtyContent) await saveJsonFile(siteId, locale, fileOf(slug), content);
      if (dirtyLayout && layout) await saveJsonFile(siteId, locale, layoutPath, layout);
      setSavedContent(JSON.stringify(content));
      setSavedLayout(JSON.stringify(layout));
      await clearServerDrafts();
      setStatus('已保存并上线 Saved — live on the site');
    } catch (e: any) {
      setStatus(`保存失败 Save failed: ${e?.message || e}`);
    } finally {
      setBusy(false);
    }
  };

  const discard = () => {
    setContent(JSON.parse(savedContent || '{}'));
    setLayout(savedLayout ? JSON.parse(savedLayout) : null);
    clearServerDrafts();
    setStatus('已撤销未保存的修改 Changes discarded');
  };

  // ── preview (two frames: the next version loads hidden, then swaps in) ──
  const baseSrc = `/${locale}${pagePath(slug)}?__preview_site=${encodeURIComponent(siteId)}`;
  const [slots, setSlots] = useState<[string, string]>(['', '']);
  const [active, setActive] = useState(0);
  const [previewMode, setPreviewMode] = useState<'saved' | 'syncing' | 'draft' | 'error'>('saved');
  const activeRef = useRef(0);
  activeRef.current = active;
  const frameRefs = [useRef<HTMLIFrameElement>(null), useRef<HTMLIFrameElement>(null)];
  const nonceRef = useRef(0);

  const requestPreview = useCallback((draft: boolean) => {
    nonceRef.current += 1;
    const src = `${baseSrc}${draft ? '&__draft=1' : ''}&__pv=${nonceRef.current}`;
    setSlots((cur) => {
      const a = activeRef.current;
      if (!cur[a]) {
        const next: [string, string] = [...cur] as [string, string];
        next[a] = src;
        return next;
      }
      const next: [string, string] = [...cur] as [string, string];
      next[1 - a] = src;
      return next;
    });
  }, [baseSrc]);

  // new page / site / language: start fresh with the saved version
  useEffect(() => {
    setSlots(['', '']);
    setActive(0);
    activeRef.current = 0;
    setPreviewMode('saved');
    const t = window.setTimeout(() => requestPreview(false), 0);
    return () => window.clearTimeout(t);
  }, [baseSrc, requestPreview]);

  // after edits settle: store the draft, then preview it
  const draftSeq = useRef(0);
  const wasDirty = useRef(false);
  useEffect(() => {
    if (!content) return;
    if (!dirty) {
      if (wasDirty.current) {
        wasDirty.current = false;
        setPreviewMode('saved');
        requestPreview(false);
      }
      return;
    }
    wasDirty.current = true;
    setPreviewMode('syncing');
    const seq = ++draftSeq.current;
    const t = window.setTimeout(async () => {
      try {
        const res = await fetch('/api/admin/page-builder/draft', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ siteId, locale, files: draftFiles() }),
        });
        if (seq !== draftSeq.current) return;
        if (!res.ok) throw new Error(String(res.status));
        setPreviewMode('draft');
        requestPreview(true);
      } catch {
        if (seq === draftSeq.current) setPreviewMode('error');
      }
    }, 700);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [content, layout, dirty]);

  const boxRef = useRef<HTMLDivElement>(null);
  const [boxWidth, setBoxWidth] = useState(600);
  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setBoxWidth(el.clientWidth));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const frameWidth = DEVICE_WIDTH[device];
  const scale = Math.min(1, boxWidth / frameWidth);

  const anchorRef = useRef<string | undefined>(undefined);
  anchorRef.current = current?.anchor;

  const focusIn = (doc: Document | null | undefined, anchor?: string, smooth = true) => {
    if (!doc) return;
    doc.querySelectorAll('[data-pb-focus]').forEach((el) => {
      (el as HTMLElement).style.outline = '';
      el.removeAttribute('data-pb-focus');
    });
    if (!anchor) return;
    const wrap = doc.querySelector(`[data-section="${anchor}"]`) as HTMLElement | null;
    // markers are either display:contents wrappers (use the first child) or the section itself
    const target = wrap && wrap.style.display === 'contents' ? (wrap.firstElementChild as HTMLElement | null) : wrap;
    if (!target) return;
    target.setAttribute('data-pb-focus', '1');
    target.style.outline = '3px solid #2563eb';
    target.style.outlineOffset = '-3px';
    target.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'start' });
  };
  const focusPreview = useCallback((anchor?: string, smooth = true) => {
    focusIn(frameRefs[activeRef.current].current?.contentDocument, anchor, smooth);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onFrameLoad = (slot: number) => {
    const frame = frameRefs[slot].current;
    const doc = frame?.contentDocument;
    if (!doc || !slots[slot]) return;
    // Preview is for looking: links and forms inside it do nothing.
    doc.addEventListener(
      'click',
      (e) => {
        if ((e.target as HTMLElement)?.closest?.('a,button[type="submit"]')) e.preventDefault();
      },
      true
    );
    doc.addEventListener('submit', (e) => e.preventDefault(), true);
    focusIn(doc, anchorRef.current, false);
    if (slot !== activeRef.current) {
      activeRef.current = slot;
      setActive(slot);
    }
    // images/fonts shift the layout while loading — settle on the section again
    window.setTimeout(() => {
      if (activeRef.current === slot) focusIn(doc, anchorRef.current, false);
    }, 900);
  };

  useEffect(() => {
    focusPreview(current?.anchor);
  }, [current?.anchor, focusPreview]);

  // new device width reflows the page: scroll back to the selected section
  useEffect(() => {
    const t = window.setTimeout(() => focusPreview(anchorRef.current, false), 400);
    return () => window.clearTimeout(t);
  }, [device, boxWidth, focusPreview]);

  // ── render ───────────────────────────────────────────────────────────
  const typeDef = current ? SECTION_TYPES[current.type] : undefined;
  const currentVariant = current?.variantPaths
    ? (getAt(content, current.variantPaths[0]) as string) || ''
    : '';
  // rotating hero layouts: rotation speed sits next to the variant (hero.interval, ms)
  const rotationVariantPath = current?.type === 'hero' ? (current.variantPaths || []).find((p) => p.length > 1 && getAt(content, p.slice(0, -1)) !== undefined) : undefined;
  const rotationPath =
    rotationVariantPath && ROTATING_HERO_VARIANTS.has(currentVariant || typeDef?.defaultVariant || '')
      ? [...rotationVariantPath.slice(0, -1), 'interval']
      : undefined;
  const hiddenClassic = model === 'classic' ? sections.filter((s) => s.movable && s.hidden) : [];
  const ctaOff = model === 'signature' ? sections.find((s) => s.key === 'cta' && s.hidden) : undefined;
  // pages with their own booking bar (shown or hidden) re-show it instead of adding a second one
  const hasOwnCta = sections.some((s) => s.key === 'cta');
  const starters = LIBRARY_TYPES.filter((t) => !(t === 'cta' && hasOwnCta) && !(libraryItems || []).some((it) => it.block?.type === t)).map((t) =>
    starterBlock(t, locale, model === 'signature' ? 'signature' : 'classic')
  );

  return (
    <div className="-mx-6 -my-6 flex h-[calc(100vh-64px)] flex-col bg-gray-50">
      {/* top bar */}
      <div className="flex flex-wrap items-center gap-2 border-b border-gray-200 bg-white px-4 py-2.5">
        <select
          aria-label="网站 Site"
          className="rounded-md border border-gray-200 px-2 py-1.5 text-sm"
          value={siteId}
          onChange={(e) =>
            guardSwitch(() => {
              const next = sites.find((s) => s.id === e.target.value);
              setSiteId(e.target.value);
              const locs = next?.supportedLocales?.length ? next.supportedLocales : [next?.defaultLocale || 'en'];
              setLocale(locs.includes(locale) ? locale : next?.defaultLocale || locs[0]);
            })
          }
        >
          {sites.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
        <div className="flex rounded-md border border-gray-200 bg-gray-50 p-0.5">
          {siteLocales.map((l) => (
            <button
              key={l}
              type="button"
              onClick={() => guardSwitch(() => setLocale(l))}
              className={`rounded px-2.5 py-1 text-xs ${l === locale ? 'bg-white font-semibold text-gray-900 shadow-sm' : 'text-gray-500'}`}
            >
              {LOCALE_LABEL[l] || l}
            </button>
          ))}
        </div>
        <select
          aria-label="页面 Page"
          className="rounded-md border border-gray-200 px-2 py-1.5 text-sm"
          value={slug}
          onChange={(e) => guardSwitch(() => setSlug(e.target.value))}
        >
          {pages.map((p) => (
            <option key={p} value={p}>
              {pageLabel(p)}
            </option>
          ))}
        </select>
        <span className="ml-1 rounded bg-gray-100 px-2 py-0.5 text-[11px] text-gray-500">
          {model === 'signature' ? '区块式页面 Block page' : '版块式页面 Section page'}
        </span>
        <div className="ml-auto flex items-center gap-2">
          {status && <span className="text-xs text-gray-500">{status}</span>}
          {dirty && <span className="rounded bg-amber-50 px-2 py-0.5 text-xs text-amber-700">未保存 Unsaved</span>}
          <a
            href={`/${locale}${pagePath(slug)}?__preview_site=${encodeURIComponent(siteId)}${dirty ? '&__draft=1' : ''}`}
            target="_blank"
            rel="noreferrer"
            className="rounded-md border border-gray-200 px-3 py-1.5 text-xs text-gray-700 hover:bg-gray-50"
          >
            新窗口打开 Open ↗
          </a>
          <button
            type="button"
            disabled={!dirty || busy}
            onClick={discard}
            className="rounded-md border border-gray-200 px-3 py-1.5 text-xs text-gray-700 disabled:opacity-40"
          >
            撤销 Discard
          </button>
          <button
            type="button"
            disabled={!dirty || busy}
            onClick={save}
            className="rounded-md bg-blue-600 px-4 py-1.5 text-xs font-semibold text-white disabled:opacity-40"
          >
            保存 Save
          </button>
        </div>
      </div>

      <div className="grid min-h-0 flex-1 grid-cols-1 xl:grid-cols-[260px_minmax(360px,1fr)_minmax(440px,1.15fr)]">
        {/* sections */}
        <aside className="min-h-0 overflow-y-auto border-r border-gray-200 bg-white p-3">
          <div className="mb-2 flex items-center justify-between">
            <div className="text-xs font-semibold uppercase tracking-wide text-gray-500">版块 Sections</div>
            <button
              type="button"
              onClick={openLibrary}
              className="rounded-md bg-blue-50 px-2 py-1 text-xs font-semibold text-blue-700 hover:bg-blue-100"
            >
              + 添加 Add
            </button>
          </div>
          {!content && <div className="py-6 text-center text-xs text-gray-400">加载中… Loading…</div>}
          <ul className="space-y-1">
            {sections.map((sec) => {
              const def = SECTION_TYPES[sec.type];
              const active = sec.key === selected;
              return (
                <li key={sec.key}>
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => setSelected(sec.key)}
                    onKeyDown={(e) => e.key === 'Enter' && setSelected(sec.key)}
                    className={`group flex items-center gap-2 rounded-lg border px-2 py-1.5 text-sm ${
                      active ? 'border-blue-500 bg-blue-50' : 'border-transparent hover:bg-gray-50'
                    } ${sec.hidden ? 'opacity-50' : ''}`}
                  >
                    <span className="w-4 text-center text-[11px] text-gray-400">{sec.pinned ? '📌' : sec.movable ? '⋮⋮' : ''}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-medium text-gray-800">{def?.label.zh || sec.type}</span>
                      <span className="block truncate text-[11px] text-gray-400">
                        {sec.hidden ? '已隐藏 Hidden' : sec.subtitle || def?.label.en}
                      </span>
                    </span>
                    {sec.movable && (
                      <span className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100">
                        <button type="button" title="上移 Move up" className="rounded px-1 text-gray-500 hover:bg-white" onClick={(e) => { e.stopPropagation(); move(sec, -1); }}>↑</button>
                        <button type="button" title="下移 Move down" className="rounded px-1 text-gray-500 hover:bg-white" onClick={(e) => { e.stopPropagation(); move(sec, 1); }}>↓</button>
                      </span>
                    )}
                    {sec.hideable && (
                      <button
                        type="button"
                        title={sec.hidden ? '显示 Show' : '隐藏 Hide'}
                        className="rounded px-1 text-xs text-gray-500 hover:bg-white"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleHidden(sec);
                        }}
                      >
                        {sec.hidden ? '🙈' : '👁'}
                      </button>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
          {model === 'classic' && !servicePage && sections.some((s) => s.movable) && !layout && (
            <p className="mt-3 text-[11px] leading-relaxed text-gray-400">
              调整顺序或隐藏版块后保存，会为此页面创建版块布局文件。Reordering or hiding creates this page&apos;s layout file on save.
            </p>
          )}
          {model === 'classic' && !servicePage && !sections.some((s) => s.movable) && content && (
            <p className="mt-3 text-[11px] leading-relaxed text-gray-400">此页面版块顺序由模板固定。This page&apos;s section order is fixed by its template.</p>
          )}
        </aside>

        {/* editor */}
        <section className="min-h-0 overflow-y-auto p-4">
          {current && typeDef !== undefined ? (
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-lg font-semibold text-gray-900">
                    {typeDef.label.zh} <span className="text-sm font-normal text-gray-400">{typeDef.label.en}</span>
                  </h2>
                  {typeDef.desc && <p className="text-xs text-gray-500">{typeDef.desc.zh} · {typeDef.desc.en}</p>}
                  {current.hidden && (
                    <p className="mt-1 text-xs text-amber-700">此版块已隐藏，网站上不显示。This section is hidden on the site.</p>
                  )}
                </div>
                {current.removable && (
                  confirmRemove === current.key ? (
                    <span className="flex shrink-0 items-center gap-1">
                      <button type="button" onClick={() => remove(current)} className="rounded-md bg-red-600 px-2 py-1 text-xs text-white">确认删除 Delete</button>
                      <button type="button" onClick={() => setConfirmRemove('')} className="rounded-md border border-gray-200 px-2 py-1 text-xs">取消</button>
                    </span>
                  ) : (
                    <button type="button" onClick={() => setConfirmRemove(current.key)} className="shrink-0 rounded-md border border-gray-200 px-2 py-1 text-xs text-gray-500 hover:text-red-600">
                      删除版块 Remove
                    </button>
                  )
                )}
              </div>

              {typeDef.variants && current.variantPaths && (
                <div className="rounded-xl border border-gray-200 bg-white p-3">
                  <div className="mb-2 text-xs font-semibold text-gray-600">版式 Layout style</div>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {typeDef.variants
                      .filter((vr) => !vr.legacy || vr.id === (currentVariant || typeDef.defaultVariant))
                      .map((vr) => {
                      const on = (currentVariant || typeDef.defaultVariant) === vr.id;
                      return (
                        <button
                          key={vr.id}
                          type="button"
                          onClick={() => setVariant(current, vr.id)}
                          title={vr.desc ? `${vr.desc.zh} · ${vr.desc.en}` : undefined}
                          className={`rounded-lg border p-1.5 text-left transition ${
                            on ? 'border-blue-500 ring-2 ring-blue-200' : 'border-gray-200 hover:border-gray-300'
                          }`}
                        >
                          <VariantThumb type={current.type} variant={vr.id} className="w-full rounded" />
                          <span className="mt-1 block text-[11px] font-medium text-gray-800">{vr.label.zh}</span>
                          <span className="block text-[10px] text-gray-400">
                            {vr.label.en}
                            {!currentVariant && vr.id === typeDef.defaultVariant ? ' · 默认' : ''}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {rotationPath && (
                <div className="rounded-xl border border-gray-200 bg-white p-3">
                  <RotationSecondsField ms={getAt(content, rotationPath)} onChange={(ms) => updateField([], rotationPath, ms)} />
                </div>
              )}

              <div className="rounded-xl border border-gray-200 bg-white p-3">
                {current.paths.map((p) => {
                  const parent = p.slice(0, -1);
                  const last = p[p.length - 1];
                  const value = getAt(content, p);
                  if (value === undefined) return null;
                  const data = Array.isArray(value) || typeof value !== 'object' ? { [last]: value } : value;
                  const base = Array.isArray(value) || typeof value !== 'object' ? parent : p;
                  return (
                    <div key={p.join('.')} className="mb-3 last:mb-0">
                      {current.paths.length > 1 && <div className="mb-1 text-xs font-semibold text-gray-500">{p.map(labelFor).join(' › ')}</div>}
                      <SignatureFieldsForm
                        compact
                        omitKeys={current.type === 'hero' ? ['interval'] : undefined}
                        data={data}
                        onChange={(path, val) => updateField(base, path, val)}
                        openImagePicker={(path) => setImagePath([...base, ...path])}
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="py-16 text-center text-sm text-gray-400">选择左侧版块开始编辑 Pick a section to edit</div>
          )}
        </section>

        {/* preview */}
        <section className="flex min-h-[480px] flex-col border-l border-gray-200 bg-gray-100">
          <div className="flex items-center gap-1 border-b border-gray-200 bg-white px-3 py-2">
            <span className="mr-auto text-xs font-semibold text-gray-500">预览 Preview</span>
            {(Object.keys(DEVICE_WIDTH) as Device[]).map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setDevice(d)}
                className={`rounded px-2 py-1 text-[11px] ${d === device ? 'bg-gray-900 text-white' : 'text-gray-600 hover:bg-gray-100'}`}
              >
                {DEVICE_LABEL[d]}
              </button>
            ))}
            <button type="button" onClick={() => requestPreview(dirty && previewMode === 'draft')} title="刷新 Reload" className="rounded px-2 py-1 text-[11px] text-gray-600 hover:bg-gray-100">
              ↻
            </button>
          </div>
          {dirty && (
            <div
              className={`px-3 py-1.5 text-[11px] ${
                previewMode === 'error' ? 'bg-red-50 text-red-700' : 'bg-amber-50 text-amber-800'
              }`}
            >
              {previewMode === 'syncing' && '预览更新中… Updating preview…'}
              {previewMode === 'draft' && '预览显示未保存的修改 — 点击保存才会上线。Preview shows unsaved changes — Save to publish.'}
              {previewMode === 'error' && '预览更新失败，可点 ↻ 重试。Preview update failed — press ↻ to retry.'}
            </div>
          )}
          <div ref={boxRef} className="relative min-h-0 flex-1 overflow-hidden">
            <div
              style={{
                width: frameWidth,
                height: `${100 / scale}%`,
                transform: `scale(${scale})`,
                transformOrigin: 'top left',
                marginLeft: Math.max(0, (boxWidth - frameWidth * scale) / 2),
                position: 'relative',
              }}
            >
              {[0, 1].map((slot) =>
                slots[slot] ? (
                  <iframe
                    key={`slot-${slot}-${slots[slot]}`}
                    ref={frameRefs[slot]}
                    src={slots[slot]}
                    title={slot === active ? '预览 Preview' : ''}
                    aria-hidden={slot !== active}
                    tabIndex={slot === active ? 0 : -1}
                    onLoad={() => onFrameLoad(slot)}
                    className="absolute inset-0 h-full w-full border-0 bg-white"
                    style={{ visibility: slot === active ? 'visible' : 'hidden', zIndex: slot === active ? 1 : 0 }}
                  />
                ) : null
              )}
            </div>
          </div>
        </section>
      </div>

      {showLibrary && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4" onClick={() => setShowLibrary(false)}>
          <div className="max-h-[80vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white p-5 shadow-xl" onClick={(e) => e.stopPropagation()}>
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-base font-semibold">添加版块 Add a section</h3>
              <button type="button" onClick={() => setShowLibrary(false)} className="text-gray-400 hover:text-gray-700">✕</button>
            </div>
            {libraryItems === null ? (
              <p className="text-sm text-gray-400">加载中… Loading…</p>
            ) : (
              <div className="space-y-5">
                <p className="text-xs text-gray-500">
                  新版块插入到当前选中版块之后，可在右侧预览中修改后再保存。New sections go after the selected section; edit them in the preview before saving.
                </p>
                {(hiddenClassic.length > 0 || ctaOff) && (
                  <div>
                    <h4 className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-400">重新显示 Show again</h4>
                    <div className="grid gap-2 sm:grid-cols-2">
                      {[...(ctaOff ? [ctaOff] : []), ...hiddenClassic].map((sec) => (
                        <button
                          key={sec.key}
                          type="button"
                          onClick={() => {
                            toggleHidden(sec);
                            setSelected(sec.key);
                            setShowLibrary(false);
                          }}
                          className="flex items-center gap-3 rounded-lg border border-gray-200 p-2 text-left hover:border-blue-400"
                        >
                          <VariantThumb type={sec.type} variant={(sec.variantPaths && (getAt(content, sec.variantPaths[0]) as string)) || SECTION_TYPES[sec.type]?.defaultVariant} className="w-24 shrink-0 rounded" />
                          <span>
                            <span className="block text-sm font-medium">{SECTION_TYPES[sec.type]?.label.zh || sec.type}</span>
                            <span className="block text-xs text-gray-400">{SECTION_TYPES[sec.type]?.label.en} · 已有内容 Has content</span>
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                {libraryItems.length > 0 && (
                  <div>
                    <h4 className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-400">复制本站版块 Copy from this site</h4>
                    <div className="grid gap-2 sm:grid-cols-2">
                      {libraryItems.map(({ from, block }) => (
                        <button
                          key={block.type}
                          type="button"
                          onClick={() => addBlock(block)}
                          className="flex items-center gap-3 rounded-lg border border-gray-200 p-2 text-left hover:border-blue-400"
                        >
                          <VariantThumb type={block.type} variant={block.variant || SECTION_TYPES[block.type]?.defaultVariant} className="w-24 shrink-0 rounded" />
                          <span>
                            <span className="block text-sm font-medium">{SECTION_TYPES[block.type]?.label.zh || block.type}</span>
                            <span className="block text-xs text-gray-400">
                              {SECTION_TYPES[block.type]?.label.en || ''} · 来自 {pageLabel(from)}
                            </span>
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                {starters.length > 0 && (
                  <div>
                    <h4 className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-400">新版块 New section</h4>
                    <div className="grid gap-2 sm:grid-cols-2">
                      {starters.map((block) => (
                        <button
                          key={String(block.type)}
                          type="button"
                          onClick={() => addBlock(block)}
                          className="flex items-center gap-3 rounded-lg border border-gray-200 p-2 text-left hover:border-blue-400"
                        >
                          <VariantThumb type={String(block.type)} variant={(block.variant as string) || SECTION_TYPES[String(block.type)]?.defaultVariant} className="w-24 shrink-0 rounded" />
                          <span>
                            <span className="block text-sm font-medium">{SECTION_TYPES[String(block.type)]?.label.zh || String(block.type)}</span>
                            <span className="block text-xs text-gray-400">{SECTION_TYPES[String(block.type)]?.label.en || ''} · 空白模板 Starter</span>
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      <ImagePickerModal
        open={imagePath !== null}
        siteId={siteId}
        onClose={() => setImagePath(null)}
        onSelect={(url) => {
          if (imagePath) setContent((prev: any) => setAt(prev, imagePath, url));
          setImagePath(null);
        }}
      />
    </div>
  );
}
