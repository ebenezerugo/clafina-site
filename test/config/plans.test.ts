import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { CONTROLS, EVERY_PLAN, isPlanCode } from '@/config/plans';

describe('plans', () => {
  it('holds only what every plan has and the controls one may leave out, by the Console’s codes', () => {
    expect(CONTROLS).toEqual(['approvals', 'api', 'sso', 'multi-company']);
    expect(EVERY_PLAN).toEqual(expect.arrayContaining(['packs', 'till', 'shop']));
  });
  it('names no plan, limit or price: they come from the Console', () => {
    for (const file of ['src/config/plans.ts', 'src/lib/prices.ts', 'src/lib/pricing-page.ts', 'src/lib/links.ts', 'src/components/pricing/PlanCards.tsx', 'src/components/pricing/CompareTable.tsx', 'content/en/pricing.json'])
      expect(readFileSync(file, 'utf8'), file).not.toMatch(/['"](starter|growth|business|enterprise)['"]|\b(Starter|Growth|Enterprise)\b/);
  });
  it('knows text shaped like a plan code', () => {
    expect(isPlanCode('team-10')).toBe(true);
    for (const bad of ['Team', '10', '', '../x', null]) expect(isPlanCode(bad)).toBe(false);
  });
});
