import { z } from 'zod';
import { PageMeta } from './schema';

/** Words that change with a number: `{n}` is the number. */
const Counted = z.object({ one: z.string(), other: z.string().includes('{n}') });
const withN = z.string().includes('{n}');

/** `covered`: how many the price holds. `upTo`: when none is charged for. `any`: no limit. `extra`: `{price}` for one more, and `limit` how far that goes. */
const SizeWords = z.object({ covered: Counted, upTo: Counted, any: z.string(), extra: z.string().includes('{price}'), limit: Counted });

export const PricingContent = z.object({
  meta: PageMeta,
  hero: z.object({ title: z.string(), lede: z.string() }),
  /** The size a visitor gives, and which plan it fits. `{plan}` and `{amount}` are filled in. */
  fit: z.object({
    title: z.string(), places: z.string(), people: z.string(),
    fewerPlaces: z.string(), morePlaces: z.string(), fewerPeople: z.string(), morePeople: z.string(),
    free: z.string().includes('{plan}'), priced: z.string().includes('{plan}').includes('{amount}'), sales: z.string().includes('{plan}'), none: z.string(),
  }),
  /** Beside a price: a month, and who the starting price is for when places or people change it. */
  perMonth: z.string(),
  /** Read out before a price that is shown crossed out, beside a discounted one. */
  fullPrice: z.string(),
  free: z.string(), freeNote: z.string(), talkToUs: z.string(), salesNote: z.string(),
  /** Shown in place of a price when the page could not read one from the Console. */
  noPrices: z.string(),
  /** A plan's button: one that costs nothing, one with a trial, another, one with no price here. */
  cta: z.object({ free: z.string(), trial: Counted, start: z.string().includes('{plan}'), sales: z.string() }),
  /** The term switch, and the line under a price billed by quarter or year. `{total}` is the term's price. */
  terms: z.object({ label: z.string(), month: z.string(), quarter: z.string(), year: z.string() }),
  billed: z.object({ month: z.string(), quarter: z.string(), year: z.string() }),
  /** `{amount}`: the yearly saving against twelve months, only when the prices give one. */
  yearlySaving: z.string(),
  /** The lines a price is made of. The names of the charges are the Console's; `{amount}` and `{n}` are filled in. */
  charges: z.object({
    label: z.string(),
    /** Over what the price already holds, and over what one more costs. */
    inPrice: z.string(), more: z.string(), people: SizeWords, places: SizeWords,
    each: z.object({ month: z.string().includes('{amount}'), quarter: z.string().includes('{amount}'), year: z.string().includes('{amount}') }),
    once: z.string().includes('{amount}'),
    included: Counted, above: z.object({ one: withN.includes('{amount}'), other: withN.includes('{amount}') }),
    leaving: z.string(), leavingWithin: Counted,
  }),
  /** The country's tax beside the prices: `{label}` (VAT) and `{rate}` (7.5%). */
  tax: z.object({ added: z.string(), included: z.string() }),
  cards: z.object({ label: z.string(), earlier: z.string(), more: z.string(), show: z.string().includes('{plan}'), fits: z.string(), includes: z.string(), adds: z.string().includes('{plan}'), moreRoom: z.string().includes('{plan}') }),
  compare: z.object({
    title: z.string(), pick: z.string(), feature: z.string(),
    features: Counted, limits: Counted, same: z.string(), differs: z.string(),
    yes: z.string(), no: z.string(), noLimit: z.string(), upTo: withN,
    every: z.object({ day: withN, week: withN, month: withN, quarter: withN, year: withN }),
    extraEach: z.string().includes('{amount}'), extraPer: withN.includes('{amount}'),
  }),
  /** The Console's areas and rows by their key. One the Console adds later shows under its own name until it has words here. */
  areas: z.record(z.string(), z.string()),
  rows: z.record(z.string(), z.string()),
  /** What a row counts, only where the row's name does not say it (file storage in GB, meetings in minutes). */
  units: z.record(z.string(), z.string()),
  faqTitle: z.string(),
  faq: z.array(z.object({ q: z.string(), a: z.string() })),
  end: z.object({ title: z.string(), body: z.string() }),
});
export type PricingContent = z.infer<typeof PricingContent>;

export const CompareContent = z.object({ meta: PageMeta, title: z.string(), lede: z.string() });
