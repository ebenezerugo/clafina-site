import { describe, expect, it } from 'vitest';
import { PLANS } from '@/config/plans';
import { limitText, planHref, planLinks } from '@/lib/pricing-page';
import { signupUrl } from '@/lib/links';
import type { PricingContent } from '@/content/pricing';

const c = { limits: { unlimited: 'No limit', byAgreement: 'By agreement' } } as PricingContent;

describe('plan buttons', () => {
  const links = planLinks({ locale: 'en', countries: ['global', 'ng'], sales: '/en/contact-sales/' });

  it('start every paid plan with its plan, term and country', () => {
    expect(planHref(links.growth, 'ng', 'year')).toBe('https://app.clafina.com/signup?plan=growth&term=year&lang=en&country=NG');
    expect(planHref(links.starter, 'global', 'quarter')).toBe('https://app.clafina.com/signup?plan=starter&term=quarter&lang=en');
    expect(planHref(links.free, 'ng', 'month')).toBe('https://app.clafina.com/signup?plan=free&term=month&lang=en&country=NG');
  });
  it('never give Enterprise a sign-up link', () => {
    for (const term of ['month', 'quarter', 'year'] as const) {
      for (const country of ['global', 'ng']) expect(planHref(links.enterprise, country, term)).toBe('/en/contact-sales/');
    }
    expect(JSON.stringify(links.enterprise)).not.toContain('signup');
    expect(planHref(planLinks({ locale: 'en', countries: ['ng'], sales: null }).enterprise, 'ng', 'month')).toBeNull();
  });
  it('refuses to build a sign-up link for Enterprise at all', () => {
    expect(() => signupUrl({ locale: 'en', plan: 'enterprise' })).toThrow(/Enterprise/);
  });
});

describe('limits', () => {
  it('writes a number, no limit, or by agreement', () => {
    const n = (v: number) => String(v);
    expect(limitText(3, c, n)).toBe('3');
    expect(limitText(null, c, n)).toBe('No limit');
    expect(limitText('agreement', c, n)).toBe('By agreement');
    expect(limitText(PLANS.find((p) => p.id === 'enterprise')!.limits.people, c, n)).toBe('By agreement');
  });
});
