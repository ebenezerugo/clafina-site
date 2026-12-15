/* eslint-disable @next/next/no-img-element -- static export: the pictures are already compressed AVIF in two sizes, chosen by srcset. */
import type { CSSProperties } from 'react';
import type { MomentCard } from '@/content/industry';
import { Tk } from '@/profiles/Tk';
import './scene-photo.css';

/**
 * Where each picture's eye is drawn, as a point across and down it in percent, and any weather laid over it. The
 * camera eases towards that point and back, so a still picture has the slow life of a film shot. A scene not listed
 * moves towards its middle. A scene with more frames (the same picture redrawn a moment later, saved as <scene>-b
 * and <scene>-c) dissolves through them in turn, so the people in it move.
 */
const DIRECT: Record<string, { at: [number, number]; fx?: 'sun' | 'rain' | 'light'; more?: ('b' | 'c')[] }> = {
  dawn: { at: [72, 42], fx: 'sun', more: ['b', 'c'] },
  scout: { at: [56, 72], more: ['b', 'c'] },
  rain: { at: [78, 24], fx: 'rain', more: ['b', 'c'] },
  harvest: { at: [30, 38], more: ['b', 'c'] },
  broilers: { at: [46, 46], more: ['b', 'c'] },
  pickers: { at: [66, 48], more: ['b', 'c'] },
  outgrowers: { at: [74, 54], more: ['b', 'c'] },
  trace: { at: [72, 40], fx: 'light', more: ['b', 'c'] },
  costing: { at: [38, 40], more: ['b', 'c'] },
  nofish: { at: [66, 38], more: ['b', 'c'] },
  party: { at: [70, 48], more: ['b', 'c'] },
  stations: { at: [30, 50], more: ['b', 'c'] },
  low: { at: [62, 46], more: ['b', 'c'] },
  takeaway: { at: [55, 50], more: ['b', 'c'] },
  comp: { at: [50, 40], more: ['b', 'c'] },
  tips: { at: [40, 48], more: ['b', 'c'] },
  night: { at: [38, 52], more: ['b', 'c'] },
  housekeeping: { at: [42, 45], more: ['b', 'c'] },
  ready: { at: [42, 48], more: ['b', 'c'] },
  arrive: { at: [62, 45], more: ['b', 'c'] },
  lunch: { at: [50, 48], more: ['b', 'c'] },
  company: { at: [52, 50], more: ['b', 'c'] },
  weekend: { at: [45, 48], more: ['b', 'c'] },
  move: { at: [55, 45], more: ['b', 'c'] },
  breakdown: { at: [36, 40], more: ['b', 'c'] },
  held: { at: [45, 45], more: ['b', 'c'] },
  promise: { at: [50, 45], more: ['b', 'c'] },
  tins: { at: [40, 45], more: ['b', 'c'] },
  floor: { at: [38, 45], more: ['b', 'c'] },
  caps: { at: [50, 40], more: ['b', 'c'] },
  release: { at: [45, 45], more: ['b', 'c'] },
  costs: { at: [45, 42], more: ['b', 'c'] },
  workshop: { at: [66, 70], more: ['b', 'c'] },
  juice: { at: [62, 42], more: ['b', 'c'] },
  garments: { at: [66, 62], more: ['b', 'c'] },
  furniture: { at: [70, 60], more: ['b', 'c'] },
};

/**
 * One picture from an industry's day, in public/stories/<set>/<scene>-640.avif and -1280.avif. It rises into place
 * as it is scrolled to, then the camera drifts; a scene with weather has it moving over the picture. Nothing is laid
 * over the picture but its own weather: the product's card (SceneCard) stands beside it. All of it is CSS, and none of
 * it moves for a visitor who has asked for less motion.
 */
export function ScenePhoto({ set, scene, label, n = 0 }: { set: string; scene: string; label: string; n?: number }) {
  const d: (typeof DIRECT)[string] = DIRECT[scene] ?? { at: [50, 50] };
  const src = `/stories/${set}/${scene}`;
  return (
    <div className="sp" style={{ '--sp-x': `${d.at[0]}%`, '--sp-y': `${d.at[1]}%`, '--sp-late': `${-(n % 4) * 3.5}s` } as CSSProperties}>
        <img className="sp-img" src={`${src}-1280.avif`} srcSet={`${src}-640.avif 640w, ${src}-1280.avif 1280w`} sizes="(min-width: 1024px) 58vw, 100vw" width={1280} height={720} alt={label} loading="lazy" decoding="async" />
        {d.more?.map((f, i) => (
          <img key={f} aria-hidden="true" className={`sp-img sp-more sp-more-${i + 1}`} src={`${src}-${f}-1280.avif`} srcSet={`${src}-${f}-640.avif 640w, ${src}-${f}-1280.avif 1280w`} sizes="(min-width: 1024px) 58vw, 100vw" width={1280} height={720} alt="" loading="lazy" decoding="async" />
        ))}
      {d.fx && <span aria-hidden="true" className={`sp-fx sp-${d.fx}`} />}
    </div>
  );
}

/**
 * The product's window on a moment, drawn in the page and not in the picture so its names and money follow the
 * visitor. On a wide page it stands under the moment's words and reaches across the gap to touch the picture's edge;
 * on a narrow one it follows the picture, lapping its foot by a thin strip. Either way the picture stays clear.
 */
export function SceneCard({ card, className = '' }: { card: MomentCard; className?: string }) {
  return (
        <div className={`sp-card ${className}`}>
          <p className="sp-app"><span aria-hidden="true" className="sp-mark">C</span><span>Clafina · {card.app}</span><span aria-hidden="true" className="sp-dots"><i /><i /><i /></span></p>
          <div className="sp-body">
            <p className="sp-kicker"><Tk text={card.kicker} /></p>
            {card.title && <p className="sp-title"><Tk text={card.title} /></p>}
            <dl>{card.rows.map((r) => <div key={r.label} className={r.tone ? `t-${r.tone}` : undefined}><dt><Tk text={r.label} /></dt><dd><Tk text={r.value} /></dd></div>)}</dl>
            {card.note && <p className={`sp-note t-${card.note.tone}`}><Tk text={card.note.text} /></p>}
            {card.button && <p className="sp-button">{card.button}</p>}
          </div>
        </div>
  );
}
