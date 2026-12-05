'use client';

import { useEffect, useRef, useState } from 'react';

export interface ReviewItem {
  name: string;
  text: string;
  rating?: number;
  service?: string;
  clinic?: string;
  date?: string;
}

/**
 * Review cards that slide forward one card at a time and loop. Shows 3 cards
 * on desktop, 2 on tablet, 1 on phones (see .rev-track in signature.css).
 * The first cards are cloned at the end so the loop has no visible jump.
 */
export default function ReviewsCarousel({
  items,
  interval = 4000,
  label,
}: {
  items: ReviewItem[];
  interval?: number;
  label?: string;
}) {
  const [index, setIndex] = useState(0);
  const [animate, setAnimate] = useState(true);
  const [paused, setPaused] = useState(false);
  const reduced = useRef(false);
  const clones = Math.min(3, items.length);
  const track = [...items, ...items.slice(0, clones)];

  useEffect(() => {
    reduced.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }, []);

  useEffect(() => {
    if (paused || reduced.current || items.length <= 1) return;
    const t = window.setTimeout(() => {
      setAnimate(true);
      setIndex((i) => i + 1);
    }, interval);
    return () => window.clearTimeout(t);
  }, [index, paused, interval, items.length]);

  // After sliding onto the clones, jump back to the real first card unseen.
  useEffect(() => {
    if (index < items.length) return;
    const t = window.setTimeout(() => {
      setAnimate(false);
      setIndex(0);
    }, 650);
    return () => window.clearTimeout(t);
  }, [index, items.length]);

  if (!items.length) return null;

  return (
    <div
      className="rev-viewport"
      aria-label={label}
      role="region"
      onFocus={(e) => {
        if ((e.target as HTMLElement).matches?.(':focus-visible')) setPaused(true);
      }}
      onBlur={() => setPaused(false)}
    >
      <div
        className="rev-track"
        style={{
          ['--i' as string]: index,
          transition: animate ? undefined : 'none',
        }}
      >
        {track.map((r, i) => (
          <figure key={i} className="rev-card" aria-hidden={i >= items.length || undefined}>
            <span className="stars" aria-label={`${r.rating ?? 5}/5`}>
              {'★'.repeat(Math.max(1, Math.min(5, r.rating ?? 5)))}
            </span>
            <blockquote>{r.text}</blockquote>
            <figcaption>
              <b>{r.name}</b>
              {r.service && <span> · {r.service}</span>}
              {(r.clinic || r.date) && (
                <small>{[r.clinic, r.date].filter(Boolean).join(' · ')}</small>
              )}
            </figcaption>
          </figure>
        ))}
      </div>
      <div className="rev-dots" aria-hidden="true">
        {items.map((_, i) => (
          <span key={i} className={i === index % items.length ? 'on' : undefined} />
        ))}
      </div>
    </div>
  );
}
