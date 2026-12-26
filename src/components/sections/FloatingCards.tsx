import type { CSSProperties } from 'react';
import { SiteIcon, type SiteIconName } from '@/components/icons/SiteIcon';

type Moment = { icon: SiteIconName; title: string; detail: string; amount?: string };
type Task = { icon: SiteIconName; title: string; detail: string; action: string };
type Trend = { title: string; value: string; note: string; points: number[]; from: string; to: string };
export type HeroCards = { a: Moment; b: Moment; c: Task; d: Trend };

/** The line of the chart card, drawn in a 200 by 64 box: the line and a soft fill under it. */
function trendPaths(points: number[]) {
  const max = Math.max(...points), min = Math.min(...points);
  const xy = points.map((v, i) => [(i / (points.length - 1)) * 200, 58 - ((v - min) / (max - min || 1)) * 50] as const);
  const line = xy.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');
  return { line, area: `${line} L200 64 L0 64 Z`, end: xy[xy.length - 1]! };
}

const CARD = 'flex items-center gap-3 rounded-2xl bg-raised p-3.5 text-ink shadow-[0_24px_48px_-20px_rgb(11_16_32/0.45)] ring-1 ring-black/5';
export const FLOAT_CARD = `absolute z-10 ${CARD}`;
export const Mark = ({ icon, tone }: { icon: SiteIconName; tone: string }) => (
  <span className={`inline-flex size-9 shrink-0 items-center justify-center rounded-xl ${tone}`}><SiteIcon name={icon} size={18} /></span>
);

/**
 * Four cards floating over the hero's product screen. Each shows one moment from the part of the business on the
 * screen behind it, and changes when the screen does (timed in globals.css by --i). The two lower cards also drift a
 * little, so each sits in a holder that drifts while the cards inside it take turns in the same place.
 * Decorative, so hidden from assistive technology. On a small screen the two upper cards sit on the screen's corners
 * and the two lower ones stand side by side under it. On a wide one the upper two stand on the screen's top edge and
 * the lower two over its side menu, so no card ever covers a figure.
 */
export function FloatingCards({ slides }: { slides: HeroCards[] }) {
  // Each card runs a little behind the screen, and each by a different amount, so they never all change together.
  const turn = (i: number, late: string) => ({ 'data-i': i, style: { '--i': i, '--o': late } as CSSProperties });
  return (
    <div aria-hidden="true" className="order-last">
      {slides.map(({ a }, i) => (
        <div key={`a${i}`} {...turn(i, '1.1s')} className={`${FLOAT_CARD} hero-slide hero-card -top-6 start-0 max-w-full sm:start-4 lg:start-[-2.5rem] lg:top-[13rem] lg:max-w-[92%] xl:start-4 xl:top-4 xl:max-w-[24rem]`}>
          <Mark icon={a.icon} tone="bg-[#dcfce7] text-[#15803d]" />
          <div className="min-w-0"><p className="truncate text-sm font-semibold">{a.title}</p><p className="truncate text-xs text-muted">{a.detail}</p></div>
          {a.amount && <p className="text-sm font-bold tabular lg:ms-2 lg:text-base">{a.amount}</p>}
        </div>
      ))}
      {slides.map(({ b }, i) => (
        <div key={`b${i}`} {...turn(i, '3.4s')} className={`${FLOAT_CARD} hero-slide hero-card end-0 top-[14.75rem] max-w-full sm:end-4 sm:top-[19rem] lg:end-6 lg:top-4 lg:max-w-none`}>
          <Mark icon={b.icon} tone="bg-[#ede9fe] text-[#6d28d9]" />
          <div className="min-w-0"><p className="truncate text-sm font-semibold lg:overflow-visible">{b.title}</p><p className="truncate text-xs text-muted lg:overflow-visible">{b.detail}</p></div>
        </div>
      ))}
      <div className="mt-4 grid grid-cols-2 gap-3 lg:contents">
      <div className="hero-drift relative z-10 grid lg:absolute lg:bottom-12 lg:start-[-1rem]">
        {slides.map(({ c }, i) => (
          <div key={`c${i}`} {...turn(i, '4.6s')} className={`${CARD} hero-slide hero-card flex-col !items-start gap-2 [grid-area:1/1] lg:self-end lg:justify-self-start xl:max-w-[14rem]`}>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3"><Mark icon={c.icon} tone="bg-[#fef3c7] text-[#b45309]" /><p className="text-sm font-semibold">{c.title}</p></div>
            <p className="text-xs text-muted">{c.detail}</p>
            <span className="rounded-lg bg-ink px-3 py-1.5 text-xs font-semibold text-page">{c.action}</span>
          </div>
        ))}
      </div>
      <div className="hero-drift hero-drift-late relative z-10 grid lg:hidden xl:absolute xl:bottom-[13rem] xl:start-[-1rem] xl:grid xl:w-[13rem] min-[1720px]:!bottom-auto min-[1720px]:!start-[calc(100%+1.5rem)] min-[1720px]:!top-[19rem] min-[1720px]:!w-[17rem]">
        {slides.map(({ d }, i) => <TrendCard key={`d${i}`} trend={d} n={i} turn={turn(i, '2.3s')} />)}
      </div>
      </div>
    </div>
  );
}

function TrendCard({ trend, n, turn }: { trend: Trend; n: number; turn: { 'data-i': number; style: CSSProperties } }) {
  const { line, area, end } = trendPaths(trend.points);
  return (
    <div {...turn} className={`${CARD} hero-slide hero-card flex-col !items-stretch gap-2 [grid-area:1/1] xl:self-end`}>
      <p className="text-xs font-semibold text-muted">{trend.title}</p>
      <p className="text-xl font-bold tabular">{trend.value}</p>
      <svg viewBox="0 0 200 64" className="h-16 w-full overflow-visible" preserveAspectRatio="none">
        <defs>
          <linearGradient id={`trend-fill-${n}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="var(--c-river-2)" stopOpacity="0.28" /><stop offset="1" stopColor="var(--c-river-2)" stopOpacity="0" /></linearGradient>
          <linearGradient id={`trend-line-${n}`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="var(--c-river-1)" /><stop offset="0.55" stopColor="var(--c-river-2)" /><stop offset="1" stopColor="var(--c-river-3)" /></linearGradient>
        </defs>
        <path d={area} fill={`url(#trend-fill-${n})`} />
        <path d={line} fill="none" stroke={`url(#trend-line-${n})`} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
        <circle cx={end[0]} cy={end[1]} r="3.5" fill="var(--c-river-3)" stroke="var(--c-raised)" strokeWidth="2" vectorEffect="non-scaling-stroke" />
      </svg>
      <div className="flex justify-between text-[11px] text-muted"><span>{trend.from}</span><span>{trend.to}</span></div>
      <p className="text-xs font-medium text-[var(--c-good)]">{trend.note}</p>
    </div>
  );
}
