/** Stylised street-grid map from the prototype, seeded per clinic so it is stable. */
export default function MapSvg({ seedKey, label, ariaLabel }: { seedKey: string; label: string; ariaLabel: string }) {
  let s = Array.from(seedKey).reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) % 2147483647, 7) || 7;
  const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const lines: JSX.Element[] = [];
  for (let i = 0; i < 9; i++) {
    const y = 30 + i * 30 + r() * 8;
    lines.push(
      <path key={`h${i}`} d={`M0 ${y.toFixed(1)} L600 ${(y + (r() - 0.5) * 30).toFixed(1)}`} stroke="var(--line)" strokeWidth={i % 3 ? 3 : 7} />
    );
  }
  for (let i = 0; i < 11; i++) {
    const x = 20 + i * 58 + r() * 10;
    lines.push(
      <path key={`v${i}`} d={`M${x.toFixed(1)} 0 L${(x + (r() - 0.5) * 40).toFixed(1)} 300`} stroke="var(--line)" strokeWidth={i % 4 ? 3 : 7} />
    );
  }
  return (
    <svg viewBox="0 0 600 300" style={{ display: 'block', width: '100%', height: 'auto', background: 'var(--field)' }} role="img" aria-label={ariaLabel}>
      {lines}
      <circle cx="300" cy="150" r="46" fill="var(--pine)" opacity=".12" />
      <path d="M300 168s-20-17.5-20-32a20 20 0 0140 0c0 14.5-20 32-20 32z" fill="var(--pine)" />
      <circle cx="300" cy="136" r="7" fill="#fff" />
      <text x="300" y="200" textAnchor="middle" fontSize="16" fontWeight="700" fill="var(--ink)" style={{ paintOrder: 'stroke', stroke: 'var(--field)', strokeWidth: 5 }}>
        {label}
      </text>
    </svg>
  );
}
