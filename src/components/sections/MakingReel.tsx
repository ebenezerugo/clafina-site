'use client';

import { useEffect, useRef, useState } from 'react';
import { ScenePhoto } from '@/components/stories/ScenePhoto';
import './making-reel.css';

export interface ReelScene { id: string; title: string; body: string }

/** How long one scene holds the stage: two beats of its three frames, then the next trade. */
const HOLD_MS = 9000;

/**
 * A short film of things being made: one stage, a scene for each trade, and the trades listed beside it. The scenes
 * take the stage in turn, and each trade's name is a button that brings its scene up. It holds still while the pointer
 * or the keyboard is on it, while it is off screen, when the visitor pauses it, and for a visitor who has asked for
 * less motion, who gets the first scene and chooses the rest.
 */
export function MakingReel({ scenes, set, pause, play }: { scenes: ReelScene[]; set: string; pause: string; play: string }) {
  const [at, setAt] = useState(0);
  const [stopped, setStopped] = useState(false);
  const [held, setHeld] = useState(false);
  const [seen, setSeen] = useState(false);
  const [still, setStill] = useState(true);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const less = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setStill(less.matches);
    sync();
    less.addEventListener('change', sync);
    return () => less.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const watch = new IntersectionObserver(([e]) => setSeen(!!e?.isIntersecting), { threshold: 0.35 });
    watch.observe(el);
    return () => watch.disconnect();
  }, []);

  const running = seen && !stopped && !held && !still;
  useEffect(() => {
    if (!running) return;
    const next = window.setTimeout(() => setAt((i) => (i + 1) % scenes.length), HOLD_MS);
    return () => window.clearTimeout(next);
  }, [running, at, scenes.length]);

  return (
    <div ref={root} className="reel grid gap-8 lg:grid-cols-12 lg:items-center lg:gap-10" data-running={running}
      onPointerEnter={() => setHeld(true)} onPointerLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)} onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setHeld(false); }}>
      <div className="reel-stage min-w-0 lg:col-span-8">
        {scenes.map((s, i) => (
          <div key={s.id} className="reel-shot" data-on={i === at} aria-hidden={i !== at}>
            <ScenePhoto set={set} scene={s.id} label={s.title} n={i} />
          </div>
        ))}
        {!still && (
          <button type="button" className="reel-toggle" aria-label={stopped ? play : pause} aria-pressed={stopped} onClick={() => setStopped((v) => !v)}>
            <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16">
              {stopped ? <path d="M4 2.5l9 5.5-9 5.5z" fill="currentColor" /> : <path d="M3.5 2.5h3v11h-3zM9.5 2.5h3v11h-3z" fill="currentColor" />}
            </svg>
          </button>
        )}
      </div>
      <ol className="grid min-w-0 gap-2 lg:col-span-4">
        {scenes.map((s, i) => (
          <li key={s.id}>
            <button type="button" className="reel-pick" aria-current={i === at ? 'true' : undefined} onClick={() => setAt(i)}>
              <span className="reel-bar" aria-hidden="true"><i key={i === at ? `on-${at}` : 'off'} /></span>
              <span className="reel-name">{s.title}</span>
              <span className="reel-line">{s.body}</span>
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}
