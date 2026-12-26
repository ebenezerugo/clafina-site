import { TOKEN } from '../../src/profiles/tokens';

export interface Leaf { path: string; key: string; value: string }

/** Every string leaf of a content tree, in document order. `key` is the nearest object key above the leaf. */
export function leaves(node: unknown): Leaf[] {
  const out: Leaf[] = [];
  const walk = (n: unknown, path: string, key: string) => {
    const join = (k: string | number) => (path ? `${path}.${k}` : String(k));
    if (typeof n === 'string') out.push({ path, key, value: n });
    else if (Array.isArray(n)) n.forEach((v, i) => walk(v, join(i), key));
    else if (n && typeof n === 'object') for (const [k, v] of Object.entries(n)) walk(v, join(k), k);
  };
  walk(node, '', '');
  return out;
}

/** Keys whose values are identifiers, switches or references, never copy. */
export const FIXED_KEYS: ReadonlySet<string> = new Set(
  ('kind sources id slug screen surface href icon tone initials currency routes module article anchor related picture trouble lastChecked for phone story scene route modules surfaces industries frame type pill dir payIcons paper blink fx done key covers code codes img brand widths reference page avatar').split(' '),
);

/**
 * Leaf paths whose key is in FIXED_KEYS but whose value is copy readers see (help.json: the use-cases column heading,
 * and the words a use case's {currency} reads as; pricing.json: the names of an area and a row of the plans' comparison).
 */
export const COPY_PATHS: readonly string[] = ['useCases.kind', 'useCases.general.currency', 'areas.industries', 'rows.brand'];

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const CLOCK = /^\d{1,2}:\d{2}$/;

export type FixedRule = (leaf: Leaf) => boolean;

/** True when the value alone shows an identifier: no letters, an ISO date or a clock time. */
export function isFixedValue(value: string): boolean {
  return !/\p{L}/u.test(value) || ISO_DATE.test(value) || CLOCK.test(value);
}

/** True when a leaf must stay byte-identical to English. */
export function isFixed(leaf: Leaf): boolean {
  const { path, key, value } = leaf;
  if (FIXED_KEYS.has(key) && !COPY_PATHS.includes(path)) return true;
  if (isFixedValue(value)) return true;
  return key === 'status' && (value === 'draft' || value === 'final');
}

/** Interface strings: keys are labels, so only the value decides (nav.industries is copy). */
export function isFixedInMessages(leaf: Leaf): boolean {
  return isFixedValue(leaf.value);
}

/** True when every ⟦ and ⟧ in the text belongs to a well-formed token (a stray "⟦n:hotel" or "⟧⟧" does not). */
export function tokensWellFormed(text: string): boolean {
  const brackets = text.match(/[⟦⟧]/g)?.length ?? 0;
  return brackets === [...text.matchAll(new RegExp(TOKEN.source, 'g'))].length * 2;
}

/** Sorted `kind:key` for each ⟦kind:key⟧ (k and u counted as n) plus `{name}` for each ICU argument. */
export function tokens(text: string): string[] {
  const found = [...text.matchAll(new RegExp(TOKEN.source, 'g'))].map((m) => `${m[1] === 'k' || m[1] === 'u' ? 'n' : m[1]}:${m[2]}`);
  for (const m of text.matchAll(/\{(\w+)\}/g)) found.push(`{${m[1]}}`);
  return found.sort();
}
