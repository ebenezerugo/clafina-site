import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { PricingContent } from '@/content/pricing';
import { areaName, boxText, cardText, counted, fittingPlan, rowName, sameOnAll, tableOf, type Writing } from '@/lib/plan-table';
import { parsePriceList, type PlanBox, type PlanRow } from '@/lib/prices';

const words = (l: string) => PricingContent.parse(JSON.parse(readFileSync(`content/${l}/pricing.json`, 'utf8')));
const en: Writing = { words: words('en'), lang: 'en', currency: 'USD' }, fr: Writing = { words: words('fr'), lang: 'fr', currency: 'EUR' };
const any = { included: 'any' }, no = { included: 'no' };
const some = (amount: number, more: object = {}) => ({ included: 'some', amount, ...more });
const base = { country: 'default', currency: 'USD', fallback: true, tax: null, version: 1 };
const plan = (code: string, limits: object, more: object = {}) => ({ code, name: code.toUpperCase(), fixed: { month: 100 }, limits, controls: [], ...more });
const row = (key: string, name: string, a: object, b: object, more: object = {}) => ({ key, name, kind: 'feature', held: false, plans: { a, b }, ...more });
const listOf = (table: unknown) => parsePriceList({ ...base, plans: [plan('a', { peoplePerPlace: 2, places: 1 }, { default: true }), plan('b', { peoplePerPlace: 10, places: 0 })], table })!;
const only = (r: Partial<PlanRow> = {}): PlanRow => ({ key: 'invoices', name: 'Quotations and invoices', kind: 'feature', held: false, unit: 'invoices', plans: {}, ...r });
const say = (box: PlanBox, r?: Partial<PlanRow>, w = en) => boxText(only(r), box, w);

describe('reading the table', () => {
  it('leaves out what does not read and keeps the prices', () => {
    const list = listOf([{ key: 'money', name: 'Money', rows: [row('books', 'Books', any, { included: 'maybe' }), row('Bad Key', 'x', any, any), { key: 'x' }] }, 'no', { key: 'empty', name: 'Empty', rows: [] }]);
    expect(list.plans).toHaveLength(2);
    expect(list.table).toEqual([{ key: 'money', name: 'Money', rows: [{ key: 'books', name: 'Books', kind: 'feature', held: false, plans: { a: any } }] }]);
    expect(listOf('nonsense').table).toEqual([]);
  });
  it('is made from the limits and controls of a list from before there was one', () => {
    const areas = tableOf(listOf(undefined));
    expect(areas.map((a) => a.key)).toEqual(['size', 'tools']);
    expect(areas[0]!.rows.map((r) => [rowName(r, en), r.plans.a, r.plans.b])).toEqual([['People in each place', some(2), some(10)], ['Places', some(1), any]]);
  });
});

describe('a box in words', () => {
  it('says yes, no, no limit or how much and how often', () => {
    expect(say({ included: 'any' })).toEqual({ text: 'Yes' });
    expect(say({ included: 'no' })).toEqual({ text: 'No' });
    expect(say({ included: 'any' }, { kind: 'limit' })).toEqual({ text: 'No limit' });
    expect(say({ included: 'some', amount: 1500, every: 'month' })).toEqual({ text: '1,500 invoices a month' });
    expect(say({ included: 'some', amount: 1, every: 'day' })).toEqual({ text: '1 a day' });
    expect(say({ included: 'some', amount: 3 }, { unit: 'wallets' })).toEqual({ text: 'Up to 3 wallets' });
    expect(say({ included: 'some', amount: 5 }, { kind: 'limit', unit: 'places' })).toEqual({ text: '5' });
  });
  it('says what more costs only when more is charged for', () => {
    const price = { minor: 250, per: 100 };
    expect(say({ included: 'some', amount: 20, every: 'month', then: 'charge', price }).more).toBe('then $2.50 for each 100 more');
    expect(say({ included: 'some', amount: 20, then: 'charge', price: { minor: 100, per: 1 } }).more).toBe('then $1 each');
    expect(say({ included: 'some', amount: 20, then: 'stop', price }).more).toBeUndefined();
  });
  it('is in the page’s language, naming a unit only where the row does not', () => {
    expect(say({ included: 'some', amount: 20, every: 'month' }, {}, fr)).toEqual({ text: '20 par mois' });
    expect(say({ included: 'some', amount: 50 }, { unit: 'GB' }, fr)).toEqual({ text: 'Jusqu\'à 50 Go' });
    expect(rowName(only(), fr)).toBe('Devis et factures');
  });
  it('uses the Console’s own name in English, and for a row it has no words for', () => {
    expect(rowName(only({ name: 'Invoices' }), en)).toBe('Invoices');
    expect(rowName(only({ key: 'new-thing', name: 'New thing' }), fr)).toBe('New thing');
    expect(areaName({ key: 'brand-new', name: 'Brand new', rows: [] }, fr)).toBe('Brand new');
  });
  it('counts in the singular and the plural', () => {
    expect([1, 13].map((n) => counted(en.words.compare.features, n, 'en'))).toEqual(['1 feature', '13 features']);
  });
});

describe('what a card says', () => {
  const card = (a: object, b: object) => { const l = listOf([{ key: 'money', name: 'Money', rows: [row('books', 'Books', any, any), row('wallets', 'Wallets', a, b, { unit: 'wallets' })] }]); return cardText(l.table, l.plans[1]!, l.plans[0], en); };
  it('names what the plan adds to the one before', () => {
    expect(card(no, any)).toEqual({ head: 'adds', lines: ['Wallets'] });
    expect(card(some(1), some(5))).toEqual({ head: 'adds', lines: ['Wallets: Up to 5 wallets'] });
    expect(card(some(10, { every: 'month' }), some(10, { every: 'day' }))).toMatchObject({ head: 'adds' });
    expect(card(any, any)).toEqual({ head: 'moreRoom', lines: [] });
  });
  it('never claims everything in a plan it does not cover', () => {
    expect(card(any, no)).toEqual({ head: 'includes', lines: ['Books'] });
    expect(card(any, some(5))).toEqual({ head: 'includes', lines: ['Books', 'Wallets: Up to 5 wallets'] });
  });
  it('gives the first plan its own first features', () => {
    const l = listOf([{ key: 'money', name: 'Money', rows: [row('tax', 'Tax', any, any), row('books', 'Books', any, any), row('sso', 'Single sign-on', no, any)] }]);
    expect(cardText(l.table, l.plans[0]!, undefined, en)).toEqual({ head: 'includes', lines: ['Books', 'Tax'] });
  });
});

it('is the same on every plan only when all have it on the same terms', () => {
  const same = (...rows: object[]) => { const l = listOf([{ key: 'money', name: 'Money', rows }]); return sameOnAll(l.table[0]!, l.plans); };
  expect(same(row('books', 'Books', any, any), row('wallets', 'Wallets', some(2), some(2)))).toBe(true);
  expect(same(row('books', 'Books', any, any), row('wallets', 'Wallets', some(2), some(3)))).toBe(false);
  expect(same(row('books', 'Books', no, no))).toBe(false);
});

describe('the plan suggested to a business', () => {
  const listed = (...plans: object[]) => parsePriceList({ ...base, plans })!.plans;
  const none = { fixed: null };
  // The list as it stood on 28 December: the default plan first, and the only one with a price.
  const waiting = listed(plan('standard', { peoplePerPlace: 10, places: 30 }, { default: true }), plan('basic', { peoplePerPlace: 5, places: 3 }, none),
    plan('enterprise', { peoplePerPlace: 0, places: 0 }, none), plan('professional', { peoplePerPlace: 25, places: 60 }, none), plan('one', { peoplePerPlace: 1, places: 1 }, none));
  const suggested = (plans: typeof waiting, places: number, people: number) => plans[fittingPlan(plans, places, people)]?.code;
  it('is the smallest that holds it, wherever it stands and with or without a price', () => {
    expect([[1, 1], [1, 2], [3, 15], [3, 18], [30, 300], [31, 31], [61, 1]].map(([p, n]) => suggested(waiting, p!, n!)))
      .toEqual(['one', 'basic', 'basic', 'standard', 'standard', 'professional', 'enterprise']);
  });
  it('is one with more room when that costs less', () => {
    const plans = listed(plan('small', { peoplePerPlace: 1, places: 1 }, { fixed: { month: 500 } }), plan('large', { peoplePerPlace: 9, places: 9 }, { fixed: { month: 300 } }));
    expect(suggested(plans, 1, 1)).toBe('large');
  });
  it('is none when no plan holds it', () => {
    const { plans } = listOf([]);
    expect(fittingPlan(plans, 1, 2)).toBe(0);
    expect(fittingPlan(plans, 3, 30)).toBe(1);
    expect(fittingPlan(plans, 3, 31)).toBe(-1);
    expect(fittingPlan([], 1, 1)).toBe(-1);
  });
  it('leaves the plans in the order the Console gives them', () => {
    expect(waiting.map((p) => p.code)).toEqual(['standard', 'basic', 'enterprise', 'professional', 'one']);
    expect(listed(plan('one', {}, none), plan('standard', {}, { default: true })).map((p) => p.code)).toEqual(['one', 'standard']);
  });
});

describe('people and places as totals, once a plan sells more of them', () => {
  const each = (per: string, included: number, month: number) => ({ code: per, name: per, per, when: 'term', included, bands: [{ upTo: 0, prices: { month, year: month * 10 } }] });
  const open = { peoplePerPlace: 0, places: 0 };
  const sells = (code: string, month: number, people: [number, number], places: [number, number]) => plan(code, open, { fixed: { month, year: month * 10 }, charges: [each('seats', ...people), each('places', ...places)] });
  const table = [{ key: 'size', name: 'Business size', rows: [
    { key: 'people', name: 'People in each place', kind: 'limit', held: false, plans: { free: some(1), small: any, middle: any, large: any, agreed: any } },
    { key: 'places', name: 'Places', kind: 'limit', held: false, plans: { free: some(1), small: any, middle: any, large: any, agreed: any } },
  ] }];
  const list = parsePriceList({ ...base, table, plans: [
    plan('free', { peoplePerPlace: 1, places: 1 }, { fixed: null, default: true }), sells('small', 1500, [2, 800], [1, 1200]), sells('middle', 20000, [10, 1800], [3, 5000]),
    sells('large', 45000, [25, 2000], [10, 6000]), plan('agreed', open, { fixed: null }),
  ] })!;
  it('says how many are included and what an extra one costs, not a limit in each place', () => {
    const [people, places] = tableOf(list)[0]!.rows;
    const says = (r: PlanRow, code: string) => boxText(r, r.plans[code]!, en);
    expect([rowName(people!, en), rowName(people!, fr)]).toEqual(['People', fr.words.areas.people]);
    expect(['free', 'small', 'large', 'agreed'].map((c) => says(people!, c))).toEqual([{ text: '1' }, { text: '2', more: 'then $8 a month each' }, { text: '25', more: 'then $20 a month each' }, { text: 'No limit' }]);
    expect(['free', 'middle'].map((c) => says(places!, c))).toEqual([{ text: '1' }, { text: '3', more: 'then $50 a month each' }]);
  });
  it('gives the extra price for the chosen term, and a month where the plan is not sold for it', () => {
    const more = (term: 'quarter' | 'year') => { const r = tableOf(list, term)[0]!.rows[0]!; return boxText(r, r.plans.small!, en).more; };
    expect([more('year'), more('quarter')]).toEqual(['then $80 a year each', 'then $8 a month each']);
  });
  it('suggests the plan whose people or places the business already fills, not the cheapest that takes a crowd', () => {
    expect([[1, 1], [1, 4], [2, 1], [1, 12], [3, 5], [1, 40], [10, 12]].map(([p, n]) => list.plans[fittingPlan(list.plans, p!, n!)]?.code))
      .toEqual(['free', 'small', 'small', 'middle', 'middle', 'large', 'large']);
  });
});
