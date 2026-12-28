/**
 * What a plan charges, as staff define it in the Console: a fixed fee for the whole business and any number of charges
 * (each place, each person who signs in, a set-up fee, a leaving fee, or anything else Clafina counts). The site knows none
 * of them by name: what each is called, counts and costs comes with the plan. It runs in the browser, like src/lib/prices.ts.
 */
import type { PricingContent } from '../content/pricing';

export const TERMS = ['month', 'quarter', 'year'] as const;
export type Term = (typeof TERMS)[number];

/** The fee for the whole business for each term, in minor units of the list's currency, before tax. */
export interface FixedFee { month: number; quarter?: number; year?: number }
/** A price for each one up to `upTo`, counted from the first one charged; 0 is "and above". */
export interface ChargeBand { upTo: number; prices: Partial<Record<Term | 'once', number>> }
export interface PlanCharge {
  code: string; name: string;
  /** What is counted; empty is the whole business. */
  per: string;
  /** Charged every term, once at the start, or once on leaving. */
  when: 'term' | 'start' | 'leave';
  included: number;
  bands: ChargeBand[];
  /** A leaving fee only within so many months of starting; 0 is always. */
  withinMonths: number;
}
/** How big a business is, by what the site can ask a visitor. */
export interface Size { places: number; people: number }
/** The smallest business there is: every one has a place and a person. */
export const SMALLEST: Size = { places: 1, people: 1 };

const isObject = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
const isWhole = (v: unknown): v is number => typeof v === 'number' && Number.isSafeInteger(v) && v >= 0;

/** The charges checked field by field, or undefined when one does not read: a price without it would be wrong. */
export function parseCharges(v: unknown): PlanCharge[] | undefined {
  if (v === undefined || v === null) return [];
  if (!Array.isArray(v)) return undefined;
  const out: PlanCharge[] = [];
  for (const c of v) {
    if (!isObject(c) || typeof c.code !== 'string' || typeof c.name !== 'string' || !c.name || c.name.length > 200) return undefined;
    const when = (['term', 'start', 'leave'] as const).find((w) => w === c.when);
    if (!when || !Array.isArray(c.bands) || !c.bands.length) return undefined;
    const bands: ChargeBand[] = [];
    for (const b of c.bands) {
      if (!isObject(b) || !isWhole(b.upTo) || !isObject(b.prices) || !Object.values(b.prices).every(isWhole)) return undefined;
      bands.push({ upTo: b.upTo, prices: b.prices as ChargeBand['prices'] });
    }
    out.push({ code: c.code, name: c.name, per: typeof c.per === 'string' ? c.per : '', when, included: isWhole(c.included) ? c.included : 0, bands, withinMonths: isWhole(c.withinMonths) ? c.withinMonths : 0 });
  }
  return out;
}

/** What one charge comes to for a size: each one costs what its own band says, after the ones included. */
function chargeCost(c: PlanCharge, term: Term, size: Size): number {
  const have = c.per === '' ? 1 : c.per === 'places' ? size.places : c.per === 'seats' ? size.people : 0;
  let left = Math.max(0, have - c.included), from = 0, total = 0;
  for (const b of c.bands) {
    if (left <= 0) break;
    const here = b.upTo === 0 ? left : Math.min(left, b.upTo - from);
    total += here * (b.prices[term] ?? 0);
    left -= here;
    from = b.upTo;
  }
  return total;
}

/** What a term costs a business of a size: the fixed fee and every charge made each term. Null when not sold for the term. */
export function termCost(p: { fixed: FixedFee | null; charges: PlanCharge[] }, term: Term, size: Size): number | null {
  const fee = p.fixed?.[term];
  return fee === undefined ? null : p.charges.filter((c) => c.when === 'term').reduce((sum, c) => sum + chargeCost(c, term, size), fee);
}

/**
 * Which of places and people a starting price is only for one of: the words beside it say so ("for 1 place"). A charge
 * that includes more than one says nothing here, since the price covers them all and the list below says how many.
 */
export function sizedBy(charges: PlanCharge[]): 'places' | 'people' | 'both' | null {
  const by = (per: string) => charges.some((c) => c.when === 'term' && c.per === per && c.included <= 1);
  return by('places') ? (by('seats') ? 'both' : 'places') : by('seats') ? 'people' : null;
}

export interface PriceLine { name: string; price: string; notes: string[] }
/** How the page writes a line: its words, money, and a sentence that changes with a number. */
interface Writing { words: PricingContent['charges']; money: (minor: number) => string; counted: (words: { one: string; other: string }, n: number) => string }

/** A plan's whole price list for a term: the fixed fee, then each charge. Empty when there is only a fixed fee. */
export function priceLines(p: { fixed: FixedFee | null; charges: PlanCharge[] }, term: Term, w: Writing): PriceLine[] {
  if (!p.charges.length) return [];
  const c = w.words;
  const fee = p.fixed?.[term] ?? 0;
  const line = (x: PlanCharge): PriceLine => {
    const amount = (b: ChargeBand) => w.money(b.prices[x.when === 'term' ? term : 'once'] ?? 0);
    const first = amount(x.bands[0]!);
    const notes = [
      ...(x.per && x.included ? [w.counted(c.included, x.included)] : []),
      ...x.bands.slice(1).map((b, i) => w.counted(c.above, x.included + x.bands[i]!.upTo).replace('{amount}', amount(b))),
      ...(x.when === 'leave' ? [x.withinMonths ? w.counted(c.leavingWithin, x.withinMonths) : c.leaving] : []),
    ];
    return { name: x.name, price: x.when === 'term' ? c.each[term].replace('{amount}', first) : x.when === 'start' ? c.once.replace('{amount}', first) : first, notes };
  };
  return [...(fee > 0 ? [{ name: c.fixed, price: c.each[term].replace('{amount}', w.money(fee)), notes: [] }] : []), ...p.charges.map(line)];
}
