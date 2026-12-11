import type { Locale } from '../config/locales';
import languagesFile from '../../data/console/languages.json' with { type: 'json' };
import locationsFile from '../../data/console/locations.json' with { type: 'json' };

/**
 * What the console app sent, as last pulled into data/console/. The shapes are in ./schema.ts; `npm run check:console`
 * (run by the build) checks these files against them, so this module stays small enough for the browser.
 */

export type LocationCode = string;
/** A location the site sells in: its currency and payment gateways. Its prices come from the Console's published list (src/lib/prices.ts). */
export interface Location { code: LocationCode; currency: string; gateways: string[] }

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

/** A location code read from storage or a link: a known code, else the default. */
export const knownLocation = (v: string | null | undefined): LocationCode => (v && LOCATION_CODES.includes(v) ? v : DEFAULT_LOCATION);

/** The ISO country a location stands for (`ng` is NG), or undefined for one that is not a country (`global`). */
export const isoCountry = (code: LocationCode): string | undefined => (/^[a-z]{2}$/.test(code) ? code.toUpperCase() : undefined);
