import { ImageResponse } from 'next/og';
import { getRequestSiteId, loadTheme } from '@/lib/content';
import { getSiteById } from '@/lib/sites';

export const size = {
  width: 32,
  height: 32,
};

export const contentType = 'image/png';

// Same tooth mark as the signature-skin header logo (components/signature/NavBar.tsx).
const TOOTH_PATH =
  'M13 9.5c-3 0-4.6 2.3-4.6 5.2 0 2.8 1.1 4.6 1.8 7.3.6 2.5 1 8.5 3 8.5 1.9 0 1.9-5.8 6.8-5.8s4.9 5.8 6.8 5.8c2 0 2.4-6 3-8.5.7-2.7 1.8-4.5 1.8-7.3 0-2.9-1.6-5.2-4.6-5.2-2.3 0-3.5 1.4-7 1.4s-4.7-1.4-7-1.4z';

/**
 * Browser icon, driven entirely by the site's theme.json:
 *   "favicon": { "style": "tooth" | "letter", "letter": "A", "color": "#0D6E6E" }
 * Defaults: signature-skin sites get the tooth mark, classic sites a letter
 * badge (first Latin letter of the site name); colour = theme primary.
 */
type IconTheme = {
  skin?: string;
  colors?: { primary?: { DEFAULT?: string } };
  favicon?: { style?: 'tooth' | 'letter'; letter?: string; color?: string };
} | null;

const NEUTRAL = '#334155';

export default async function Icon() {
  let theme: IconTheme = null;
  let siteName = '';
  try {
    const siteId = await getRequestSiteId();
    const [t, site] = await Promise.all([loadTheme(siteId), getSiteById(siteId)]);
    theme = t as IconTheme;
    siteName = site?.name || siteId;
  } catch {
    theme = null;
  }

  const fav = theme?.favicon || {};
  const color = fav.color || theme?.colors?.primary?.DEFAULT || NEUTRAL;
  const style = fav.style || (theme?.skin === 'signature' ? 'tooth' : 'letter');

  if (style === 'tooth') {
    return new ImageResponse(
      (
        <div style={{ width: '100%', height: '100%', display: 'flex' }}>
          <svg width="32" height="32" viewBox="0 0 40 40">
            <rect width="40" height="40" rx="11" fill={color} />
            <path d={TOOTH_PATH} fill="none" stroke="#ffffff" strokeWidth="2.6" />
          </svg>
        </div>
      ),
      { ...size }
    );
  }

  const letter = (fav.letter || siteName.match(/[A-Za-z]/)?.[0] || '•').slice(0, 1).toUpperCase();

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#ffffff',
        }}
      >
        <div
          style={{
            width: 26,
            height: 26,
            borderRadius: 999,
            border: `2px solid ${color}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color,
            fontSize: 18,
            fontWeight: 800,
            lineHeight: 1,
            fontFamily: 'Georgia, serif',
          }}
        >
          {letter}
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
