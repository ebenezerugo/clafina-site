import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { PricingContent } from '@/content/pricing';
import { planButton } from '@/lib/pricing-page';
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
  const at = { locale: 'en', lang: 'en', country: 'NG', sales: '/en/contact-sales/' } as const;
  it('start the plan with its code, term and country, by the Console’s name', () => {
    expect(planButton(solo, planPrice(solo, 'month'), c, at)).toEqual({ label: 'Start free', href: 'https://app.clafina.com/signup?plan=solo&term=month&lang=en&country=NG', signup: true });
    expect(planButton(team, planPrice(team, 'year'), c, at)).toEqual({ label: 'Start on Team of ten', href: 'https://app.clafina.com/signup?plan=team-10&term=year&lang=en&country=NG', signup: true });
  });
  it('offer the trial the Console gave the plan, in days', () => {
    const trying = (trialDays: number) => planButton({ ...team, trialDays }, planPrice(team, 'month'), c, at).label;
    expect([trying(1), trying(5), trying(0)]).toEqual(['Try free for 1 day', 'Try free for 5 days', 'Start on Team of ten']);
  });
  it('send a plan with no price here to sales, never to sign-up', () => {
    expect(planButton(group, planPrice(group, 'month'), c, at)).toEqual({ label: 'Talk to sales', href: '/en/contact-sales/', signup: false });
    expect(planButton(group, planPrice(group, 'month'), c, { ...at, sales: null }).href).toBeNull();
  });
});
