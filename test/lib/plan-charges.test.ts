import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { PricingContent } from '@/content/pricing';
import { priceLines, sizedBy, SMALLEST, termCost, type PlanCharge } from '@/lib/plan-charges';
import { counted } from '@/lib/plan-table';
import { formatMoney, planPrice, type ListedPlan } from '@/lib/prices';

const words = PricingContent.parse(JSON.parse(readFileSync('content/en/pricing.json', 'utf8'))).charges;
const charge = (over: Partial<PlanCharge>): PlanCharge => ({ code: 'x', name: 'X', per: '', when: 'term', included: 0, bands: [{ upTo: 0, prices: { month: 200, year: 2000 } }], withinMonths: 0, ...over });
const place = charge({ name: 'Each place', per: 'places', included: 1, bands: [{ upTo: 10, prices: { month: 500, year: 5000 } }, { upTo: 0, prices: { month: 400, year: 4000 } }] });
const person = charge({ name: 'Each person', per: 'seats' });
const setUp = charge({ name: 'Set-up fee', when: 'start', bands: [{ upTo: 0, prices: { once: 3000 } }] });
const leaving = charge({ name: 'Leaving fee', when: 'leave', withinMonths: 6, bands: [{ upTo: 0, prices: { once: 9000 } }] });
const plan = (over: Partial<ListedPlan>): ListedPlan => ({ code: 'p', name: 'P', description: '', fixed: { month: 1000, year: 10_000 }, charges: [place, person, setUp, leaving], default: false, trialDays: 0, limits: { peoplePerPlace: null, places: null, signIns: null }, controls: [], ...over });

describe('what a plan charges', () => {
  it('costs a business by its places and its people, each at its own band', () => {
    expect(termCost(plan({}), 'month', SMALLEST)).toBe(1200);
    expect(termCost(plan({}), 'month', { places: 13, people: 20 })).toBe(1000 + 10 * 500 + 2 * 400 + 20 * 200);
    expect(termCost(plan({}), 'quarter', SMALLEST)).toBeNull();
  });
  it('gives the price for the size asked, with the year against twelve months', () => {
    expect(planPrice(plan({}), 'year', { places: 3, people: 5 })).toMatchObject({ kind: 'priced', total: 30_000, saving: 3000 * 12 - 30_000 });
  });
  it('is free only when nothing is paid to start', () => {
    const free = { fixed: { month: 0 }, charges: [place] };
    expect(planPrice(plan(free), 'month').kind).toBe('free');
    expect(planPrice(plan(free), 'month', { places: 2, people: 1 })).toMatchObject({ kind: 'priced', total: 500 });
    expect(planPrice(plan({ fixed: { month: 0 }, charges: [setUp] }), 'month').kind).toBe('priced');
  });
  it('says who a starting price is for', () => {
    expect([sizedBy([place, person]), sizedBy([place]), sizedBy([person]), sizedBy([setUp])]).toEqual(['both', 'places', 'people', null]);
  });
  it('does not say a price is for one when it includes more', () => {
    expect([sizedBy([charge({ per: 'seats', included: 2 })]), sizedBy([charge({ per: 'places', included: 3 }), person])]).toEqual([null, 'people']);
  });
  it('lists every charge by the name staff gave it', () => {
    const w = { words, money: (n: number) => formatMoney(n, 'USD', 'en'), counted: (c: { one: string; other: string }, n: number) => counted(c, n, 'en') };
    expect(priceLines(plan({}), 'month', w)).toEqual([
      { name: 'Fixed fee', price: '$10 a month', notes: [] },
      { name: 'Each place', price: '$5 a month', notes: ['The first is included', '$4 each above 11'] },
      { name: 'Each person', price: '$2 a month', notes: [] },
      { name: 'Set-up fee', price: '$30 once', notes: [] },
      { name: 'Leaving fee', price: '$90', notes: ['Only if you cancel in the first 6 months'] },
    ]);
    expect(priceLines(plan({ charges: [] }), 'month', w)).toEqual([]);
  });
});
