import { describe, expect, it } from 'vitest';
import { DEFAULT_LOCATION, LANGUAGES, LOCATION_CODES, knownLocation, priceFor } from '@/console/data';
import { LanguagesData, LocationsData } from '@/console/schema';
import { checkConsole } from '../../scripts/check-console';

const location = (code: string, extra: object = {}) => ({ code, currency: 'USD', prices: { free: 0, growth: 1, business: 2, enterprise: null }, gateways: [], ...extra });

describe('console data', () => {
  it('passes its own checks', () => {
    expect(checkConsole()).toEqual([]);
  });
  it('reads prices per location', () => {
    expect(priceFor('growth', 'global')).toEqual({ amount: 29, currency: 'USD' });
    expect(priceFor('growth', 'ng')).toEqual({ amount: 25000, currency: 'NGN' });
    expect(priceFor('enterprise', 'ng').amount).toBeNull();
    expect(() => priceFor('growth', 'zz')).toThrow('Unknown location: zz');
  });
  it('reads an unknown stored location as the default', () => {
    expect(DEFAULT_LOCATION).toBe('global');
    expect(LOCATION_CODES).toContain('ng');
    expect(knownLocation('ng')).toBe('ng');
    expect(knownLocation('latam')).toBe('global');
    expect(knownLocation(null)).toBe('global');
  });
  it('offers English first', () => {
    expect(LANGUAGES[0]).toBe('en');
  });
});

describe('console shapes', () => {
  it('rejects a language the site has no code for, English not first, and repeats', () => {
    expect(LanguagesData.safeParse({ languages: ['en', 'xx'] }).success).toBe(false);
    expect(LanguagesData.safeParse({ languages: ['fr', 'en'] }).success).toBe(false);
    expect(LanguagesData.safeParse({ languages: ['en', 'fr', 'fr'] }).success).toBe(false);
    expect(LanguagesData.safeParse({ languages: ['en', 'fr'] }).success).toBe(true);
  });
  it('needs a price for every plan, a real currency and a default that exists', () => {
    expect(LocationsData.safeParse({ default: 'global', locations: [location('global')] }).success).toBe(true);
    expect(LocationsData.safeParse({ default: 'ng', locations: [location('global')] }).success).toBe(false);
    expect(LocationsData.safeParse({ default: 'global', locations: [location('global', { prices: { free: 0, growth: 1, business: 2 } })] }).success).toBe(false);
    expect(LocationsData.safeParse({ default: 'global', locations: [location('global', { currency: 'usd' })] }).success).toBe(false);
    expect(LocationsData.safeParse({ default: 'global', locations: [location('global'), location('global')] }).success).toBe(false);
    expect(LocationsData.safeParse({ default: 'global', locations: [location('global', { gateways: ['paystack'] })] }).success).toBe(true);
  });
});
