import type { Locale } from '../config/locales';
import languagesFile from '../../data/console/languages.json' with { type: 'json' };
import locationsFile from '../../data/console/locations.json' with { type: 'json' };

/**
 * The committed files in data/console/. The shapes are in ./schema.ts; `npm run check:console`
 * (run by the build) checks these files against them, so this module stays small enough for the browser.
 */

export type LocationCode = string;
/** A location whose price list the build reads: its currency and payment gateways. The prices come from the Console's published list (src/lib/prices.ts). */
export interface Location { code: LocationCode; currency: string; gateways: string[] }

/** The languages the site offers, English first. */
export const LANGUAGES: readonly Locale[] = languagesFile.languages as Locale[];

export const LOCATIONS: readonly Location[] = locationsFile.locations as Location[];
export const LOCATION_CODES: readonly LocationCode[] = LOCATIONS.map((l) => l.code);
/** The location whose list stands for every country with none of its own. */
export const DEFAULT_LOCATION: LocationCode = locationsFile.default;

export function locationFor(code: LocationCode): Location {
  const found = LOCATIONS.find((l) => l.code === code);
  if (!found) throw new Error(`Unknown location: ${code}`);
  return found;
}
