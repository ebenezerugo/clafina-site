import { describe, expect, it } from 'vitest';
import { PLANS, isPlanId } from '@/config/plans';

describe('plans', () => {
  it('lists the pricing model tiers in order', () => {
    expect(PLANS.map((p) => p.id)).toEqual(['free', 'starter', 'growth', 'business', 'enterprise']);
  });
  it('carries the pricing model people per place: 2 at one place on Free, then 3, 7, 15 and by agreement', () => {
    expect(PLANS.map((p) => p.limits.people)).toEqual([2, 3, 7, 15, 'agreement']);
    expect(PLANS.map((p) => p.limits.places)).toEqual([1, null, null, null, null]);
  });
  it('holds no prices: they come from the Console', () => {
    expect(JSON.stringify(PLANS)).not.toMatch(/price|amount|currency/i);
  });
  it('puts every pack, the till and the shop on every plan', () => {
    for (const p of PLANS) expect(p.features).toEqual(expect.arrayContaining(['packs', 'till', 'shop']));
  });
  it('knows its plan ids', () => {
    expect(isPlanId('starter')).toBe(true);
    expect(isPlanId('pro')).toBe(false);
  });
});
