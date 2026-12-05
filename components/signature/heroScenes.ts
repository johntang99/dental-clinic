// Illustrated hero backgrounds from the confirmed prototype. A slide uses one
// by setting `"scene": "implant-cross-section"` instead of `"image"`.

export interface ImplantLabels {
  crown?: [string, string];
  abutment?: [string, string];
  implant?: [string, string];
  gum?: string;
  bone?: [string, string];
}

const esc = (s = '') => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Implant seated in bone, drawn inside a measuring "lens" (prototype hero C). */
export function implantCrossSection(labels: ImplantLabels = {}): string {
  const CX = 1215, CY = 450, R = 305, sc = R / 288;
  let ticks = '';
  for (let a = 0; a < 360; a += 6) {
    const r1 = R + 14, r2 = R + (a % 30 ? 22 : 32), t = (a * Math.PI) / 180;
    ticks += `<path d="M${(CX + r1 * Math.cos(t)).toFixed(1)} ${(CY + r1 * Math.sin(t)).toFixed(1)}L${(CX + r2 * Math.cos(t)).toFixed(1)} ${(CY + r2 * Math.sin(t)).toFixed(1)}" stroke="#ffffff${a % 30 ? '26' : '55'}" stroke-width="1.4"/>`;
  }
  let dots = '';
  for (let x = 20; x < 1600; x += 40) for (let y = 20; y < 900; y += 40) dots += `<circle cx="${x}" cy="${y}" r="1.1"/>`;
  const thr = Array.from({ length: 9 }, (_, i) => {
    const y = 268 + i * 26, w = 34 - i * 2.1;
    return `<path d="M${-w} ${y} L${w} ${y - 7} L${w - 2} ${y + 9} L${-w + 2} ${y + 16}Z" fill="url(#hs-ti)" stroke="#5d7478" stroke-width=".8"/>`;
  }).join('');
  const lab = (x1: number, y1: number, x2: number, y2: number, pair?: [string, string]) => {
    if (!pair) return '';
    const right = x2 > x1, tx = x2 + (right ? 6 : -6), anchor = right ? 'start' : 'end';
    return `<path d="M${x1} ${y1}H${x2}" stroke="#C9A227" stroke-width=".9"/><circle cx="${x1}" cy="${y1}" r="3" fill="#C9A227"/><text x="${tx}" y="${y2}" text-anchor="${anchor}">${esc(pair[0])}</text><text x="${tx}" y="${y2 + 16}" text-anchor="${anchor}" font-size="12.5" fill="#c9b8b3">${esc(pair[1])}</text>`;
  };
  const gum = labels.gum
    ? `<path d="M-150 214L-190 186H-205" stroke="#C9A227" stroke-width=".9" fill="none"/><circle cx="-150" cy="214" r="3" fill="#C9A227"/><text x="-205" y="168" text-anchor="middle">${esc(labels.gum)}</text>`
    : '';
  return `<defs><linearGradient id="hs-bone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d8c6a8"/><stop offset="1" stop-color="#a78e6c"/></linearGradient>
<linearGradient id="hs-ti" x1="0" x2="1"><stop offset="0" stop-color="#9fb4b8"/><stop offset=".45" stop-color="#f2f8f9"/><stop offset="1" stop-color="#7d9599"/></linearGradient>
<linearGradient id="hs-enamel" x1="0" x2="1"><stop offset="0" stop-color="#e3ebe5"/><stop offset=".5" stop-color="#ffffff"/><stop offset="1" stop-color="#cdd8d2"/></linearGradient>
<radialGradient id="hs-glow"><stop offset="0" stop-color="#A51C30" stop-opacity=".55"/><stop offset="1" stop-color="#A51C30" stop-opacity="0"/></radialGradient>
<radialGradient id="hs-sky" cx=".5" cy=".2" r=".8"><stop offset="0" stop-color="#3a2226"/><stop offset="1" stop-color="#241517"/></radialGradient>
<pattern id="hs-trab" width="18" height="18" patternUnits="userSpaceOnUse"><circle cx="4" cy="5" r="2" fill="#ffffff12"/><circle cx="13" cy="12" r="2.8" fill="#ffffff0d"/></pattern>
<clipPath id="hs-lens"><circle cx="0" cy="292" r="288"/></clipPath></defs>
<rect width="1600" height="900" fill="#24181a"/><g fill="#ffffff10">${dots}</g>
<circle cx="${CX}" cy="${CY}" r="${R * 1.6}" fill="url(#hs-glow)"/>
${ticks}<circle cx="${CX}" cy="${CY}" r="${R + 8}" fill="none" stroke="#C9A227" stroke-width="1.2" opacity=".8"/>
<g transform="translate(${CX} ${CY - 292 * sc}) scale(${sc})"><g clip-path="url(#hs-lens)">
<rect x="-300" y="0" width="600" height="600" fill="url(#hs-sky)"/>
<path d="M-300 270 C-150 240 -60 236 0 236 C60 236 150 240 300 270 V620 H-300Z" fill="url(#hs-bone)"/><path d="M-300 270 C-150 240 -60 236 0 236 C60 236 150 240 300 270 V620 H-300Z" fill="url(#hs-trab)"/>
<path d="M-300 225 C-160 196 -70 188 -26 196 C-10 200 -6 212 0 212 C6 212 10 200 26 196 C70 188 160 196 300 225 V270 C150 240 60 236 0 236 C-60 236 -150 240 -300 270Z" fill="#d98c8c"/>
<path d="M-300 225 C-160 196 -70 188 -26 196 C-10 200 -6 212 0 212 C6 212 10 200 26 196 C70 188 160 196 300 225" fill="none" stroke="#f0b1ab" stroke-width="2"/>
<path d="M-70 108 C-74 70 -50 52 -26 58 C-12 62 -6 66 0 66 C6 66 12 62 26 58 C50 52 74 70 70 108 C68 150 52 196 40 226 L-40 226 C-52 196 -68 150 -70 108Z" fill="url(#hs-enamel)"/>
<path d="M-48 80 C-40 70 -30 68 -22 72" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none" opacity=".9"/>
<path d="M-22 226 L22 226 L18 262 L-18 262Z" fill="url(#hs-ti)"/>${thr}
<path d="M-30 262 L30 262 L16 512 L0 530 L-16 512Z" fill="url(#hs-ti)" opacity=".5"/>
<g font-family="var(--font-body-sg),sans-serif" font-size="16" fill="#fff" style="paint-order:stroke;stroke:#2a1418;stroke-width:5px;stroke-linejoin:round">
${lab(62, 120, 140, 116, labels.crown)}${lab(22, 250, 140, 262, labels.abutment)}${lab(34, 380, 140, 380, labels.implant)}${gum}${lab(-60, 440, -120, 436, labels.bone)}
</g></g></g>`;
}

/**
 * The illustration is drawn with the prototype's crimson/gold; swap those for
 * the site's theme colours (--pine = primary, --gold = secondary, set by
 * Shell from theme.json) so any client gets the scene in its own palette.
 * SVG presentation attributes can't take var(), so they become style props.
 */
const THEMED: Record<string, string> = { '#A51C30': '--pine', '#C9A227': '--gold' };
function themeColours(svg: string): string {
  return svg.replace(
    /(stop-color|stroke|fill)="(#A51C30|#C9A227)"/g,
    (_m, prop: string, hex: string) => `style="${prop}:var(${THEMED[hex]},${hex})"`
  );
}

export function renderScene(scene: string | undefined, labels?: ImplantLabels): string | null {
  if (scene === 'implant-cross-section') return themeColours(implantCrossSection(labels));
  return null;
}
