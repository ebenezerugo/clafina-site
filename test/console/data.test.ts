import { describe, expect, it } from 'vitest';
import { DEFAULT_LOCATION, LANGUAGES, LOCATION_CODES, isoCountry, knownLocation } from '@/console/data';
import { LanguagesData, LocationsData } from '@/console/schema';
import { checkConsole } from '../../scripts/check-console';

const location = (code: string, extra: object = {}) => ({ code, currency: 'USD', gateways: [], ...extra });

describe('console data', () => {
  it('passes its own checks', () => {
    expect(checkConsole()).toEqual([]);
  });
  it('holds no prices: the Console publishes them per country', () => {
    expect(LocationsData.safeParse({ default: 'global', locations: [location('global', { prices: { free: 0 } })] }).success).toBe(false);
  });
  it('names the ISO country of a country location, and none for global', () => {
    expect(isoCountry('ng')).toBe('NG');
    expect(isoCountry('global')).toBeUndefined();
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
  it('needs a real currency and a default that exists', () => {
    expect(LocationsData.safeParse({ default: 'global', locations: [location('global')] }).success).toBe(true);
    expect(LocationsData.safeParse({ default: 'ng', locations: [location('global')] }).success).toBe(false);
    expect(LocationsData.safeParse({ default: 'global', locations: [location('global', { currency: 'usd' })] }).success).toBe(false);
    expect(LocationsData.safeParse({ default: 'global', locations: [location('global'), location('global')] }).success).toBe(false);
    expect(LocationsData.safeParse({ default: 'global', locations: [location('global', { gateways: ['paystack'] })] }).success).toBe(true);
  });
});
