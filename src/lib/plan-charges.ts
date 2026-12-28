/**
 * What a plan charges, as staff define it in the Console: a fixed fee for the whole business and any number of charges
 * (each place, each person who signs in, a set-up fee, a leaving fee, or anything else Clafina counts). The site knows none
 * of them by name: what each is called, counts and costs comes with the plan. It runs in the browser, like src/lib/prices.ts.
 */
import type { PricingContent } from '../content/pricing';

export const TERMS = ['month', 'quarter', 'year'] as const;
export type Term = (typeof TERMS)[number];

/** The fee for the whole business for each term, in minor units of the list's currency, before tax. */
export interface FixedFee { month: number; quarter?: number; year?: number; /** Before a discount: shown crossed out, never charged. */ full?: FullPrices }
/** Prices before a discount, by what they are for. */
export type FullPrices = Partial<Record<Term | 'once', number>>;
/** A price for each one up to `upTo`, counted from the first one charged; 0 is "and above". */
export interface ChargeBand { upTo: number; prices: Partial<Record<Term | 'once', number>>; full?: FullPrices }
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

/** The full prices beside `prices`: those above the price paid. A full price is only shown, so one that does not read is left out. */
export function parseFull(v: unknown, prices: FullPrices): { full?: FullPrices } {
  if (!isObject(v)) return {};
  const full: FullPrices = {};
  for (const t of [...TERMS, 'once'] as const) { const n = v[t], paid = prices[t]; if (isWhole(n) && paid !== undefined && n > paid) full[t] = n; }
  return Object.keys(full).length ? { full } : {};
}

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
      const prices = b.prices as ChargeBand['prices'];
      bands.push({ upTo: b.upTo, prices, ...parseFull(b.full, prices) });
    }
    out.push({ code: c.code, name: c.name, per: typeof c.per === 'string' ? c.per : '', when, included: isWhole(c.included) ? c.included : 0, bands, withinMonths: isWhole(c.withinMonths) ? c.withinMonths : 0 });
  }
  return out;
}

/** What one charge comes to for a size: each one costs what its own band says, after the ones included. */
function chargeCost(c: PlanCharge, term: Term, size: Size, full: boolean): number {
  const have = c.per === '' ? 1 : c.per === 'places' ? size.places : c.per === 'seats' ? size.people : 0;
  let left = Math.max(0, have - c.included), from = 0, total = 0;
  for (const b of c.bands) {
    if (left <= 0) break;
    const here = b.upTo === 0 ? left : Math.min(left, b.upTo - from);
    total += here * ((full ? b.full?.[term] : undefined) ?? b.prices[term] ?? 0);
    left -= here;
    from = b.upTo;
  }
  return total;
}

/** What a term costs a business of a size: the fixed fee and every charge made each term, or what they were before a discount (`full`). Null when not sold for the term. */
export function termCost(p: { fixed: FixedFee | null; charges: PlanCharge[] }, term: Term, size: Size, full = false): number | null {
  const fee = p.fixed?.[term];
  if (fee === undefined) return null;
  return p.charges.filter((c) => c.when === 'term').reduce((sum, c) => sum + chargeCost(c, term, size, full), (full ? p.fixed?.full?.[term] : undefined) ?? fee);
}

/** One line of a card: its words, a small note under it, and the full price a discount comes off. */
export interface SizeLine { text: string; note?: string; full?: string }
/** What a plan holds for its price, and what more costs. */
export interface PlanSize { included: SizeLine[]; more: SizeLine[]; other: PriceLine[] }
export interface PriceLine { name: string; price: string; notes: string[]; full?: string }
interface Limits { places: number | null; peoplePerPlace: number | null }
/** How the page writes a line: its words, money, and a sentence that changes with a number. */
interface Writing { words: PricingContent['charges']; money: (minor: number) => string; counted: (words: { one: string; other: string }, n: number) => string }

/** The price of the one after the first `held`: its own band's. */
const bandAfter = (c: PlanCharge, held: number) => Math.max(0, c.bands.findIndex((b) => b.upTo === 0 || c.included + b.upTo > held));

/**
 * A plan's price in the words a buyer uses: what it already covers, then what each one more costs and how far that goes.
 * The price shown is for the smallest business, so it always covers one place and one person, whether or not staff
 * counted the first as included. Charges the site cannot ask about, and one-off fees, are listed by the name staff gave.
 */
export function planSize(p: { charges: PlanCharge[]; limits: Limits }, term: Term, w: Writing): PlanSize {
  const c = w.words;
  const each = (b: ChargeBand, when: PlanCharge['when'] = 'term') => {
    const amount = w.money(b.prices[when === 'term' ? term : 'once'] ?? 0);
    return when === 'term' ? c.each[term].replace('{amount}', amount) : when === 'start' ? c.once.replace('{amount}', amount) : amount;
  };
  const before = (b: ChargeBand, when: PlanCharge['when'] = 'term') => { const n = b.full?.[when === 'term' ? term : 'once']; return n === undefined ? {} : { full: w.money(n) }; };
  const above = (x: PlanCharge, from: number) => x.bands.slice(from + 1).map((b, i) => w.counted(c.above, x.included + x.bands[from + i]!.upTo).replace('{amount}', w.money(b.prices[x.when === 'term' ? term : 'once'] ?? 0)));
  const included: SizeLine[] = [], more: SizeLine[] = [];
  const kinds = [
    { per: 'seats', most: p.limits.peoplePerPlace, all: p.limits.peoplePerPlace !== null && p.limits.places !== null ? p.limits.peoplePerPlace * p.limits.places : null, words: c.people },
    { per: 'places', most: p.limits.places, all: p.limits.places, words: c.places },
  ];
  for (const { per, most, all, words } of kinds) {
    const x = p.charges.find((y) => y.when === 'term' && y.per === per);
    const held = x ? Math.max(1, x.included) : 0;
    if (!x) { included.push({ text: most === null ? words.any : w.counted(words.upTo, most) }); continue; }
    included.push({ text: w.counted(words.covered, all === null ? held : Math.min(held, all)) });
    if (all !== null && all <= held) continue;
    const from = bandAfter(x, held);
    const notes = [...above(x, from), ...(most === null ? [] : [w.counted(words.limit, most)])];
    more.push({ text: words.extra.replace('{price}', each(x.bands[from]!)), ...(notes.length ? { note: notes.join(' · ') } : {}), ...before(x.bands[from]!) });
  }
  const other = p.charges.filter((x) => x.when !== 'term' || (x.per !== 'seats' && x.per !== 'places')).map((x): PriceLine => ({
    name: x.name, price: each(x.bands[0]!, x.when), ...before(x.bands[0]!, x.when),
    notes: [
      ...(x.per && x.included ? [w.counted(c.included, x.included)] : []), ...above(x, 0),
      ...(x.when === 'leave' ? [x.withinMonths ? w.counted(c.leavingWithin, x.withinMonths) : c.leaving] : []),
    ],
  }));
  return { included, more, other };
}
