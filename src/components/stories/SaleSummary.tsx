'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { Scene } from '@/illustrations/Scene';
import { Tk } from '@/profiles/Tk';
import { resolveText } from '@/profiles/tokens';
import { SiteIcon } from '@/components/icons/SiteIcon';
import { IllustrativeLabel } from '@/components/sections/ui';

type Step = { id: string; title: string; body: string };
const STAGE_MS = 7000;

/** A short, visible-only preview. Selecting a stage gives control to the visitor. */
export function SaleSummary({ steps, frames, controls, illustrative, href, linkLabel }: {
  steps: Step[]; frames: string[]; controls: { play: string; pause: string };
  illustrative: string; href: string | null; linkLabel: string;
}) {
  const [at, setAt] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [animated, setAnimated] = useState(false);
  const [inView, setInView] = useState(false);
  const [visible, setVisible] = useState(true);
  // Assume reduced motion until the browser reports its preference, avoiding an initial flash of motion.
  const [reduced, setReduced] = useState(true);
  const root = useRef<HTMLDivElement>(null);
  const id = useId();
  const running = playing && inView && visible;

  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    const motion = () => { setReduced(media.matches); setAnimated(!media.matches); setPlaying(!media.matches); };
    const visibility = () => setVisible(!document.hidden);
    motion();
    visibility();
    media.addEventListener('change', motion);
    document.addEventListener('visibilitychange', visibility);
    const observer = new IntersectionObserver(([entry]) => setInView(entry?.isIntersecting ?? false), { threshold: .2 });
    if (root.current) observer.observe(root.current);
    return () => {
      observer.disconnect();
      media.removeEventListener('change', motion);
      document.removeEventListener('visibilitychange', visibility);
    };
  }, []);

  useEffect(() => {
    if (!running) return;
    const timer = setTimeout(() => {
      if (at === steps.length - 1) setPlaying(false);
      else setAt(at + 1);
    }, STAGE_MS);
    return () => clearTimeout(timer);
  }, [running, at, steps.length]);

  const select = (index: number) => { setAt(index); setPlaying(false); setAnimated(false); };
  const toggle = () => {
    if (!playing && at === steps.length - 1) setAt(0);
    if (!playing) setAnimated(!reduced);
    setPlaying(!playing);
  };

  return (
    <div ref={root} className="sale-summary grid items-center gap-8 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-10" data-running={running} data-animated={animated}>
      <figure className="min-w-0">
        <div className="overflow-hidden rounded-2xl border border-line bg-raised shadow-[0_30px_60px_-36px_rgb(11_16_32/0.35)]">
          <div id={`${id}-scene`} className="summary-stage" aria-live="off">
            <Scene key={at} markup={frames[at]!} label={resolveText(steps[at]!.title)} className="summary-illustration" />
          </div>
          <div className="flex min-h-16 items-center justify-between gap-4 border-t border-line px-4 py-3 sm:px-5">
            <div aria-hidden="true" className="flex min-w-0 items-center gap-3">
              <span className="font-mono text-xs font-medium text-muted">0{at + 1} / 0{steps.length}</span>
              <span className="flex gap-1.5">{steps.map((step, i) => <span key={step.id} className={`h-1.5 rounded-full transition-all duration-500 ${i === at ? 'w-8 bg-primary' : i < at ? 'w-3 bg-primary/40' : 'w-3 bg-line'}`} />)}</span>
            </div>
            <button type="button" onClick={toggle} aria-pressed={playing} className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-control border border-line bg-raised px-3 text-sm font-semibold hover:bg-surface focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary">
              <svg aria-hidden="true" width="14" height="14" viewBox="0 0 16 16" fill="currentColor">{playing ? <path d="M4 2h3v12H4zM10 2h3v12h-3z" /> : <path d="m4 2 10 6-10 6z" />}</svg>
              {playing ? controls.pause : controls.play}
            </button>
          </div>
        </div>
        <IllustrativeLabel text={illustrative} />
      </figure>
      <div className="min-w-0">
        <ol className="summary-steps grid gap-2">
          {steps.map((step, i) => (
            <li key={step.id} data-step={step.id}>
              <button type="button" onClick={() => select(i)} aria-current={at === i ? 'step' : undefined} aria-controls={`${id}-scene`}
                className={`summary-step grid w-full grid-cols-[auto_1fr] gap-x-4 rounded-xl border p-3 text-start transition-colors sm:p-4 ${at === i ? 'border-line bg-raised shadow-sm' : 'border-transparent hover:bg-raised/60'}`}>
                <span aria-hidden="true" className={`row-span-2 mt-0.5 inline-flex size-9 items-center justify-center rounded-full text-sm font-bold transition-colors ${at === i ? 'dot-river text-white' : 'bg-line/50 text-muted'}`}>{i < at ? <SiteIcon name="check" size={16} /> : i + 1}</span>
                <span className={`text-lg font-bold ${at === i ? 'text-ink' : 'text-muted'}`}><Tk text={step.title} /></span>
                <span className="mt-1 text-muted"><Tk text={step.body} /></span>
              </button>
            </li>
          ))}
        </ol>
        {href && <a href={href} className="group mt-6 inline-flex min-h-12 items-center gap-2 rounded-control bg-primary px-6 font-semibold text-on-primary transition-colors hover:bg-primary-hover">{linkLabel}<span className="transition-transform group-hover:translate-x-0.5 rtl:-scale-x-100"><SiteIcon name="arrow" size={18} /></span></a>}
      </div>
    </div>
  );
}
