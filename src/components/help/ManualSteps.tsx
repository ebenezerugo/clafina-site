import type { ManualStep } from '@/content/manual';

/**
 * Steps as the user manual writes them, the one way they are drawn on this site: the part to press in bold, the rest,
 * then what the person will see, so they can tell they are on track. Outside services are named by role already in
 * the content; nothing here is HTML from the content.
 */
export function ManualSteps({ steps, seeLabel }: { steps: ManualStep[]; seeLabel: string }) {
  return (
    <ol className="grid list-decimal gap-2 ps-6">
      {steps.map((s, i) => (
        <li key={i}>
          <strong>{s.lead}</strong>
          {s.rest ? ` ${s.rest}` : ''}
          {s.see && (
            <span className="mt-1 block border-s-2 border-line ps-3 text-sm text-muted">
              <span className="sr-only">{seeLabel}: </span>
              {s.see}
            </span>
          )}
          {s.picture && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={`/help/pictures/${s.picture}.png`} alt="" className="mt-2 rounded-lg border border-line" loading="lazy" />
          )}
        </li>
      ))}
    </ol>
  );
}
