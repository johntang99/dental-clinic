// Skin selection. A site opts into the "signature" design by setting
// `"skin": "signature"` in its theme.json. Every other site keeps the classic
// section components, so this module is the single switch between the two.
import { cache } from 'react';
import { loadTheme } from '@/lib/content';

export type Skin = 'classic' | 'signature';

export const getSkin = cache(async (siteId: string): Promise<Skin> => {
  const theme = (await loadTheme(siteId)) as { skin?: string } | null;
  return theme?.skin === 'signature' ? 'signature' : 'classic';
});

export async function isSignature(siteId: string): Promise<boolean> {
  return (await getSkin(siteId)) === 'signature';
}
