type Para = string | { text: string };

const Text = ({ p }: { p: Para }) => (typeof p === 'string' ? <>{p}</> : <>{p.text}</>);

/** Long-form paragraphs and an optional list. */
export function Paragraphs({ paragraphs, list }: { paragraphs: Para[]; list?: Para[] }) {
  const items = list ?? [];
  return (
    <>
      {paragraphs.map((p, i) => <p key={i} className="mt-4 text-lg leading-relaxed"><Text p={p} /></p>)}
      {items.length > 0 && <ul className="mt-4 grid list-disc gap-2 ps-6 text-lg">{items.map((p, i) => <li key={i}><Text p={p} /></li>)}</ul>}
    </>
  );
}
