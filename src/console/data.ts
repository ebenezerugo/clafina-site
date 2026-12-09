import type { Locale } from '../config/locales';
import type { PlanId } from '../config/plans';
import languagesFile from '../../data/console/languages.json' with { type: 'json' };
import locationsFile from '../../data/console/locations.json' with { type: 'json' };

/**
 * What the console app sent, as last pulled into data/console/. The shapes are in ./schema.ts; `npm run check:console`
 * (run by the build) checks these files against them, so this module stays small enough for the browser.
 */

export type LocationCode = string;
export interface Location { code: LocationCode; currency: string; prices: Record<PlanId, number | null>; gateways: string[] }

/** The languages the site offers, English first. */
export const LANGUAGES: readonly Locale[] = languagesFile.languages as Locale[];

export const LOCATIONS: readonly Location[] = locationsFile.locations as Location[];
export const LOCATION_CODES: readonly LocationCode[] = LOCATIONS.map((l) => l.code);
/** The location a visitor starts in until they choose one. */
export const DEFAULT_LOCATION: LocationCode = locationsFile.default;

export function locationFor(code: LocationCode): Location {
  const found = LOCATIONS.find((l) => l.code === code);
  if (!found) throw new Error(`Unknown location: ${code}`);
  return found;
}

/** A plan's monthly price in a location: 0 is free, null is "talk to us". */
export function priceFor(plan: PlanId, code: LocationCode): { amount: number | null; currency: string } {
  const l = locationFor(code);
  return { amount: l.prices[plan], currency: l.currency };
}

/** A location code read from storage or a link: a known code, else the default. */
export const knownLocation = (v: string | null | undefined): LocationCode => (v && LOCATION_CODES.includes(v) ? v : DEFAULT_LOCATION);
