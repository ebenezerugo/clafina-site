'use client';

import { Children, useCallback, useEffect, useRef, useState, type ReactNode } from 'react';

const Arrow = ({ d }: { d: string }) => <svg aria-hidden="true" viewBox="0 0 24 24"><path d={d} /></svg>;
/** Two places closer than this are one stop. */
const APART = 24;
const middle = (r: DOMRect) => r.left + r.width / 2;

/**
 * Cards in a row that slides: by arrows, dots, a swipe or the keyboard. Where they all fit there is nothing to slide, so
 * the arrows and dots go. It opens with card `start` in the middle and moves there when `start` changes.
 *
 * The cards near an end cannot reach the middle: the row stops first, at the same place for several of them. So the arrows
 * and dots go between the places the row really stops at (`stops`, each by the card that leads there), never to a card
 * that would not move it.
 */
export function PlanSlider({ start, label, earlier, more, names, children }: { start: number; label: string; earlier: string; more: string; names: string[]; children: ReactNode }) {
  const track = useRef<HTMLUListElement>(null);
  const moved = useRef(false);
  const [at, setAt] = useState<{ stops: number[]; stop: number }>({ stops: [], stop: 0 });
  const n = Children.count(children);

  const measure = useCallback(() => {
    const t = track.current;
    if (!t?.children.length) return;
    const box = t.getBoundingClientRect(), room = t.scrollWidth - t.clientWidth, done = Math.abs(t.scrollLeft);
    const way = getComputedStyle(t).direction === 'rtl' ? -1 : 1;
    const places = [...t.children].map((c) => Math.min(room, Math.max(0, done + way * (middle(c.getBoundingClientRect()) - middle(box)))));
    const end = places.length - 1;
    const stops = room <= 8 ? [] : places.flatMap((p, i) => (i === 0 || i === end || (p - places[0]! > APART && places[end]! - p > APART) ? [i] : []));
    const away = stops.map((i) => Math.abs(places[i]! - done));
    const stop = Math.max(0, away.indexOf(Math.min(...away)));
    setAt((was) => (was.stop === stop && was.stops.join() === stops.join() ? was : { stops, stop }));
  }, []);

  const go = useCallback((i: number, smooth: boolean) => {
    const t = track.current, card = t?.children[i];
    if (!t || !card) return;
    const still = !smooth || matchMedia('(prefers-reduced-motion: reduce)').matches;
    t.scrollBy({ left: middle(card.getBoundingClientRect()) - middle(t.getBoundingClientRect()), behavior: still ? 'instant' : 'smooth' });
  }, []);

  useEffect(() => { go(start, moved.current); moved.current = true; measure(); }, [start, n, go, measure]);
  useEffect(() => {
    const watch = new ResizeObserver(measure);
    if (track.current) watch.observe(track.current);
    return () => watch.disconnect();
  }, [measure]);

  const { stops, stop } = at, slides = stops.length > 1;
  const step = (by: number) => { const card = stops[stop + by]; if (card !== undefined) go(card, true); };
  return (
    <div className="pp-slider">
      <button type="button" className="pp-arrow pp-back" aria-label={earlier} hidden={!slides || stop === 0} onClick={() => step(-1)}><Arrow d="M15 5l-7 7 7 7" /></button>
      <ul ref={track} onScroll={measure} tabIndex={slides ? 0 : undefined} aria-label={label} className="pp-track">{children}</ul>
      <button type="button" className="pp-arrow pp-on" aria-label={more} hidden={!slides || stop === stops.length - 1} onClick={() => step(1)}><Arrow d="M9 5l7 7-7 7" /></button>
      {slides && <div className="pp-dots">{stops.map((card, i) => <button key={card} type="button" aria-label={names[card]} aria-current={i === stop} onClick={() => go(card, true)} />)}</div>}
    </div>
  );
}
