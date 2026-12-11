import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  DEFAULT_LIST_ASK, chooseList, formatMoney, offersTerm, parsePriceList, planPrice, priceListAsk, readPriceList, taxLine, termsOffered, yearlySaving,
  type PriceList,
} from '@/lib/prices';

/** A list as the Console publishes it (GET /api/v1/public/prices/NG), amounts in kobo. */
const ng = {
  country: 'NG',
  currency: 'NGN',
  plans: [
    { code: 'free', name: 'Free', description: '', perPlace: { month: 0 } },
    { code: 'starter', name: 'Starter', description: '', perPlace: { month: 1_000_000 } },
    { code: 'growth', name: 'Growth', description: '', perPlace: { month: 2_500_000, quarter: 7_000_000, year: 25_000_000 } },
    { code: 'business', name: 'Business', description: '', perPlace: { month: 6_000_000, year: 72_000_000 } },
    { code: 'enterprise', name: 'Enterprise', description: '', perPlace: null },
  ],
  tax: { label: 'VAT', ratePercent: 7.5, inclusive: false },
  publishedAt: '2026-12-11T10:00:00Z',
  version: 4,
  fallback: false,
};
const list = (over: object = {}): PriceList => parsePriceList({ ...ng, ...over })!;
const fallbackList = list({ country: 'default', currency: 'USD', tax: null, fallback: true });

describe('reading a price list', () => {
  afterEach(() => { vi.unstubAllGlobals(); });

  it('asks the Console for the country, with a time limit', async () => {
    const fetch = vi.fn(async () => new Response(JSON.stringify(ng), { status: 200 }));
    vi.stubGlobal('fetch', fetch);
    const got = await readPriceList('https://console.example/', 'NG');
    expect(got?.currency).toBe('NGN');
    expect(got?.plans.map((p) => p.code)).toEqual(['free', 'starter', 'growth', 'business', 'enterprise']);
    const [url, init] = fetch.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe('https://console.example/api/v1/public/prices/NG');
    expect(init.signal).toBeInstanceOf(AbortSignal);
  });
  it('adds the missing slash to the address', async () => {
    const fetch = vi.fn(async () => new Response(JSON.stringify(ng)));
    vi.stubGlobal('fetch', fetch);
    await readPriceList('https://console.example', 'NG');
    expect((fetch.mock.calls[0] as unknown as [string])[0]).toBe('https://console.example/api/v1/public/prices/NG');
  });
  it('is null on a failed read, a bad status or a body that is not a list, and never throws', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => { throw new TypeError('network'); }));
    expect(await readPriceList('https://console.example/', 'NG')).toBeNull();
    vi.stubGlobal('fetch', vi.fn(async () => new Response('busy', { status: 503 })));
    expect(await readPriceList('https://console.example/', 'NG')).toBeNull();
    vi.stubGlobal('fetch', vi.fn(async () => new Response('<html>')));
    expect(await readPriceList('https://console.example/', 'NG')).toBeNull();
    vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({ ...ng, currency: 'naira' }))));
    expect(await readPriceList('https://console.example/', 'NG')).toBeNull();
  });
  it('asks nothing without an address or with a code that is not two capital letters', async () => {
    const fetch = vi.fn();
    vi.stubGlobal('fetch', fetch);
    expect(await readPriceList(null, 'NG')).toBeNull();
    expect(await readPriceList('https://console.example/', 'ng')).toBeNull();
    expect(await readPriceList('https://console.example/', '../x')).toBeNull();
    expect(fetch).not.toHaveBeenCalled();
  });
  it('asks for the country of a country location, and ZZ (the default list) for global', () => {
    expect(priceListAsk('ng')).toBe('NG');
    expect(priceListAsk('global')).toBe(DEFAULT_LIST_ASK);
    expect(DEFAULT_LIST_ASK).toBe('ZZ');
  });
  it('refuses a list with a malformed plan, amount or tax', () => {
    expect(parsePriceList({ ...ng, plans: [{ code: 'Growth', name: 'G', perPlace: { month: 1 } }] })).toBeNull();
    expect(parsePriceList({ ...ng, plans: [{ code: 'growth', name: 'G', perPlace: { month: -1 } }] })).toBeNull();
    expect(parsePriceList({ ...ng, plans: [{ code: 'growth', name: 'G', perPlace: { month: 1, year: 1.5 } }] })).toBeNull();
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
  it('is null with no list at all, and the paid plans then say "See prices in the app"', () => {
    expect(chooseList(null, null, null)).toBeNull();
    expect(planPrice('growth', null, 'month')).toEqual({ kind: 'unknown' });
    expect(planPrice('free', null, 'month')).toEqual({ kind: 'free' });
    expect(planPrice('enterprise', null, 'month')).toEqual({ kind: 'sales' });
  });
  it('says "See prices in the app" for a plan the list has no price for', () => {
    expect(planPrice('starter', list({ plans: ng.plans.filter((p) => p.code !== 'starter') }), 'month')).toEqual({ kind: 'unknown' });
  });
});

describe('the terms offered', () => {
  it('offers a term only where a plan has a price for it', () => {
    expect(termsOffered(list())).toEqual(['month', 'quarter', 'year']);
    const monthOnly = list({ plans: ng.plans.map((p) => (p.perPlace ? { ...p, perPlace: { month: p.perPlace.month } } : p)) });
    expect(termsOffered(monthOnly)).toEqual(['month']);
    const noQuarter = list({ plans: ng.plans.filter((p) => p.code !== 'growth') });
    expect(termsOffered(noQuarter)).toEqual(['month', 'year']);
    expect(termsOffered(null)).toEqual([]);
  });
  it('never offers a term on Free or an unpriced plan', () => {
    expect(offersTerm({ month: 0, year: 0 }, 'year')).toBe(false);
    expect(offersTerm(null, 'month')).toBe(false);
  });
  it('shows a plan that lacks the chosen term at its monthly price, and says so', () => {
    const p = planPrice('starter', list(), 'year');
    expect(p).toMatchObject({ kind: 'priced', term: 'month', total: 1_000_000, termMissing: true });
  });
  it('shows a term price per month, with the term total', () => {
    expect(planPrice('growth', list(), 'quarter')).toMatchObject({ kind: 'priced', term: 'quarter', total: 7_000_000, termMissing: false });
    expect((planPrice('growth', list(), 'quarter') as { perMonth: number }).perMonth).toBeCloseTo(7_000_000 / 3);
  });
});

describe('the yearly saving', () => {
  it('is twelve months less the year, only when the year costs less', () => {
    expect(yearlySaving({ month: 2_500_000, year: 25_000_000 })).toBe(5_000_000);
    expect(yearlySaving({ month: 6_000_000, year: 72_000_000 })).toBeNull();
    expect(yearlySaving({ month: 6_000_000, year: 80_000_000 })).toBeNull();
    expect(yearlySaving({ month: 2_500_000 })).toBeNull();
    expect(yearlySaving({ month: 0, year: 0 })).toBeNull();
  });
  it('shows on the yearly price only', () => {
    expect(planPrice('growth', list(), 'year')).toMatchObject({ saving: 5_000_000 });
    expect(planPrice('growth', list(), 'month')).toMatchObject({ saving: null });
    expect(planPrice('business', list(), 'year')).toMatchObject({ saving: null });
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
