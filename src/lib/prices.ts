/**
 * The plans the site shows, with their prices and conditions, read from the Console's published price list for a country, as the API serves
 * its copy: `GET <api>/api/v1/reference/countries/{CC}/prices` (no sign-in, this site's origin allowed, cached a minute; the
 * Console itself is never on the internet). The page reads each country's
 * list at build, and the visitor's browser reads their country's list again, so a price saved in the Console shows
 * without a rebuild. Nothing here ever throws: a list that cannot be read is `null`, and the page falls back.
 *
 * This module runs in the browser too, so it depends on nothing but src/config/plans.ts and src/lib/plan-charges.ts.
 */
import { CONTROLS, isPlanCode, type PlanControl } from '../config/plans';
import { parseCharges, parseFull, SMALLEST, TERMS, termCost, type FixedFee, type PlanCharge, type Size, type Term } from './plan-charges';

export { TERMS, type Term };
/** How many months each term covers. */
export const TERM_MONTHS: Readonly<Record<Term, number>> = { month: 1, quarter: 3, year: 12 };
export const isTerm = (v: unknown): v is Term => typeof v === 'string' && (TERMS as readonly string[]).includes(v);

/** What a plan allows; `null` is no limit. */
export interface PlanLimits { peoplePerPlace: number | null; places: number | null; signIns: number | null }
export interface ListedPlan {
  code: string; name: string; description: string; 
  /** The fixed fee for the whole business; null when the plan has no price here. */
  fixed: FixedFee | null;
  /** What it charges beside that. */
  charges: PlanCharge[];
  /** The plan every business starts on. */
  default: boolean;
  /** Days of free trial the plan starts with; 0 is none. */
  trialDays: number;
  limits: PlanLimits;
  controls: PlanControl[];
}
export interface Tax { label: string; ratePercent: number; inclusive: boolean }
export type Every = 'day' | 'week' | 'month' | 'quarter' | 'year';
/** What a plan includes of one row: nothing, all of it, or an amount (which may start again every so often). */
export interface PlanBox {
  included: 'no' | 'any' | 'some'; amount?: number; every?: Every;
  /** Past the amount: a reminder, a charge (`price`, for each `per` more), or adding more waits. */
  then?: 'remind' | 'charge' | 'stop'; price?: { minor: number; per: number; /** The term it pays for, where it is a plan's own charge: worked out here, never sent. */ term?: Term };
}
/** One row of the comparison. `unit` is the word for many of what it counts; `held` is a thing a business has at once. */
export interface PlanRow { key: string; name: string; kind: 'limit' | 'feature' | 'credits'; unit?: string; held: boolean; plans: Record<string, PlanBox>; /** Counted for the whole business, not for each place: worked out here, never sent. */ total?: boolean }
export interface PlanArea { key: string; name: string; rows: PlanRow[] }
export interface PriceList {
  country: string;
  currency: string;
  /** The default plan first, then the priced ones in the Console's order, then those with no price here. */
  plans: ListedPlan[];
  tax: Tax | null;
  /** The plans compared, as staff laid it out in the Console; empty in a list from before there was one. */
  table: PlanArea[];
  /** True when the country has no list of its own and this is the default list. */
  fallback: boolean;
  version: number;
}

/**
 * What the site asks the Console for: a country's own list, or for anything that is no country (`global`, or a
 * visitor whose country is not known) ZZ, a code ISO keeps for private use that no country will ever have, so the Console
 * answers with its default list (`fallback: true`).
 */
export const DEFAULT_LIST_ASK = 'ZZ';
export const priceListAsk = (location: string): string => (/^[a-z]{2}$/i.test(location) ? location.toUpperCase() : DEFAULT_LIST_ASK);

const isObject = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
const isAmount = (v: unknown): v is number => typeof v === 'number' && Number.isSafeInteger(v) && v >= 0;
const isText = (v: unknown, max = 200): v is string => typeof v === 'string' && v.length <= max;

function parseFixed(v: unknown): FixedFee | null | undefined {
  if (v === null) return null;
  if (!isObject(v) || !isAmount(v.month)) return undefined;
  const out: FixedFee = { month: v.month };
  for (const t of ['quarter', 'year'] as const) {
    if (v[t] === undefined || v[t] === null) continue;
    if (!isAmount(v[t])) return undefined;
    out[t] = v[t];
  }
  return { ...out, ...parseFull(v.full, { month: out.month, quarter: out.quarter, year: out.year }) };
}

function parseTax(v: unknown): Tax | null | undefined {
  if (v === null || v === undefined) return null;
  if (!isObject(v) || !isText(v.label, 40) || !v.label.trim() || typeof v.inclusive !== 'boolean') return undefined;
  const rate = v.ratePercent;
  if (typeof rate !== 'number' || !Number.isFinite(rate) || rate < 0 || rate > 100) return undefined;
  return { label: v.label.trim(), ratePercent: rate, inclusive: v.inclusive };
}

const countOrNone = (v: unknown): number => (typeof v === 'number' && Number.isSafeInteger(v) && v > 0 ? v : 0);

/** A plan's conditions. What a list does not say (one published before plans carried them) limits nothing. */
function parseConditions(p: Record<string, unknown>): Pick<ListedPlan, 'default' | 'trialDays' | 'limits' | 'controls'> {
  const limits = isObject(p.limits) ? p.limits : {};
  const limit = (v: unknown) => countOrNone(v) || null;
  const included = p.controls;
  return {
    default: p.default === true,
    trialDays: countOrNone(p.trialDays),
    limits: { peoplePerPlace: limit(limits.peoplePerPlace), places: limit(limits.places), signIns: limit(limits.signIns) },
    controls: Array.isArray(included) ? CONTROLS.filter((c) => included.includes(c)) : [...CONTROLS],
  };
}

const oneOf = <T extends string>(v: unknown, of: readonly T[]): T | undefined => of.find((x) => x === v);
function parseBox(v: unknown): PlanBox | null {
  if (!isObject(v)) return null;
  const included = oneOf(v.included, ['no', 'any', 'some']);
  if (!included) return null;
  if (included !== 'some') return { included };
  if (!isAmount(v.amount) || v.amount < 1) return null;
  const every = oneOf(v.every, ['day', 'week', 'month', 'quarter', 'year']), then = oneOf(v.then, ['remind', 'charge', 'stop']);
  const price = isObject(v.price) && isAmount(v.price.minor) && isAmount(v.price.per) && v.price.per > 0 ? { minor: v.price.minor, per: v.price.per } : undefined;
  return { included, amount: v.amount, ...(every && { every }), ...(then && { then }), ...(price && { price }) };
}

/** The comparison table. A row that does not read is left out, and never costs the page its prices. */
function parseTable(v: unknown): PlanArea[] {
  const isKey = (k: unknown): k is string => typeof k === 'string' && /^[a-z][a-z0-9-]{0,63}$/.test(k);
  return (Array.isArray(v) ? v : []).flatMap((a: unknown) => {
    if (!isObject(a) || !isKey(a.key) || !isText(a.name) || !Array.isArray(a.rows)) return [];
    const rows = a.rows.flatMap((r: unknown): PlanRow[] => {
      if (!isObject(r) || !isKey(r.key) || !isText(r.name) || !isObject(r.plans)) return [];
      const kind = oneOf(r.kind, ['limit', 'feature', 'credits']);
      if (!kind) return [];
      const plans = Object.entries(r.plans).flatMap(([code, said]) => { const box = isPlanCode(code) ? parseBox(said) : null; return box ? [[code, box] as const] : []; });
      return [{ key: r.key, name: r.name, kind, ...(isText(r.unit, 40) && r.unit && { unit: r.unit }), held: r.held === true, plans: Object.fromEntries(plans) }];
    });
    return rows.length ? [{ key: a.key, name: a.name, rows }] : [];
  });
}

/** The Console's answer checked field by field: the list, or null when anything in it is not as published. The plans stand in the order it gives them. */
export function parsePriceList(json: unknown): PriceList | null {
  if (!isObject(json) || !isText(json.country, 16) || !isText(json.currency) || !/^[A-Z]{3}$/.test(json.currency)) return null;
  if (!Array.isArray(json.plans) || typeof json.fallback !== 'boolean') return null;
  const tax = parseTax(json.tax);
  if (tax === undefined) return null;
  const plans: ListedPlan[] = [];
  for (const p of json.plans) {
    if (!isObject(p) || !isText(p.code, 32) || !isPlanCode(p.code) || !isText(p.name)) return null;
    // An API from before plans had charges sends its one price as `perPlace`.
    const fixed = parseFixed(p.fixed === undefined ? p.perPlace : p.fixed), charges = parseCharges(p.charges);
    if (fixed === undefined || !charges) return null;
    plans.push({ code: p.code, name: p.name, description: isText(p.description, 500) ? p.description : '', fixed, charges, ...parseConditions(p) });
  }
  const version = typeof json.version === 'number' && Number.isSafeInteger(json.version) ? json.version : 0;
  return { country: json.country, currency: json.currency, plans, tax, table: parseTable(json.table), fallback: json.fallback, version };
}

/**
 * Reads one country's list. `base` is the API's public address (SITE.apiUrl), ending in "/". Any failure
 * (no address, a network error, a slow answer, a status other than 200, a body that is not a list) is null.
 */
export async function readPriceList(base: string | null | undefined, ask: string, timeoutMs = 5000): Promise<PriceList | null> {
  if (!base || !/^[A-Z]{2}$/.test(ask)) return null;
  const API_BASE = base.endsWith('/') ? base : `${base}/`;
  try {
    const res = await fetch(`${API_BASE}api/v1/reference/countries/${ask}/prices`, { headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(timeoutMs) });
    if (!res.ok) return null;
    return parsePriceList(await res.json());
  } catch {
    return null;
  }
}

/**
 * The list to show for a country. The newest read wins (a `fallback: true` answer is the Console's default list, shown
 * as it is). When the read failed, the copy read at build for that country, else the default list read at build.
 * Null only when there is no list at all: the page then names no plan and says "See prices in the app".
 */
export function chooseList(read: PriceList | null | undefined, built: PriceList | null | undefined, builtDefault: PriceList | null | undefined): PriceList | null {
  return read ?? built ?? builtDefault ?? null;
}

/** True when a plan offers a term: it is sold for it, and something is paid. Month is the term every priced plan has. */
export function offersTerm(plan: Pick<ListedPlan, 'fixed' | 'charges'>, term: Term): boolean {
  return plan.fixed?.[term] !== undefined && (plan.fixed.month > 0 || plan.charges.some((c) => c.when === 'term'));
}

/** The terms the switch offers: month whenever the list has a paid plan, quarter and year only where some plan is priced for them. */
export function termsOffered(list: PriceList | null): Term[] {
  if (!list) return [];
  return TERMS.filter((t) => list.plans.some((p) => offersTerm(p, t)));
}

/** How much less a term costs than its months one by one, as a share: the smallest of the plans sold for it, so it holds for each. 0 is no saving. */
export function termSaving(list: PriceList | null, term: Term): number {
  const shares = (list?.plans ?? []).filter((p) => offersTerm(p, term)).map((p) => {
    const price = planPrice(p, term);
    return price.kind === 'priced' && price.saving !== null ? price.saving / (price.saving + price.total) : 0;
  });
  return shares.length ? Math.min(...shares) : 0;
}

export type PlanPrice =
  | { kind: 'sales' }
  | { kind: 'free' }
  | { kind: 'priced'; term: Term; /** For the whole term. */ total: number; /** The term before the discount, when there is one. */ full: number | null; saving: number | null };

/**
 * What one plan costs a business of a size for the chosen term; the smallest business when none is given. The default plan
 * needs no price: every business starts on it. Another plan with no price here is sold through sales. A plan that does not
 * offer the chosen term shows its monthly price. `saving` is what a quarter or a year costs less than its months
 * one by one, only when it does: never a fixed "two months free".
 */
export function planPrice(plan: ListedPlan, term: Term, size: Size = SMALLEST): PlanPrice {
  const month = termCost(plan, 'month', size);
  if (month === null) return { kind: plan.default ? 'free' : 'sales' };
  const shown: Term = offersTerm(plan, term) ? term : 'month';
  const total = termCost(plan, shown, size)!;
  if (total === 0 && !plan.charges.some((c) => c.when === 'start')) return { kind: 'free' };
  const saving = month * TERM_MONTHS[shown] > total ? month * TERM_MONTHS[shown] - total : null;
  const full = termCost(plan, shown, size, true)!;
  return { kind: 'priced', term: shown, total, full: full > total ? full : null, saving };
}

/** The digits a currency's minor unit has (2 for NGN and USD, 0 for JPY). */
export function minorDigits(currency: string): number {
  try {
    return new Intl.NumberFormat('en', { style: 'currency', currency }).resolvedOptions().maximumFractionDigits ?? 2;
  } catch {
    return 2;
  }
}

/** An amount in minor units as money: whole when it is whole (₦25,000), else to the minor unit (₦8,333.33). */
export function formatMoney(minor: number, currency: string, lang: string): string {
  const digits = minorDigits(currency);
  const major = minor / 10 ** digits;
  const whole = Math.abs(major - Math.round(major)) < 1e-9;
  const fraction = whole ? 0 : digits;
  try {
    return new Intl.NumberFormat(lang, { style: 'currency', currency, currencyDisplay: 'narrowSymbol', minimumFractionDigits: fraction, maximumFractionDigits: fraction }).format(major);
  } catch {
    return `${currency} ${major.toFixed(fraction)}`;
  }
}

/**
 * The tax line beside the prices ("+ VAT 7.5%"), or null when the country has no tax. `added` and `included` are the
 * page's wording with `{label}` and `{rate}`.
 */
export function taxLine(tax: Tax | null | undefined, lang: string, words: { added: string; included: string }): string | null {
  if (!tax) return null;
  const rate = new Intl.NumberFormat(lang, { style: 'percent', maximumFractionDigits: 2 }).format(tax.ratePercent / 100);
  return (tax.inclusive ? words.included : words.added).replace('{label}', tax.label).replace('{rate}', rate);
}
