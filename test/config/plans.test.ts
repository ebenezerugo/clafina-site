import { describe, expect, it } from 'vitest';
import { PLANS } from '@/config/plans';

describe('plans', () => {
  it('lists the four proposed tiers in order', () => {
    expect(PLANS.map((p) => p.id)).toEqual(['free', 'growth', 'business', 'enterprise']);
  });
});
