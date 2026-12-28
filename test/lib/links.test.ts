import { describe, expect, it } from 'vitest';
import { campaignFrom } from '@/lib/campaign';
import { appUrl, openInAppUrl, signupUrl, sizeFrom, tourUrl } from '@/lib/links';

describe('signupUrl', () => {
  it('carries pack, plan, term, language, country and campaign in a fixed order, encoded', () => {
    expect(signupUrl({ locale: 'yo', pack: 'restaurant', plan: 'growth', term: 'year', country: 'ng', campaign: { utm_source: 'x y', utm_campaign: 'a&b"c' } }))
      .toBe('https://app.clafina.com/signup?pack=restaurant&plan=growth&term=year&lang=yo&country=NG&utm_source=x+y&utm_campaign=a%26b%22c');
  });
  it('sends the term the visitor chose', () => {
    expect(signupUrl({ locale: 'en', plan: 'starter', term: 'quarter' })).toBe('https://app.clafina.com/signup?plan=starter&term=quarter&lang=en');
    expect(signupUrl({ locale: 'en', plan: 'growth', term: 'month' })).toBe('https://app.clafina.com/signup?plan=growth&term=month&lang=en');
  });
  it('sends the country as its ISO code, and none when it is not known', () => {
    expect(signupUrl({ locale: 'en', country: 'NG' })).toBe('https://app.clafina.com/signup?lang=en&country=NG');
    expect(signupUrl({ locale: 'en', country: 'global' })).toBe('https://app.clafina.com/signup?lang=en');
  });
  it('needs only the language', () => {
    expect(signupUrl({ locale: 'en' })).toBe('https://app.clafina.com/signup?lang=en');
  });
});

describe('sizeFrom', () => {
  const of = (q: string) => sizeFrom(new URLSearchParams(q));
  it('reads the people and places an address carries', () => {
    expect(of('people=18&places=3')).toEqual({ people: 18, places: 3 });
    expect(of('people=4')).toEqual({ people: 4, places: 1 });
  });
  it('leaves out anything that is not a number from 1', () => {
    for (const q of ['', 'people=0', 'people=-2', 'people=1.5', 'people=abc&places=', 'people=9999999']) expect(of(q)).toBeNull();
  });
});

describe('campaignFrom', () => {
  it('keeps only campaign keys', () => {
    expect(campaignFrom('?utm_source=g&foo=bar&ref=abc')).toEqual({ utm_source: 'g', ref: 'abc' });
  });
  it('caps long values at 100 characters and trims', () => {
    expect(campaignFrom('?utm_source=' + 'a'.repeat(300)).utm_source).toHaveLength(100);
    expect(campaignFrom('?utm_medium=%20email%20').utm_medium).toBe('email');
  });
  it('drops empty values', () => {
    expect(campaignFrom('?utm_source=')).toEqual({});
  });
});

describe('app links', () => {
  it('builds app and open-in-app addresses', () => {
    expect(appUrl('/restaurant/floor')).toBe('https://app.clafina.com/restaurant/floor');
    expect(openInAppUrl('/restaurant/floor')).toBe('https://clafina.com/open/restaurant/floor');
  });
});

describe('tourUrl', () => {
  it('opens the guide page in the web app with the tour asked for', () => {
    expect(tourUrl('/sales/invoices', 'send-an-invoice')).toBe('https://app.clafina.com/sales/invoices?tour=send-an-invoice');
  });
  it('encodes the guide and keeps the page as it is', () => {
    expect(tourUrl('/procurement/orders', 'a b&c')).toBe('https://app.clafina.com/procurement/orders?tour=a+b%26c');
  });
});

describe('withCampaign', () => {
  it('adds campaign tags to a sign-up link, encoded, keeping its own parameters', async () => {
    const { withCampaign } = await import('@/lib/campaign');
    expect(withCampaign('https://app.clafina.com/signup?lang=fr', { utm_source: 'x y', utm_campaign: 'a&b"c' }))
      .toBe('https://app.clafina.com/signup?lang=fr&utm_source=x+y&utm_campaign=a%26b%22c');
  });
  it('leaves a link alone when there is no campaign', async () => {
    const { withCampaign } = await import('@/lib/campaign');
    expect(withCampaign('https://app.clafina.com/signup?lang=fr', {})).toBe('https://app.clafina.com/signup?lang=fr');
  });
});
