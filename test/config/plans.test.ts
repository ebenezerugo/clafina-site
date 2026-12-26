import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { CONTROLS, isPlanCode } from '@/config/plans';

describe('plans', () => {
  it('knows only the controls an older list may name, by the Console’s codes', () => {
    expect(CONTROLS).toEqual(['approvals', 'api', 'sso', 'multi-company']);
  });
  it('names no plan, limit or price: they come from the Console', () => {
    for (const file of ['src/config/plans.ts', 'src/lib/prices.ts', 'src/lib/pricing-page.ts', 'src/lib/links.ts', 'src/lib/plan-table.ts', 'src/components/pricing/PlanChooser.tsx', 'src/components/pricing/CompareTable.tsx', 'content/en/pricing.json'])
      expect(readFileSync(file, 'utf8'), file).not.toMatch(/['"](starter|growth|business|enterprise)['"]|\b(Starter|Growth|Enterprise)\b/);
  });
  it('knows text shaped like a plan code', () => {
    expect(isPlanCode('team-10')).toBe(true);
    for (const bad of ['Team', '10', '', '../x', null]) expect(isPlanCode(bad)).toBe(false);
  });
});
