import { NextRequest, NextResponse } from 'next/server';
import { getSessionFromRequest } from '@/lib/admin/auth';
import { canWriteContent, requireSiteAccess } from '@/lib/admin/permissions';
import { DRAFTABLE_PATH, clearDrafts, writeDrafts } from '@/lib/page-builder/drafts';

export const dynamic = 'force-dynamic';

const MAX_BYTES = 1_000_000;

async function authorize(request: NextRequest, siteId: unknown) {
  const session = await getSessionFromRequest(request);
  if (!session) return { error: NextResponse.json({ message: 'Not authenticated' }, { status: 401 }) };
  if (typeof siteId !== 'string' || !siteId) {
    return { error: NextResponse.json({ message: 'siteId is required' }, { status: 400 }) };
  }
  try {
    requireSiteAccess(session.user, siteId);
  } catch {
    return { error: NextResponse.json({ message: 'Forbidden' }, { status: 403 }) };
  }
  if (!canWriteContent(session.user)) {
    return { error: NextResponse.json({ message: 'Forbidden' }, { status: 403 }) };
  }
  return { session };
}

/** PUT { siteId, locale, files: { "pages/home.json": {...}, "pages/home.layout.json": null } } */
export async function PUT(request: NextRequest) {
  const raw = await request.text();
  if (raw.length > MAX_BYTES) return NextResponse.json({ message: 'Draft too large' }, { status: 413 });
  let payload: any;
  try {
    payload = JSON.parse(raw);
  } catch {
    return NextResponse.json({ message: 'Invalid JSON' }, { status: 400 });
  }
  const auth = await authorize(request, payload?.siteId);
  if ('error' in auth) return auth.error;
  const locale = typeof payload.locale === 'string' ? payload.locale : '';
  const files = payload.files && typeof payload.files === 'object' ? payload.files : null;
  if (!/^[a-z]{2}$/.test(locale) || !files) {
    return NextResponse.json({ message: 'locale and files are required' }, { status: 400 });
  }
  if (!Object.keys(files).every((p) => DRAFTABLE_PATH.test(p))) {
    return NextResponse.json({ message: 'Only page files can be drafted' }, { status: 400 });
  }
  try {
    await writeDrafts(auth.session.user.id, payload.siteId, locale, files);
  } catch (e: any) {
    return NextResponse.json({ message: e?.message || 'Draft failed' }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}

/** DELETE ?siteId=&locale= — drop this user's drafts for the site/locale */
export async function DELETE(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const siteId = searchParams.get('siteId');
  const locale = searchParams.get('locale') || '';
  const auth = await authorize(request, siteId);
  if ('error' in auth) return auth.error;
  if (!/^[a-z]{2}$/.test(locale)) return NextResponse.json({ message: 'locale is required' }, { status: 400 });
  await clearDrafts(auth.session.user.id, siteId as string, locale);
  return NextResponse.json({ ok: true });
}
