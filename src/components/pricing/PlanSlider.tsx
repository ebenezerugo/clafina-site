'use client';

import { Children, useCallback, useEffect, useRef, useState, type ReactNode } from 'react';

const Arrow = ({ d }: { d: string }) => <svg aria-hidden="true" viewBox="0 0 24 24"><path d={d} /></svg>;
const middle = (r: DOMRect) => r.left + r.width / 2;

/**
 * Cards in a row that slides: by arrows, dots, a swipe or the keyboard. Where they all fit there is nothing to slide, so
 * the arrows and dots go. It opens with card `start` in the middle and moves there when `start` changes.
 */
export function PlanSlider({ start, label, earlier, more, names, children }: { start: number; label: string; earlier: string; more: string; names: string[]; children: ReactNode }) {
  const track = useRef<HTMLUListElement>(null);
  const moved = useRef(false);
  const [at, setAt] = useState({ card: 0, first: true, last: true, slides: false });
  const n = Children.count(children);

  const measure = useCallback(() => {
    const t = track.current;
    if (!t?.children.length) return;
    const box = t.getBoundingClientRect(), room = t.scrollWidth - t.clientWidth, done = Math.abs(t.scrollLeft);
    const off = [...t.children].map((c) => Math.abs(middle(c.getBoundingClientRect()) - middle(box)));
    const first = done < 8, last = done > room - 8, slides = room > 8;
    const card = slides && first ? 0 : slides && last ? off.length - 1 : off.indexOf(Math.min(...off));
    setAt((was) => (was.card === card && was.first === first && was.last === last && was.slides === slides ? was : { card, first, last, slides }));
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

  return (
    <div className="pp-slider">
      <button type="button" className="pp-arrow pp-back" aria-label={earlier} hidden={!at.slides || at.first} onClick={() => go(at.card - 1, true)}><Arrow d="M15 5l-7 7 7 7" /></button>
      <ul ref={track} onScroll={measure} tabIndex={at.slides ? 0 : undefined} aria-label={label} className="pp-track">{children}</ul>
      <button type="button" className="pp-arrow pp-on" aria-label={more} hidden={!at.slides || at.last} onClick={() => go(at.card + 1, true)}><Arrow d="M9 5l7 7-7 7" /></button>
      {at.slides && <div className="pp-dots">{names.map((name, i) => <button key={i} type="button" aria-label={name} aria-current={i === at.card} onClick={() => go(i, true)} />)}</div>}
    </div>
  );
}
