/* eslint-disable @next/next/no-img-element -- static export: the pictures are already compressed AVIF in two sizes, chosen by srcset. */
import type { CSSProperties } from 'react';
import './scene-photo.css';

/**
 * Where each picture's eye is drawn, as a point across and down it in percent, and any weather laid over it. The
 * camera eases towards that point and back, so a still picture has the slow life of a film shot. A scene not listed
 * moves towards its middle.
 */
const DIRECT: Record<string, { at: [number, number]; fx?: 'sun' | 'rain' | 'light' }> = {
  dawn: { at: [72, 42], fx: 'sun' },
  scout: { at: [56, 72] },
  rain: { at: [78, 24], fx: 'rain' },
  harvest: { at: [30, 38] },
  broilers: { at: [46, 46] },
  pickers: { at: [66, 48] },
  outgrowers: { at: [74, 54] },
  trace: { at: [72, 40], fx: 'light' },
};

/**
 * One picture from an industry's day, in public/stories/<set>/<scene>-640.avif and -1280.avif. It rises into place
 * as it is scrolled to, then the camera drifts; a scene with weather has it moving over the picture. All of it is
 * CSS, and none of it runs for a visitor who has asked for less motion.
 */
export function ScenePhoto({ set, scene, label, n = 0 }: { set: string; scene: string; label: string; n?: number }) {
  const d = DIRECT[scene] ?? { at: [50, 50] as [number, number] };
  const src = `/stories/${set}/${scene}`;
  return (
    <div className="sp" style={{ '--sp-x': `${d.at[0]}%`, '--sp-y': `${d.at[1]}%`, '--sp-late': `${-(n % 4) * 3.5}s` } as CSSProperties}>
      <img className="sp-img" src={`${src}-1280.avif`} srcSet={`${src}-640.avif 640w, ${src}-1280.avif 1280w`} sizes="(min-width: 1024px) 55vw, 100vw" width={1280} height={720} alt={label} loading="lazy" decoding="async" />
      {d.fx && <span aria-hidden="true" className={`sp-fx sp-${d.fx}`} />}
    </div>
  );
}
