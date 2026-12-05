import { ImageResponse } from 'next/og';
import { getRequestSiteId, loadTheme } from '@/lib/content';

export const size = {
  width: 32,
  height: 32,
};

export const contentType = 'image/png';

const PRIMARY_COLOR = '#8b1d1d';

// Same tooth mark as the signature-skin header logo (components/signature/NavBar.tsx).
const TOOTH_PATH =
  'M13 9.5c-3 0-4.6 2.3-4.6 5.2 0 2.8 1.1 4.6 1.8 7.3.6 2.5 1 8.5 3 8.5 1.9 0 1.9-5.8 6.8-5.8s4.9 5.8 6.8 5.8c2 0 2.4-6 3-8.5.7-2.7 1.8-4.5 1.8-7.3 0-2.9-1.6-5.2-4.6-5.2-2.3 0-3.5 1.4-7 1.4s-4.7-1.4-7-1.4z';

type IconTheme = { skin?: string; colors?: { primary?: { DEFAULT?: string } } } | null;

export default async function Icon() {
  let theme: IconTheme = null;
  try {
    theme = (await loadTheme(await getRequestSiteId())) as IconTheme;
  } catch {
    theme = null;
  }

  // Signature-skin sites: tooth logo on a rounded square in the site's primary colour.
  if (theme?.skin === 'signature') {
    const color = theme.colors?.primary?.DEFAULT || PRIMARY_COLOR;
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
            border: `2px solid ${PRIMARY_COLOR}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: PRIMARY_COLOR,
            fontSize: 18,
            fontWeight: 800,
            lineHeight: 1,
            fontFamily: 'Georgia, serif',
          }}
        >
          H
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
