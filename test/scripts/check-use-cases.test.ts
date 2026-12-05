import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { checkUseCases } from '../../scripts/check-content';
import { forSite, pageBase } from '../../src/content/use-cases';
import { makeTempDir } from '../helpers/tmp';

const catalogue = readFileSync('content/en/help/catalogue.json', 'utf8');

const story = (extra: Record<string, unknown> = {}) => ({
  question: 'Why map items?',
  title: 'Some countries want every sale reported as it happens',
  rule: 'A till must send each sale to the tax authority.',
  why: 'The authority wants its own codes.',
  steps: ['You map items.', 'Every sale is sent.'],
  forYou: { any: 'Map now and {name} is ready.', restaurant: 'Map your dishes.' },
  countries: [
    { country: 'KE', authority: 'Kenya Revenue Authority', scheme: 'eTIMS', role: "Kenya's tax authority", status: 'live', says: 'Required for VAT-registered sellers.' },
  ],
  scenarios: [
    { for: 'any', text: 'Map by department.', example: 'Shop, Nairobi' },
    { for: 'restaurant', text: 'Map by course.', example: 'Restaurant, Accra' },
    { for: 'retail', text: 'Leave packs on the default.', example: 'Shop, Mombasa' },
  ],
  ...extra,
});

const file = (body: unknown) =>
  makeTempDir({ 'en/help/catalogue.json': catalogue, 'en/help/use-cases/sales.json': JSON.stringify(body) });

const good = { kind: 'help-use-cases', module: 'sales', sources: ['code'], story: story(), pages: [{ ...story(), page: '/sales/invoices' }] };

describe('use cases', () => {
  it('accepts a story that names the authority only in its country rule', () => {
    expect(checkUseCases(file(good))).toEqual([]);
  });

  it('refuses an outside service named in the story’s words', () => {
    const bad = { ...good, story: story({ why: 'KRA wants its own codes.' }) };
    expect(checkUseCases(file(bad))).toContain('en/help/use-cases/sales.json names "KRA" outside a country rule\'s authority or scheme');
  });

  it('refuses a page of another module, an unknown placeholder and a story with no general line', () => {
    const bad = {
      ...good,
      pages: [{ ...story({ forYou: { restaurant: 'Only {owner}.' } }), page: '/products' }],
    };
    const problems = checkUseCases(file(bad));
    expect(problems).toContain('en/help/use-cases/sales.json pages.0 /products is not a page of this module');
    expect(problems.some((p) => p.includes('unknown placeholder {owner}'))).toBe(true);
    expect(problems.some((p) => p.includes('forYou.any is required'))).toBe(true);
  });

  it('reads a pattern’s page as the catalogue page it sits in', () => {
    expect(pageBase('/admin/channels/:id?tab=fiscal-items')).toBe('/admin/channels');
    expect(pageBase('/sales/invoices')).toBe('/sales/invoices');
  });

  it('gives the site no authority’s or scheme’s name, only its role', () => {
    const shown = JSON.stringify(forSite(story() as never));
    expect(shown).not.toContain('Kenya Revenue Authority');
    expect(shown).not.toContain('eTIMS');
    expect(shown).toContain("Kenya's tax authority");
  });
});
