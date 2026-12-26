/**
 * Where the visitor is, asked once per page and shared by everything that follows it: prices, and the names and money
 * in the pictures. There is nothing to choose and nothing is stored: the site's own edge function answers
 * (functions/api/where.ts), and `?country=XX` stands in for it to preview another country.
 */
export interface Whereabouts {
  /** False when nothing answered (offline, or a host without the edge function): the page then stays as it was built. */
  answered: boolean;
  /** Two capital letters (ISO 3166-1), or null when the country cannot be told. */
  country: string | null;
}

const code = (v: unknown): string | null => (typeof v === 'string' && /^[a-z]{2}$/i.test(v) ? v.toUpperCase() : null);

export async function findCountry(search: string, ask: typeof fetch = fetch, timeoutMs = 2500): Promise<Whereabouts> {
  const asked = code(new URLSearchParams(search).get('country'));
  if (asked) return { answered: true, country: asked };
  try {
    const res = await ask('/api/where', { signal: AbortSignal.timeout(timeoutMs) });
    if (!res.ok) return { answered: false, country: null };
    return { answered: true, country: code(((await res.json()) as { country?: unknown } | null)?.country) };
  } catch {
    return { answered: false, country: null };
  }
}

let found: Promise<Whereabouts> | null = null;
export const visitorCountry = (): Promise<Whereabouts> => (found ??= findCountry(location.search));
