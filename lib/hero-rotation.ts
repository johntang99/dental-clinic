/** Hero rotation speed. Content stores `hero.interval` in milliseconds; editors set seconds. */
export const ROTATION_DEFAULT_MS = 3000;
export const ROTATION_MIN_S = 1;
export const ROTATION_MAX_S = 60;

/** Rotation delay in ms: the content value when within 1–60 s, else the 3 s default. */
export const rotationMs = (ms?: unknown) =>
  typeof ms === 'number' && ms >= ROTATION_MIN_S * 1000 && ms <= ROTATION_MAX_S * 1000 ? ms : ROTATION_DEFAULT_MS;

/** Hero layouts that rotate photos/slides. */
export const ROTATING_HERO_VARIANTS = new Set(['photo-rotate', 'gallery-background', 'gallery-screenwide-top']);
