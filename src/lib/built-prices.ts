import { SITE, fact } from '../config/site';
import { DEFAULT_LOCATION, LOCATIONS, type LocationCode } from '../console/data';
import { priceListAsk, readPriceList, type PriceList } from './prices';

/**
 * Each location's published list, read once per build from the API (every page and language shares the reads).
 * A location whose read fails is null; the page then shows the default list, or "See prices in the app".
 */
let lists: Promise<Record<LocationCode, PriceList | null>> | null = null;
const readBuiltLists = () => (lists ??= Promise.all(LOCATIONS.map(async ({ code }) => [code, await readPriceList(fact(SITE.apiUrl), priceListAsk(code))] as const))
  .then((entries) => Object.fromEntries(entries)));

/** What the pricing pages hand to the browser: the lists read at build, and where to read them again. */
export const priceSource = async () => ({ built: await readBuiltLists(), defaultCountry: DEFAULT_LOCATION, apiUrl: fact(SITE.apiUrl) ?? null });
