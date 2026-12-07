import { describe, expect, it } from 'vitest';
import { isFixed, isFixedInMessages, leaves, tokens } from '../../scripts/translation/leaves';
import { parity } from '../../scripts/translation/parity';

const en = { kind: 'product', hero: { title: 'Know what you own.', screen: 'assets-overview' },
  jobs: [{ title: 'A day at ⟦n:hotel⟧', body: 'Clafina posts ⟦m:story.total⟧ each month.' }], core: false, time: '03:00' };
const fr = { kind: 'product', hero: { title: 'Sachez ce que vous possédez.', screen: 'assets-overview' },
  jobs: [{ title: 'Une journée à ⟦n:hotel⟧', body: 'Clafina comptabilise ⟦m:story.total⟧ chaque mois.' }], core: false, time: '03:00' };
const nt = ['Clafina', 'Storefront Studio', 'Meet', 'Capture'];

describe('leaves', () => {
  it('lists string leaves in document order with dotted paths', () => {
    expect(leaves(en).map((l) => l.path)).toEqual(['kind', 'hero.title', 'hero.screen', 'jobs.0.title', 'jobs.0.body', 'time']);
  });
  it('separates identifiers from copy', () => {
    expect(leaves(en).filter(isFixed).map((l) => l.path)).toEqual(['kind', 'hero.screen', 'time']);
    expect(isFixed({ path: 'x.status', key: 'status', value: 'draft' })).toBe(true);
    expect(isFixed({ path: 'x.status', key: 'status', value: 'Not for sale' })).toBe(false);
    expect(isFixed({ path: 'x.badge', key: 'badge', value: '6' })).toBe(true);
  });
  it('treats codes, paths, colours and layout values found in the content as identifiers', () => {
    for (const [key, value] of [['code', 'ALREADY_POSTED'], ['codes', 'PACK_NOT_ENABLED'], ['img', '/products/bar/whisky.webp'], ['brand', '#0f6e66'],
      ['widths', '1fr 2fr'], ['reference', 'ACT-001'], ['page', '/hr/payroll'], ['avatar', 'AD']] as const) {
      expect(isFixed({ path: `x.${key}`, key, value })).toBe(true);
    }
  });
  it('lists tokens and ICU arguments, treating k and u as n', () => {
    expect(tokens('⟦k:hotel⟧ owes ⟦m:story.total⟧ in {year}')).toEqual(['m:story.total', 'n:hotel', '{year}']);
  });
});

describe('parity', () => {
  const bad = (change: (c: typeof fr) => void) => { const c = structuredClone(fr); change(c); return parity(en, c, 'fr/p.json', nt).errors; };
  it('passes a faithful translation', () => {
    expect(parity(en, fr, 'fr/product/assets.json', nt)).toEqual({ errors: [], warnings: [] });
  });
  it('keeps identifiers', () => {
    expect(bad((c) => { c.hero.screen = 'apercu'; })).toEqual(['fr/p.json hero.screen must stay "assets-overview"']);
    expect(bad((c) => { (c as { core: boolean }).core = true; })).toEqual(['fr/p.json core must stay "false"']);
  });
  it('keeps tokens, allowing n, k and u to swap', () => {
    expect(bad((c) => { c.jobs[0]!.body = 'Clafina comptabilise ⟦m:story.montant⟧.'; })).toEqual(['fr/p.json jobs.0.body tokens differ from English']);
    expect(bad((c) => { c.jobs[0]!.title = 'À ⟦k:hotel⟧, une journée'; })).toEqual([]);
  });
  it('keeps Clafina', () => {
    expect(bad((c) => { c.jobs[0]!.body = 'Le logiciel comptabilise ⟦m:story.total⟧.'; })).toEqual(['fr/p.json jobs.0.body drops "Clafina"']);
  });
  it('keeps Storefront Studio and counts whole words only', () => {
    const p = (t: string) => parity({ a: 'Open Storefront Studio today' }, { a: t }, 'fr/p.json', nt).errors;
    expect(p('Ouvrez Storefront Studio aujourd’hui')).toEqual([]);
    expect(p('Ouvrez le studio aujourd’hui')).toEqual(['fr/p.json a drops "Storefront Studio"']);
    expect(p('Ouvrez Storefront Studios aujourd’hui')).toEqual(['fr/p.json a drops "Storefront Studio"']);
  });
  it('reports shape differences', () => {
    expect(bad((c) => { delete (c.hero as Partial<typeof c.hero>).title; })).toEqual(['fr/p.json hero.title is missing']);
    expect(bad((c) => { c.jobs.push(c.jobs[0]!); })).toEqual(['fr/p.json jobs has 2 items, English has 1']);
    expect(bad((c) => { (c as Record<string, unknown>).extra = 'x'; })).toEqual(['fr/p.json extra is not in the English file']);
  });
  it('warns about ordinary words and untranslated copy', () => {
    const w = parity({ a: 'Meet your Capture team now' }, { a: 'Rencontrez votre équipe' }, 'fr/p.json', nt).warnings;
    expect(w).toEqual(['fr/p.json a drops "Meet"', 'fr/p.json a drops "Capture"']);
    expect(parity(en, en, 'fr/p.json', nt).warnings).toContain('fr/p.json hero.title is still English');
  });
});

describe('interface strings', () => {
  const leaf = { path: 'nav.industries', key: 'industries', value: 'Industries' };
  it('treats a label key as copy, but still fixes values that are not words', () => {
    expect(isFixed(leaf)).toBe(true);
    expect(isFixedInMessages(leaf)).toBe(false);
    expect(isFixedInMessages({ path: 'a.year', key: 'year', value: '2026' })).toBe(true);
  });
  it('lets parity accept a translated label only with the messages rule', () => {
    const en = { industries: 'Industries' };
    const tr = { industries: 'Secteurs' };
    expect(parity(en, tr, 'fr', nt, { fixed: isFixedInMessages }).errors).toEqual([]);
    expect(parity(en, tr, 'fr', nt).errors).toEqual(['fr industries must stay "Industries"']);
  });
});
