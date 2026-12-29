import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  DEFAULT_LIST_ASK, chooseList, formatMoney, offersTerm, parsePriceList, planPrice, priceListAsk, readPriceList, taxLine, termSaving, termsOffered,
  type PriceList,
} from '@/lib/prices';

/** A list as the API serves it (GET /api/v1/reference/countries/NG/prices), amounts in kobo. */
const ng = {
  country: 'NG',
  currency: 'NGN',
  plans: [
    { code: 'free', name: 'Free', description: '', fixed: { month: 0 } },
    { code: 'starter', name: 'Starter', description: '', fixed: { month: 1_000_000 } },
    { code: 'growth', name: 'Growth', description: '', fixed: { month: 2_500_000, quarter: 7_000_000, year: 25_000_000 } },
    { code: 'business', name: 'Business', description: '', fixed: { month: 6_000_000, year: 72_000_000 } },
    { code: 'enterprise', name: 'Enterprise', description: '', fixed: null },
  ],
  tax: { label: 'VAT', ratePercent: 7.5, inclusive: false },
  publishedAt: '2026-12-11T10:00:00Z',
  version: 4,
  fallback: false,
};
const list = (over: object = {}): PriceList => parsePriceList({ ...ng, ...over })!;
const plan = (code: string) => list().plans.find((p) => p.code === code)!;
const fallbackList = list({ country: 'default', currency: 'USD', tax: null, fallback: true });

describe('reading a price list', () => {
  afterEach(() => { vi.unstubAllGlobals(); });

  it('asks the Console for the country, with a time limit', async () => {
    const fetch = vi.fn(async () => new Response(JSON.stringify(ng), { status: 200 }));
    vi.stubGlobal('fetch', fetch);
    const got = await readPriceList('https://api.example/', 'NG');
    expect(got?.currency).toBe('NGN');
    expect(got?.plans.map((p) => p.code)).toEqual(['free', 'starter', 'growth', 'business', 'enterprise']);
    const [url, init] = fetch.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe('https://api.example/api/v1/reference/countries/NG/prices');
    expect(init.signal).toBeInstanceOf(AbortSignal);
  });
  it('adds the missing slash to the address', async () => {
    const fetch = vi.fn(async () => new Response(JSON.stringify(ng)));
    vi.stubGlobal('fetch', fetch);
    await readPriceList('https://api.example', 'NG');
    expect((fetch.mock.calls[0] as unknown as [string])[0]).toBe('https://api.example/api/v1/reference/countries/NG/prices');
  });
  it('is null on a failed read, a bad status or a body that is not a list, and never throws', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => { throw new TypeError('network'); }));
    expect(await readPriceList('https://api.example/', 'NG')).toBeNull();
    vi.stubGlobal('fetch', vi.fn(async () => new Response('busy', { status: 503 })));
    expect(await readPriceList('https://api.example/', 'NG')).toBeNull();
    vi.stubGlobal('fetch', vi.fn(async () => new Response('<html>')));
    expect(await readPriceList('https://api.example/', 'NG')).toBeNull();
    vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({ ...ng, currency: 'naira' }))));
    expect(await readPriceList('https://api.example/', 'NG')).toBeNull();
  });
  it('asks nothing without an address or with a code that is not two capital letters', async () => {
    const fetch = vi.fn();
    vi.stubGlobal('fetch', fetch);
    expect(await readPriceList(null, 'NG')).toBeNull();
    expect(await readPriceList('https://api.example/', 'ng')).toBeNull();
    expect(await readPriceList('https://api.example/', '../x')).toBeNull();
    expect(fetch).not.toHaveBeenCalled();
  });
  it('asks for the country of a country location, and ZZ (the default list) for global', () => {
    expect(priceListAsk('ng')).toBe('NG');
    expect(priceListAsk('global')).toBe(DEFAULT_LIST_ASK);
    expect(DEFAULT_LIST_ASK).toBe('ZZ');
  });
  it('reads a list from before plans had charges, and refuses one with a charge that does not read', () => {
    const old = parsePriceList({ ...ng, plans: [{ code: 'growth', name: 'G', perPlace: { month: 5 } }] })!;
    expect(old.plans[0]).toMatchObject({ fixed: { month: 5 }, charges: [] });
    const withCharge = (charge: object) => parsePriceList({ ...ng, plans: [{ code: 'growth', name: 'G', fixed: { month: 5 }, charges: [charge] }] });
    const good = { code: 'x', name: 'X', when: 'term', bands: [{ upTo: 0, prices: { month: 1 } }] };
    expect(withCharge(good)?.plans[0]!.charges).toHaveLength(1);
    for (const bad of [{ when: 'sometimes' }, { bands: [] }, { name: '' }, { bands: [{ upTo: 0, prices: { month: -1 } }] }]) expect(withCharge({ ...good, ...bad })).toBeNull();
  });
  it('refuses a list with a malformed plan, amount or tax', () => {
    expect(parsePriceList({ ...ng, plans: [{ code: 'Growth', name: 'G', fixed: { month: 1 } }] })).toBeNull();
    expect(parsePriceList({ ...ng, plans: [{ code: 'growth', name: 'G', fixed: { month: -1 } }] })).toBeNull();
    expect(parsePriceList({ ...ng, plans: [{ code: 'growth', name: 'G', fixed: { month: 1, year: 1.5 } }] })).toBeNull();
    expect(parsePriceList({ ...ng, tax: { label: 'VAT', ratePercent: '7.5', inclusive: false } })).toBeNull();
    expect(parsePriceList({ ...ng, fallback: 'no' })).toBeNull();
    expect(parsePriceList(null)).toBeNull();
  });
});

describe('the fallback', () => {
  it('shows a fresh read, even the default list when the Console answers with fallback', () => {
    const built = list();
    expect(chooseList(list({ version: 5 }), built, fallbackList)?.version).toBe(5);
    expect(chooseList(fallbackList, built, null)?.fallback).toBe(true);
  });
  it('keeps the list read at build when the browser read fails, else the default list', () => {
    const built = list();
    expect(chooseList(null, built, fallbackList)).toBe(built);
    expect(chooseList(undefined, null, fallbackList)).toBe(fallbackList);
  });
  it('is null with no list at all: the page then names no plan', () => {
    expect(chooseList(null, null, null)).toBeNull();
  });
});

describe('the plans as the Console set them up', () => {
  const custom = list({
    plans: [
      { code: 'group', name: 'Group', fixed: null },
      { code: 'team-10', name: 'Team of ten', fixed: { month: 100 }, trialDays: 14, limits: { peoplePerPlace: 10, places: 0, signIns: 2 }, controls: ['sso', 'approvals', 'unknown'] },
      { code: 'solo', name: 'Solo', description: 'To begin', fixed: null, default: true, controls: [] },
    ],
  });
  it('keeps the order the Console gives, whichever is the default or has a price', () => {
    expect(custom.plans.map((p) => p.code)).toEqual(['group', 'team-10', 'solo']);
  });
  it('reads the trial, limits (0 is none) and included controls', () => {
    expect(custom.plans[1]!).toMatchObject({ trialDays: 14, limits: { peoplePerPlace: 10, places: null, signIns: 2 }, controls: ['approvals', 'sso'] });
    expect(custom.plans[2]!.controls).toEqual([]);
  });
  it('reads a list from before plans carried conditions as limiting nothing', () => {
    expect(plan('growth')).toMatchObject({ default: false, trialDays: 0, limits: { peoplePerPlace: null, places: null, signIns: null }, controls: ['approvals', 'api', 'sso', 'multi-company'] });
  });
  it('is free on the default plan, through sales on another with no price', () => {
    expect(custom.plans.map((p) => planPrice(p, 'month').kind)).toEqual(['sales', 'priced', 'free']);
  });
});

describe('the terms offered', () => {
  it('offers a term only where a plan has a price for it', () => {
    expect(termsOffered(list())).toEqual(['month', 'quarter', 'year']);
    const monthOnly = list({ plans: ng.plans.map((p) => (p.fixed ? { ...p, fixed: { month: p.fixed.month } } : p)) });
    expect(termsOffered(monthOnly)).toEqual(['month']);
    const noQuarter = list({ plans: ng.plans.filter((p) => p.code !== 'growth') });
    expect(termsOffered(noQuarter)).toEqual(['month', 'year']);
    expect(termsOffered(null)).toEqual([]);
  });
  it('never offers a term on Free or an unpriced plan', () => {
    expect(offersTerm({ fixed: { month: 0, year: 0 }, charges: [] }, 'year')).toBe(false);
    expect(offersTerm({ fixed: null, charges: [] }, 'month')).toBe(false);
  });
  it('shows a plan that lacks the chosen term at its monthly price, as a month', () => {
    const p = planPrice(plan('starter'), 'year');
    expect(p).toMatchObject({ kind: 'priced', term: 'month', total: 1_000_000 });
  });
  it('shows the price of the whole term', () => {
    expect(planPrice(plan('growth'), 'quarter')).toMatchObject({ kind: 'priced', term: 'quarter', total: 7_000_000 });
  });
});

describe('the saving for paying longer', () => {
  it('is what the term costs less than its months one by one, and nothing on a month', () => {
    expect(planPrice(plan('growth'), 'quarter')).toMatchObject({ saving: 500_000 });
    expect(planPrice(plan('growth'), 'year')).toMatchObject({ saving: 5_000_000 });
    expect(planPrice(plan('growth'), 'month')).toMatchObject({ saving: null });
    expect(planPrice(plan('business'), 'year')).toMatchObject({ saving: null });
  });
  it('beside the switch, is only what every plan sold for that term gives', () => {
    const growth = list({ plans: ng.plans.filter((p) => p.code !== 'business') });
    expect(termSaving(growth, 'year')).toBeCloseTo(1 / 6);
    expect(termSaving(list(), 'year')).toBe(0);
    expect(termSaving(growth, 'month')).toBe(0);
    expect(termSaving(null, 'year')).toBe(0);
  });
  it('crosses out the full price of the same term', () => {
    const p = { ...plan('growth'), fixed: { month: 2_500_000, year: 25_000_000, full: { month: 7_000_000, year: 84_000_000 } } };
    expect(planPrice(p, 'year')).toMatchObject({ total: 25_000_000, full: 84_000_000 });
  });
});

describe('the tax line', () => {
  const words = { added: '+ {label} {rate}', included: '{label} {rate} included' };
  it('reads "+ VAT 7.5%" when the list has tax on top', () => {
    expect(taxLine(list().tax, 'en', words)).toBe('+ VAT 7.5%');
  });
  it('says the tax is included when the list says so', () => {
    expect(taxLine({ label: 'GST', ratePercent: 10, inclusive: true }, 'en', words)).toBe('GST 10% included');
  });
  it('is absent when the country has no tax', () => {
    expect(taxLine(null, 'en', words)).toBeNull();
    expect(taxLine(fallbackList.tax, 'en', words)).toBeNull();
  });
});

describe('money', () => {
  it('writes minor units as whole money when whole, else to the minor unit', () => {
    expect(formatMoney(2_500_000, 'NGN', 'en')).toBe('₦25,000');
    expect(formatMoney(7_000_000 / 3, 'NGN', 'en')).toBe('₦23,333.33');
    expect(formatMoney(2900, 'USD', 'en')).toBe('$29');
  });
});
