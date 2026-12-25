import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { PricingContent } from '@/content/pricing';
import { featureLines, limitLines, planButton } from '@/lib/pricing-page';
import { parsePriceList, planPrice, type ListedPlan } from '@/lib/prices';

const c = PricingContent.parse(JSON.parse(readFileSync('content/en/pricing.json', 'utf8')));
const [solo, team, group] = parsePriceList({
  country: 'NG', currency: 'NGN', fallback: false, tax: null, version: 1,
  plans: [
    { code: 'solo', name: 'Solo', perPlace: null, default: true, limits: { peoplePerPlace: 2, places: 1, signIns: 1 }, controls: [] },
    { code: 'team-10', name: 'Team of ten', perPlace: { month: 100, year: 1000 }, controls: ['sso'] },
    { code: 'group', name: 'Group', perPlace: null },
  ],
})!.plans as [ListedPlan, ListedPlan, ListedPlan];

describe('plan buttons', () => {
  const at = { locale: 'en', country: 'ng', sales: '/en/contact-sales/' } as const;
  it('start the plan with its code, term and country, by the Console’s name', () => {
    expect(planButton(solo, planPrice(solo, 'month'), c, at)).toEqual({ label: 'Start free', href: 'https://app.clafina.com/signup?plan=solo&term=month&lang=en&country=NG', signup: true });
    expect(planButton(team, planPrice(team, 'year'), c, at)).toEqual({ label: 'Start on Team of ten', href: 'https://app.clafina.com/signup?plan=team-10&term=year&lang=en&country=NG', signup: true });
  });
  it('send a plan with no price here to sales, never to sign-up', () => {
    expect(planButton(group, planPrice(group, 'month'), c, at)).toEqual({ label: 'Talk to sales', href: '/en/contact-sales/', signup: false });
    expect(planButton(group, planPrice(group, 'month'), c, { ...at, sales: null }).href).toBeNull();
  });
});

describe('a plan’s conditions', () => {
  it('writes each limit the Console set, and no limit for the rest', () => {
    expect(limitLines(solo, c, String)).toEqual(['People per place: 2', 'Places: 1', 'Sign-ins at once: 1', 'Tills: No limit']);
    expect(limitLines(team, c, String)).toEqual(['People per place: No limit', 'Places: No limit', 'Sign-ins at once: No limit', 'Tills: No limit']);
  });
  it('lists what every plan has, then only the controls the plan includes', () => {
    expect(featureLines(team, c)).toContain('Single sign-on');
    expect(featureLines(team, c)).not.toContain('API and webhooks');
    expect(featureLines(solo, c)).toHaveLength(9);
  });
});
