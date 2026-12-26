/* eslint-disable @next/next/no-img-element -- static export: the pictures are already compressed AVIF in two sizes, chosen by srcset. */
import type { ReactNode } from 'react';
import type { HomeContent } from '@/content/schema';
import { Tk } from '@/profiles/Tk';
import './farm-section.css';

const LOOKS = ['leaf', 'rain', 'care'] as const;
const ICONS: Record<(typeof LOOKS)[number], string> = {
  leaf: 'M18 46c0-18 10-27 29-28 0 19-9 29-25 28M18 50c3-11 9-18 18-23',
  rain: 'M23 37a8 8 0 0 1 1-16 12 12 0 0 1 23-1 8.5 8.5 0 0 1 1 17zM25 44l-2 6M35 44l-2 6M45 44l-2 6',
  care: 'M32 15l19 33H13zM32 28v9M32 42.5v.5',
};
const Figure = ({ label, children, note, img }: { label: string; children: ReactNode; note?: string; img?: string }) => (
  <div className={`farm-figure ${img ? 'farm-pictured' : ''}`}>
    {img && <img src={img} alt="" width={74} height={74} loading="lazy" decoding="async" />}
    <p><span className="farm-small">{label}</span><strong>{children}</strong>{note && <em>{note}</em>}</p>
  </div>
);

/**
 * The farm section, on its own deep green so the page changes colour between two light sections: a farm manager over
 * a mechanised farm, with the product's farm page beside them. The figures are text, not part of the picture, so they
 * are translated and follow the visitor's currency. On a narrow page the picture comes first and the page laps its foot.
 */
export function FarmSection({ c, href, number }: { c: HomeContent['farm']; href: string | null; number: (n: number, digits?: number) => string }) {
  return (
    <section id="farm" aria-labelledby="farm-title" className="section-deferred farm">
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:py-28">
        <div className="reveal grid items-end gap-x-16 gap-y-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
          <h2 id="farm-title" className="text-balance text-4xl font-extrabold leading-none sm:text-5xl lg:text-7xl">{c.title}</h2>
          <div>
            <p className="farm-intro max-w-[46ch] text-lg sm:text-xl">{c.intro}</p>
            {href && <a href={href} className="farm-link">{c.cta}</a>}
          </div>
        </div>
        <div className="farm-scene">
          <div className="farm-picture">
            <img src="/home/farm-1280.avif" srcSet="/home/farm-1280.avif 1280w, /home/farm-2000.avif 2000w" sizes="(min-width: 1280px) 1232px, (min-width: 1001px) 100vw, 250vw" width={2000} height={1129} alt={c.alt} loading="lazy" decoding="async" />
          </div>
          <div role="group" aria-label={c.label} className="farm-page">
            <div className="farm-weather"><span>{c.weather}</span></div>
            <Figure label={c.land}>{number(103.8, 1)} ha</Figure>
            <Figure label={c.cost} note={c.costNote}><Tk text="⟦x:842000⟧" /></Figure>
            <Figure label={c.harvest} img="/products/farm/maize.webp">{number(306)} t</Figure>
            <Figure label={c.eggs} img="/products/farm/eggs.webp">{number(2622)}</Figure>
            <div className="farm-alerts">
              <h3>{c.attention}</h3>
              <ul>
                {c.alerts.map((a, i) => (
                  <li key={a.title}>
                    <span aria-hidden="true" className={`farm-icon farm-${LOOKS[i]}`}><svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round"><path d={ICONS[LOOKS[i]!]} /></svg></span>
                    <p><strong>{a.title}</strong><span className="farm-small">{a.detail}</span></p>
                    <span className="farm-act">{a.action}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
