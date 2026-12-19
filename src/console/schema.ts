import { z } from 'zod';
import { LOCALE_CODES } from '../config/locales';

/**
 * The shapes of the committed files in data/console/ (the languages on offer and the locations sold in). The build
 * never calls the Console; `npm run check:console` checks the files against these shapes.
 */

/** data/console/languages.json: the languages the site offers, English first. */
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

/** One location the site sells in: its currency and the payment gateways it takes. Prices are not here: the Console publishes them per country (src/lib/prices.ts). */
export const Location = z.strictObject({
  code: z.string().regex(/^[a-z]{2,12}$/, 'a lowercase code, such as ng or global'),
  currency: z.string().regex(/^[A-Z]{3}$/, 'an ISO 4217 code, such as USD or NGN'),
  gateways: z.array(z.string().regex(/^[a-z0-9-]+$/, 'a lowercase gateway id, such as paystack')),
});
export type Location = z.infer<typeof Location>;

/** data/console/locations.json: every location, and the one a visitor starts in. */
export const LocationsData = z.strictObject({
  default: z.string(),
  locations: z.array(Location).min(1),
}).superRefine((d, ctx) => {
  const codes = d.locations.map((l) => l.code);
  codes.forEach((c, i) => { if (codes.indexOf(c) !== i) ctx.addIssue({ code: 'custom', path: ['locations', i, 'code'], message: `${c} is listed twice` }); });
  if (!codes.includes(d.default)) ctx.addIssue({ code: 'custom', path: ['default'], message: `${d.default} is not one of the locations` });
});
export type LocationsData = z.infer<typeof LocationsData>;
