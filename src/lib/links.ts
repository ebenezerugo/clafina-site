import type { Locale } from '../config/locales';
import { PREVIEW_APP_URL, PREVIEW_SIGNUP_URL, SITE, fact } from '../config/site';
import { CAMPAIGN_KEYS, type Campaign } from './campaign';
import type { Term } from './prices';
import type { Size } from './plan-charges';

const MARKETING_ORIGIN = 'https://clafina.com';

/** The people and places an address carries, or null. Anything that is not a plain number from 1 is left out. */
export function sizeFrom(q: URLSearchParams): Size | null {
  const read = (key: string) => {
    const raw = q.get(key) ?? '';
    return /^[1-9]\d{0,4}$/.test(raw) ? Number(raw) : null;
  };
  const people = read('people');
  const places = read('places');
  return people === null && places === null ? null : { people: people ?? 1, places: places ?? 1 };
}

/**
 * The one place sign-up links are built, so every page sends the same context into the app: `plan`, `term`,
 * `people` and `places` (how big the visitor said the business is), `lang`, `country` (an ISO code, only when the
 * visitor's country is known), `pack` and the campaign keys. The app checks each: a plan is taken only if the Console
 * offers it in that country.
 */
export function signupUrl(o: { locale: Locale; pack?: string; plan?: string; term?: Term; size?: Size | null; country?: string | null; campaign?: Campaign }): string {
  const url = new URL(fact(SITE.signupUrl) ?? PREVIEW_SIGNUP_URL);
  const params = new URLSearchParams();
  if (o.pack) params.set('pack', o.pack);
  if (o.plan) params.set('plan', o.plan);
  if (o.term) params.set('term', o.term);
  if (o.size) {
    params.set('people', String(o.size.people));
    params.set('places', String(o.size.places));
  }
  params.set('lang', o.locale);
  const country = /^[a-z]{2}$/i.test(o.country ?? '') ? o.country! : null;
  if (country) params.set('country', country.toUpperCase());
  for (const key of CAMPAIGN_KEYS) {
    const value = o.campaign?.[key];
    if (value) params.set(key, value);
  }
  url.search = params.toString();
  return url.toString();
}

export function appUrl(path: string): string {
  return new URL(path.replace(/^\//, ''), fact(SITE.appUrl) ?? PREVIEW_APP_URL).toString();
}

/**
 * A how-to played as a tour in the web app: its page with `?tour=<guide>`. The app walks the person through the
 * steps there and never presses anything for them. Always the web app: the phone app has no tours.
 */
export function tourUrl(page: string, guide: string): string {
  const url = new URL(appUrl(page));
  url.searchParams.set('tour', guide);
  return url.toString();
}

/** A link the phone app claims through Universal Links and App Links; elsewhere it opens the web app. */
export function openInAppUrl(path: string): string {
  return `${MARKETING_ORIGIN}/open${path.startsWith('/') ? path : `/${path}`}`;
}
