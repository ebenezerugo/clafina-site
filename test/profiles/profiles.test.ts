import { describe, expect, it } from 'vitest';
import { PROFILES, profileFor, pricingCountryFor, type ProfileId } from '../../src/profiles/profiles';
import { resolve, resolveText, tokenMarkup } from '../../src/profiles/tokens';

const ids = Object.keys(PROFILES) as ProfileId[];
const amount = (s: string) => Number(s.replace(/[^\d.-]/g, ''));

describe('country profiles', () => {
  it('gives every country a full cast, in its own currency', () => {
    for (const id of ids) for (const name of Object.values(PROFILES[id].names)) expect(name.trim().length).toBeGreaterThan(1);
    expect(profileFor('NG')).toBe('ng');
    expect(profileFor('gb')).toBe('gb');
    expect(profileFor('CH')).toBe('global'); // no profile in Swiss francs, so never a neighbour's money
    expect(profileFor(null)).toBe('global');
    expect(pricingCountryFor('ng')).toBe('ng');
    expect(pricingCountryFor('mx')).toBe('global');
  });

  it('keeps every story total equal to its lines in every currency', () => {
    for (const id of ids) {
      const sub = amount(resolve('m', 'quo.subtotal', id)), tax = amount(resolve('m', 'quo.tax', id)), total = amount(resolve('m', 'quo.total', id));
      expect(Math.round((sub + tax) * 100)).toBe(Math.round(total * 100));
      expect(Math.round(amount(resolve('m', 'quo.offer', id)) * 40 * 100)).toBe(Math.round(sub * 100));
      const maize = amount(resolve('m', 'farm.maize', id)), seed = amount(resolve('m', 'farm.seed', id)), fert = amount(resolve('m', 'farm.fertiliser', id));
      expect(Math.round((maize + seed + fert) * 100)).toBe(Math.round(amount(resolve('m', 'farm.net', id)) * 100));
    }
  });

  it('builds Nigeria with the original figures', () => {
    expect(resolveText('⟦n:sales⟧ · ⟦n:shop⟧ · ⟦m:quo.offer⟧ · ⟦t:label⟧ ⟦t:rate⟧ · ⟦m:quo.total⟧', 'ng')).toBe('Ada · Lagoon Foods · ₦29,000 · VAT 7.5% · ₦1,247,000');
  });

  it('wraps tokens so the browser can swap them, and shows unknown tokens rather than hiding them', () => {
    expect(tokenMarkup('Hi ⟦n:sales⟧', 'span')).toBe('Hi <span data-tk="n:sales">Maya</span>');
    expect(resolveText('⟦n:nobody⟧')).toBe('⟦n:nobody⟧');
  });
});

describe('screens follow the visitor', () => {
  it('turns naira into local money at the story price levels, and story names into local names', async () => {
    const { localiseText } = await import('../../src/profiles/tokens');
    expect(localiseText('Cost ₦842,000 · plan ₦905,000 · −₦180,000 · ₦1.2m', 'gb')).toBe('Cost £673.60 · plan £724.00 · −£144.00 · £960');
    expect(localiseText('Greenvale Family Farms, Hana K.', 'in')).toBe('Nashik Family Farms, Kavya K.');
    expect(localiseText('₦842,000 at Greenvale', 'ng')).toBe('₦842,000 at Zaria');
    expect(localiseText('Samuelson paid ₦100', 'global')).toBe('Samuelson paid $0.10');
  });
  it('swaps a name in capitals, and the letters on its badge, with the name', async () => {
    const { localiseText } = await import('../../src/profiles/tokens');
    expect(localiseText('JUNIPER KITCHEN', 'ng')).toBe('RED TILE KITCHEN');
    expect(localiseText('Juniper Kitchen', 'ng')).toBe('Red Tile Kitchen');
    expect([resolveText('⟦i:restaurant⟧'), resolveText('⟦i:restaurant⟧', 'ng')]).toEqual(['JK', 'RT']);
  });
  it('reads a word after an amount as a word, whatever its letters (Spanish "más" is not "m" for million)', async () => {
    const { convertNaira } = await import('../../src/profiles/tokens');
    expect(convertNaira('₦380,000 más que en septiembre', 'global')).toBe('$380.00 más que en septiembre');
    expect(convertNaira('₦380,000 more than in September', 'global')).toBe('$380.00 more than in September');
    expect(convertNaira('₦1.2m más', 'global')).toBe(convertNaira('₦1.2m', 'global') + ' más');
  });
});
