import type { Locale } from '../config/locales';
import { PREVIEW_APP_URL, PREVIEW_SIGNUP_URL, SITE, fact } from '../config/site';
import { CAMPAIGN_KEYS, type Campaign } from './campaign';
import type { Term } from './prices';

const MARKETING_ORIGIN = 'https://clafina.com';

/**
 * The one place sign-up links are built, so every page sends the same context into the app: `plan`, `term`, `lang`,
 * `country` (an ISO code, only when the visitor's country is known), `pack` and the campaign
 * keys. The app checks each: a plan is taken only if the Console offers it in that country.
 */
export function signupUrl(o: { locale: Locale; pack?: string; plan?: string; term?: Term; country?: string | null; campaign?: Campaign }): string {
  const url = new URL(fact(SITE.signupUrl) ?? PREVIEW_SIGNUP_URL);
  const params = new URLSearchParams();
  if (o.pack) params.set('pack', o.pack);
  if (o.plan) params.set('plan', o.plan);
  if (o.term) params.set('term', o.term);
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
