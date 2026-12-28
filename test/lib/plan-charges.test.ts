import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { PricingContent } from '@/content/pricing';
import { parseCharges, planSize, SMALLEST, termCost, type PlanCharge } from '@/lib/plan-charges';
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
  const w = { words, money: (n: number) => formatMoney(n, 'USD', 'en'), counted: (c: { one: string; other: string }, n: number) => counted(c, n, 'en') };
  const limits = (places: number | null, peoplePerPlace: number | null) => ({ places, peoplePerPlace, signIns: null });
  const flat = (per: string, included: number, month: number) => charge({ per, included, bands: [{ upTo: 0, prices: { month } }] });

  it('says what the price holds, then what one more costs and how far that goes', () => {
    expect(planSize(plan({ charges: [flat('seats', 2, 1500)], limits: limits(3, 5) }), 'month', w)).toEqual({
      included: [{ text: '2 people who sign in' }, { text: 'Up to 3 places' }],
      more: [{ text: '$15 a month for each extra person', note: 'Up to 5 people in each place' }], other: [],
    });
    expect(planSize(plan({ charges: [flat('places', 3, 5000)], limits: limits(30, 10) }), 'month', w)).toEqual({
      included: [{ text: 'Up to 10 people in each place' }, { text: '3 places' }],
      more: [{ text: '$50 a month for each extra place', note: 'Up to 30 places in all' }], other: [],
    });
  });
  it('shows the full price beside a discounted one, and charges only the lower', () => {
    const charges = parseCharges([{ ...flat('seats', 2, 400), bands: [{ upTo: 0, prices: { month: 400 }, full: { month: 2100 } }] }])!;
    const cut = plan({ fixed: { month: 1500, full: { month: 7000 } }, charges, limits: limits(3, 5) });
    expect(planPrice(cut, 'month')).toMatchObject({ total: 1500, full: 7000 });
    expect(planPrice(cut, 'month', { places: 1, people: 4 })).toMatchObject({ total: 2300, full: 11_200 });
    expect(planSize(cut, 'month', w).more).toMatchObject([{ text: '$4 a month for each extra person', full: '$21' }]);
    expect(planPrice(plan({}), 'month')).toMatchObject({ full: null });
    // One that is no discount, or does not read, is not shown, and the price stands.
    for (const full of [{ month: 400 }, { year: 9000 }, { month: 'x' }, 'x']) expect(parseCharges([{ ...charges[0], bands: [{ upTo: 0, prices: { month: 400 }, full }] }])![0]!.bands).toEqual([{ upTo: 0, prices: { month: 400 } }]);
  });
  it('offers nothing more on a plan that cannot grow', () => {
    expect(planSize(plan({ charges: [], limits: limits(1, 1) }), 'month', w)).toEqual({ included: [{ text: '1 person who signs in' }, { text: '1 place' }], more: [], other: [] });
    expect(planSize(plan({ charges: [flat('places', 1, 500)], limits: limits(1, 3) }), 'month', w).more).toEqual([]);
    expect(planSize(plan({ charges: [], limits: limits(null, null) }), 'month', w).included.map((l) => l.text)).toEqual(['Any number of people', 'Any number of places']);
  });
  it('counts the first one as held when staff charge for it, since the price shown has it in', () => {
    const one = plan({ charges: [flat('seats', 0, 200)], limits: limits(null, null) });
    expect(planPrice(one, 'month')).toMatchObject({ total: 1200 });
    expect(planSize(one, 'month', w)).toMatchObject({ included: [{ text: '1 person who signs in' }, {}], more: [{ text: '$2 a month for each extra person' }] });
  });
  it('takes the price of one more from its own band, and names the bands after it', () => {
    expect(planSize(plan({}), 'month', w).more).toEqual([{ text: '$2 a month for each extra person' }, { text: '$5 a month for each extra place', note: '$4 each above 11' }]);
    const early = charge({ per: 'places', bands: [{ upTo: 1, prices: { month: 900 } }, { upTo: 0, prices: { month: 400 } }] });
    expect(planSize(plan({ charges: [early] }), 'month', w).more).toEqual([{ text: '$4 a month for each extra place' }]);
  });
  it('lists every other charge by the name staff gave it', () => {
    expect(planSize(plan({}), 'month', w).other).toEqual([
      { name: 'Set-up fee', price: '$30 once', notes: [] },
      { name: 'Leaving fee', price: '$90', notes: ['Only if you cancel in the first 6 months'] },
    ]);
  });
});
