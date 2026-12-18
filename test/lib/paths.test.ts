import { describe, expect, it } from 'vitest';
import { localePath, switcherPath } from '@/lib/paths';

describe('paths', () => {
  it('prefixes the language', () => {
    expect(localePath('fr', '/pricing/')).toBe('/fr/pricing/');
    expect(localePath('fr', '/')).toBe('/fr/');
  });
  it('keeps the page when switching language', () => {
    expect(switcherPath('/en/pricing/')).toBe('/pricing/');
    expect(switcherPath('/en/')).toBe('/');
  });
  it('sends the 404 page to the other language home page', () => {
    expect(switcherPath('/zu/not-found-page/')).toBe('/');
  });
});

describe('the help centre language', () => {
  it('sends languages without their own guide to the English one', async () => {
    const { localePath, helpLocale } = await import('../../src/lib/paths');
    expect(localePath('fr', '/help/')).toBe('/fr/help/');
    expect(localePath('sw', '/help/')).toBe('/en/help/');
    expect(localePath('ar', '/help/sales/send-an-invoice/')).toBe('/en/help/sales/send-an-invoice/');
    expect(localePath('fr', '/pricing/')).toBe('/fr/pricing/');
    expect(localePath('en', '/help/')).toBe('/en/help/');
    expect(helpLocale('sw')).toBe('en');
  });
  it('lists only the published help languages as alternates', async () => {
    const { alternates } = await import('../../src/lib/seo');
    // Help pages list the languages on offer that have their own guide; other pages list every language on offer.
    const { READY_LANGUAGES } = await import('../../src/config/locales');
    const { HELP_LOCALES } = await import('../../src/lib/paths');
    const help = READY_LANGUAGES.filter((l) => HELP_LOCALES.includes(l));
    expect(Object.keys(alternates('fr', '/help/').languages).sort()).toEqual([...help, 'x-default'].sort());
    expect(Object.keys(alternates('fr', '/pricing/').languages).length).toBe(READY_LANGUAGES.length + 1);
  });
});
