'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Ic } from './Icons';
import { renderScene, type ImplantLabels } from './heroScenes';

export interface HeroSlide {
  id: string;
  tab: string;
  tone?: 'light' | 'dark';
  image?: string;
  /** illustrated background instead of a photo, e.g. "implant-cross-section" */
  scene?: string;
  sceneLabels?: ImplantLabels;
  imageAlt?: string;
  imagePosition?: string;
  caption?: { title?: string; text?: string };
  kicker?: string;
  title: string;
  titleAccent?: string;
  titleTail?: string;
  lead?: string;
  primary?: { text: string; href: string; icon?: string; track?: string };
  secondary?: { text: string; href: string; icon?: string; track?: string };
  creds?: Array<{ value: string; label: string }>;
}

/**
 * Hero variant "photo-rotate": full-bleed photos that cross-fade, each with
 * its own headline, lead, buttons and credential row. Auto-advances on a fixed
 * interval, pauses only while keyboard focus is inside, and stops for
 * prefers-reduced-motion.
 */
export default function HeroRotate({
  slides,
  interval = 3000,
  label,
  switcherLabel,
}: {
  slides: HeroSlide[];
  interval?: number;
  label?: string;
  switcherLabel: string;
}) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [cycle, setCycle] = useState(0);
  const reduced = useRef(false);

  useEffect(() => {
    reduced.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }, []);

  useEffect(() => {
    if (paused || reduced.current || slides.length < 2) return;
    const t = window.setTimeout(() => setIndex((i) => (i + 1) % slides.length), interval);
    return () => window.clearTimeout(t);
  }, [index, paused, interval, slides.length, cycle]);

  const go = useCallback((i: number) => {
    setIndex(i);
    setCycle((c) => c + 1);
  }, []);

  if (!slides.length) return null;
  const active = slides[index];

  return (
    <div
      className={`fh${paused ? ' paused' : ''}`}
      data-tone={active.tone || 'dark'}
      style={{ ['--dur' as string]: `${interval}ms` }}
      onFocus={(e) => {
        // keyboard users only; a mouse click on a tab must not stop the rotation
        if ((e.target as HTMLElement).matches?.(':focus-visible')) setPaused(true);
      }}
      onBlur={() => setPaused(false)}
    >
      {slides.map((s, i) => (
        <div
          key={s.id}
          className={`fh-bg tone-${s.tone || 'dark'}${i === index ? ' on' : ''}`}
          aria-hidden={i !== index}
        >
          {s.scene ? (
            <svg
              viewBox="0 0 1600 900"
              preserveAspectRatio="xMaxYMid slice"
              role="img"
              aria-label={s.imageAlt || ''}
              dangerouslySetInnerHTML={{ __html: renderScene(s.scene, s.sceneLabels) || '' }}
            />
          ) : s.image && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={s.image}
              alt={s.imageAlt || ''}
              style={{ objectPosition: s.imagePosition || '70% 40%' }}
              loading={i === 0 ? 'eager' : 'lazy'}
              fetchPriority={i === 0 ? 'high' : 'low'}
            />
          )}
          {s.caption?.title && (
            <span className="fh-cap">
              <b>{s.caption.title}</b>
              {s.caption.text}
            </span>
          )}
        </div>
      ))}
      <div className="fh-in">
        <div className="fh-slides">
          {slides.map((s, i) => {
            const Heading = i === 0 ? 'h1' : 'h2';
            return (
              <div
                key={s.id}
                className={`fh-txt tone-${s.tone || 'dark'}${i === index ? ' on' : ''}`}
                aria-hidden={i !== index}
              >
                {s.kicker && <div className="kick">{s.kicker}</div>}
                <Heading className="fh-h">
                  {s.title}
                  {s.titleAccent && <span>{s.titleAccent}</span>}
                  {s.titleTail}
                </Heading>
                {s.lead && (
                  <p className="fh-lead">
                    {s.lead.split('\n').map((line, n, arr) => (
                      <span key={n}>
                        {line}
                        {n < arr.length - 1 && <br />}
                      </span>
                    ))}
                  </p>
                )}
                <div className="row">
                  {s.primary && (
                    <a className="btn fh-btn" href={s.primary.href} data-track={s.primary.track} tabIndex={i === index ? 0 : -1}>
                      {s.primary.icon && <Ic name={s.primary.icon} />}
                      <span>{s.primary.text}</span>
                    </a>
                  )}
                  {s.secondary && (
                    <a className="btn ghost fh-ghost" href={s.secondary.href} data-track={s.secondary.track} tabIndex={i === index ? 0 : -1}>
                      {s.secondary.icon && <Ic name={s.secondary.icon} />}
                      {s.secondary.text}
                    </a>
                  )}
                </div>
                {s.creds && s.creds.length > 0 && (
                  <div className="creds fh-creds">
                    {s.creds.map((c) => (
                      <div key={c.value}>
                        <b>{c.value}</b>
                        <span>{c.label}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
      {slides.length > 1 && (
        <div className="fh-sw" role="group" aria-label={switcherLabel}>
          {label && <span>{label}</span>}
          {slides.map((s, i) => (
            <button key={s.id} type="button" aria-pressed={i === index} onClick={() => go(i)}>
              {s.tab}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
