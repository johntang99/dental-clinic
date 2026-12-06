/**
 * Page-builder drafts: unsaved edits that the admin preview renders before
 * the editor clicks Save. Server-only.
 *
 * Stored in content_entries under a reserved site id that no real site uses
 * (every site query filters by its own site_id, so drafts never reach a live
 * page). Row: locale = page locale, path = "<userId>/<siteId>/<content path>",
 * data = { savedAt, data }. Drafts older than DRAFT_TTL_MS are ignored.
 * Without a content database (local file mode) drafts live in memory.
 */
import {
  canUseContentDb,
  deleteContentEntry,
  listContentEntriesByPrefix,
  upsertContentEntry,
} from '@/lib/contentDb';

export const DRAFT_SITE_ID = '__page_builder_drafts__';
const DRAFT_TTL_MS = 24 * 60 * 60 * 1000;

/** Only page files and their layout files can be drafted. */
export const DRAFTABLE_PATH = /^(pages\/[a-z0-9-]+(\.layout)?|services\/[a-z0-9-]+)\.json$/;

type Stored = { savedAt: number; data: unknown };

const memory: Map<string, Stored> =
  ((globalThis as any).__pbDrafts ||= new Map<string, Stored>());

const keyPrefix = (userId: string, siteId: string) => `${userId}/${siteId}/`;
const safeId = (v: string) => /^[A-Za-z0-9_.@-]{1,128}$/.test(v);

/** files: path -> data; data === null removes that draft (preview uses the saved file). */
export async function writeDrafts(
  userId: string,
  siteId: string,
  locale: string,
  files: Record<string, unknown>
): Promise<void> {
  if (!safeId(userId) || !safeId(siteId)) throw new Error('invalid id');
  for (const [path, data] of Object.entries(files)) {
    if (!DRAFTABLE_PATH.test(path)) throw new Error(`not draftable: ${path}`);
    const full = keyPrefix(userId, siteId) + path;
    if (data === null) {
      if (canUseContentDb()) await deleteContentEntry({ siteId: DRAFT_SITE_ID, locale, path: full });
      else memory.delete(`${locale}|${full}`);
      continue;
    }
    const stored: Stored = { savedAt: Date.now(), data };
    if (canUseContentDb()) {
      await upsertContentEntry({ siteId: DRAFT_SITE_ID, locale, path: full, data: stored, updatedBy: 'page-builder-draft' });
    } else {
      memory.set(`${locale}|${full}`, stored);
    }
  }
}

export async function clearDrafts(userId: string, siteId: string, locale: string): Promise<void> {
  if (!safeId(userId) || !safeId(siteId)) return;
  const prefix = keyPrefix(userId, siteId);
  if (canUseContentDb()) {
    const rows = await listContentEntriesByPrefix(DRAFT_SITE_ID, locale, prefix);
    await Promise.all(
      rows
        .filter((r) => r.path.startsWith(prefix))
        .map((r) => deleteContentEntry({ siteId: DRAFT_SITE_ID, locale, path: r.path }))
    );
  } else {
    for (const k of Array.from(memory.keys())) if (k.startsWith(`${locale}|${prefix}`)) memory.delete(k);
  }
}

/** content path -> draft data, for one user / site / locale (fresh drafts only). */
export async function readDrafts(userId: string, siteId: string, locale: string): Promise<Map<string, unknown>> {
  const out = new Map<string, unknown>();
  if (!safeId(userId) || !safeId(siteId)) return out;
  const prefix = keyPrefix(userId, siteId);
  const now = Date.now();
  const add = (path: string, stored: Stored | undefined) => {
    if (!stored || typeof stored.savedAt !== 'number' || now - stored.savedAt > DRAFT_TTL_MS) return;
    out.set(path.slice(prefix.length), stored.data);
  };
  if (canUseContentDb()) {
    const rows = await listContentEntriesByPrefix(DRAFT_SITE_ID, locale, prefix);
    for (const r of rows) if (r.path.startsWith(prefix)) add(r.path, r.data as Stored);
  } else {
    memory.forEach((stored, k) => {
      const [loc, path] = [k.slice(0, k.indexOf('|')), k.slice(k.indexOf('|') + 1)];
      if (loc === locale && path.startsWith(prefix)) add(path, stored);
    });
  }
  return out;
}
