'use client';

import { useEffect, useState } from 'react';
import { ROTATION_DEFAULT_MS, ROTATION_MAX_S, ROTATION_MIN_S } from '@/lib/hero-rotation';

/**
 * Rotation speed input in seconds. The content keeps milliseconds
 * (`interval`), so 4.5 s is stored as 4500. Empty = the 3 s default.
 */
export function RotationSecondsField({
  ms,
  onChange,
  defaultMs = ROTATION_DEFAULT_MS,
}: {
  ms: unknown;
  onChange: (ms: number | undefined) => void;
  defaultMs?: number;
}) {
  const fromMs = (v: unknown) => (typeof v === 'number' && v > 0 ? String(Math.round(v / 100) / 10) : '');
  const [text, setText] = useState(fromMs(ms));
  useEffect(() => setText(fromMs(ms)), [ms]);

  const commit = (raw: string) => {
    const s = raw.trim();
    if (!s) return onChange(undefined);
    const n = Number(s);
    if (!Number.isFinite(n)) return setText(fromMs(ms));
    const clamped = Math.min(ROTATION_MAX_S, Math.max(ROTATION_MIN_S, n));
    setText(String(clamped));
    onChange(Math.round(clamped * 1000));
  };

  return (
    <label className="block">
      <span className="mb-1 block text-xs font-medium text-gray-700">轮播速度 Rotation speed</span>
      <span className="flex items-center gap-2">
        <input
          type="number"
          inputMode="decimal"
          min={ROTATION_MIN_S}
          max={ROTATION_MAX_S}
          step={0.5}
          value={text}
          placeholder={String(defaultMs / 1000)}
          onChange={(e) => {
            setText(e.target.value);
            const n = Number(e.target.value);
            if (e.target.value.trim() && Number.isFinite(n) && n >= ROTATION_MIN_S && n <= ROTATION_MAX_S) onChange(Math.round(n * 1000));
          }}
          onBlur={(e) => commit(e.target.value)}
          className="w-24 rounded-md border border-gray-300 px-2 py-1.5 text-sm"
        />
        <span className="text-xs text-gray-500">
          秒/张 seconds per slide · 默认 {defaultMs / 1000} 秒 default · {ROTATION_MIN_S}–{ROTATION_MAX_S}
        </span>
      </span>
    </label>
  );
}
