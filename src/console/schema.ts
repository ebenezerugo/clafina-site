import { z } from 'zod';
import { LOCALE_CODES } from '../config/locales';
import { PLAN_IDS } from '../config/plans';

/**
 * The shapes the console app sends. The site keeps the last copy in data/console/ and builds from it;
 * `npm run console:pull` refreshes it from the console's endpoints.
 */

/** GET {CONSOLE_API_URL}/site/languages: the languages the site offers, English first. */
export const LanguagesData = z.strictObject({
  languages: z.array(z.enum(LOCALE_CODES)).min(1),
}).superRefine((d, ctx) => {
  if (d.languages[0] !== 'en') ctx.addIssue({ code: 'custom', path: ['languages', 0], message: 'English comes first: it is the source every other language falls back to' });
  const seen = new Set<string>();
  d.languages.forEach((l, i) => {
    if (seen.has(l)) ctx.addIssue({ code: 'custom', path: ['languages', i], message: `${l} is listed twice` });
    seen.add(l);
  });
});
export type LanguagesData = z.infer<typeof LanguagesData>;

/** A plan's monthly price in a location: a whole amount in the location's currency, 0 for free, null for "talk to us". */
const Amount = z.number().int().nonnegative().nullable();

/** One location the site sells in: its currency, a price for every plan, and the payment gateways it takes. */
export const Location = z.strictObject({
  code: z.string().regex(/^[a-z]{2,12}$/, 'a lowercase code, such as ng or global'),
  currency: z.string().regex(/^[A-Z]{3}$/, 'an ISO 4217 code, such as USD or NGN'),
  prices: z.strictObject(Object.fromEntries(PLAN_IDS.map((id) => [id, Amount])) as Record<(typeof PLAN_IDS)[number], typeof Amount>),
  gateways: z.array(z.string().regex(/^[a-z0-9-]+$/, 'a lowercase gateway id, such as paystack')),
});
export type Location = z.infer<typeof Location>;

/** GET {CONSOLE_API_URL}/site/locations: every location, and the one a visitor starts in. */
export const LocationsData = z.strictObject({
  default: z.string(),
  locations: z.array(Location).min(1),
}).superRefine((d, ctx) => {
  const codes = d.locations.map((l) => l.code);
  codes.forEach((c, i) => { if (codes.indexOf(c) !== i) ctx.addIssue({ code: 'custom', path: ['locations', i, 'code'], message: `${c} is listed twice` }); });
  if (!codes.includes(d.default)) ctx.addIssue({ code: 'custom', path: ['default'], message: `${d.default} is not one of the locations` });
});
export type LocationsData = z.infer<typeof LocationsData>;
