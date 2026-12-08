import { describe, expect, it } from 'vitest';
import { frenchSpacing, frenchSpacingProblems, respaceJson } from '../../scripts/translation/french-spacing';
import { isFixed, isFixedInMessages } from '../../scripts/translation/leaves';

const NB = ' '; // no-break space, before :
const NN = ' '; // narrow no-break space, before ; ? % » and after «

describe('frenchSpacing', () => {
  it('puts the right no-break space before : ; ? % and inside guillemets', () => {
    expect(frenchSpacing('Total : 5')).toBe(`Total${NB}: 5`);
    expect(frenchSpacing('Que se passe-t-il ?')).toBe(`Que se passe-t-il${NN}?`);
    expect(frenchSpacing('Ventes ; achats')).toBe(`Ventes${NN}; achats`);
    expect(frenchSpacing('7,5 %')).toBe(`7,5${NN}%`);
    expect(frenchSpacing('« texte »')).toBe(`«${NN}texte${NN}»`);
  });
  it('replaces the wrong kind of no-break space', () => {
    expect(frenchSpacing(`Total${NN}: 5`)).toBe(`Total${NB}: 5`);
    expect(frenchSpacing(`Pourquoi${NB}?`)).toBe(`Pourquoi${NN}?`);
    expect(frenchSpacing(`«${NB}texte${NB}»`)).toBe(`«${NN}texte${NN}»`);
  });
  it('inserts the space where the mark follows a word', () => {
    expect(frenchSpacing('Total: 5')).toBe(`Total${NB}: 5`);
    expect(frenchSpacing('Pourquoi?')).toBe(`Pourquoi${NN}?`);
    expect(frenchSpacing('50%')).toBe(`50${NN}%`);
    expect(frenchSpacing('Ventes; achats')).toBe(`Ventes${NN}; achats`);
    expect(frenchSpacing('«texte»')).toBe(`«${NN}texte${NN}»`);
    expect(frenchSpacing('« Pourquoi?»')).toBe(`«${NN}Pourquoi${NN}?${NN}»`);
    expect(frenchSpacing('Le total (TTC): 5')).toBe(`Le total (TTC)${NB}: 5`);
    expect(frenchSpacing('Pour ⟦n:hotel⟧: tout')).toBe(`Pour ⟦n:hotel⟧${NB}: tout`);
    expect(frenchSpacing('Payé par…?')).toBe(`Payé par…${NN}?`);
  });
  it('leaves tokens and ICU arguments alone', () => {
    expect(frenchSpacing('⟦m:story.total⟧ payés')).toBe('⟦m:story.total⟧ payés');
    expect(frenchSpacing('⟦n:sales⟧')).toBe('⟦n:sales⟧');
    expect(frenchSpacing('Étape {n}')).toBe('Étape {n}');
    expect(frenchSpacing('{count, select, one {un?} other {plusieurs:}}')).toBe('{count, select, one {un?} other {plusieurs:}}');
  });
  it('leaves URLs and e-mail addresses alone', () => {
    expect(frenchSpacing('Voir https://clafina.com/aide?q=1 et www.clafina.com/x?y')).toBe('Voir https://clafina.com/aide?q=1 et www.clafina.com/x?y');
    expect(frenchSpacing('Écrivez à aide@clafina.com.')).toBe('Écrivez à aide@clafina.com.');
    expect(frenchSpacing('Site : https://clafina.com')).toBe(`Site${NB}: https://clafina.com`);
  });
  it('leaves clock times, ratios and identifier-like runs alone', () => {
    expect(frenchSpacing('lun. 10:50')).toBe('lun. 10:50');
    expect(frenchSpacing('Un format 1:1')).toBe('Un format 1:1');
    expect(frenchSpacing('La règle sales:till-no-price')).toBe('La règle sales:till-no-price');
    expect(frenchSpacing('Le chemin /aide?x')).toBe('Le chemin /aide?x');
  });
  it('does not touch ! or straight quotes, nor a mark with nothing before it', () => {
    expect(frenchSpacing('Bravo!')).toBe('Bravo!');
    expect(frenchSpacing('"texte"')).toBe('"texte"');
    expect(frenchSpacing('? et :')).toBe(`? et${NB}:`);
    expect(frenchSpacing(':')).toBe(':');
  });
  it('is idempotent', () => {
    for (const s of ['Total: 5', '« Pourquoi?»', '«texte»', `Total${NN}: 5`, '7,5 %', 'Que faire ? Voir : « ici »; puis 50%.', 'lun. 10:50 : fin']) {
      expect(frenchSpacing(frenchSpacing(s))).toBe(frenchSpacing(s));
    }
  });
});

describe('frenchSpacingProblems', () => {
  const en = { kind: 'product', hero: { title: 'What happens?', lede: 'Total: 5' }, time: '10:50' };
  it('names each copy leaf that needs French spacing, leaving identifiers alone', () => {
    const fr = { kind: 'product', hero: { title: 'Que se passe-t-il ?', lede: `Total${NB}: 5` }, time: '10:50' };
    expect(frenchSpacingProblems(en, fr, 'fr/home.json', isFixed))
      .toEqual(['fr/home.json hero.title needs French spacing (run npm run translations:typography -- fr)']);
  });
  it('reads every message as copy with the messages rule', () => {
    expect(frenchSpacingProblems({ nav: { kind: 'Kind?' } }, { nav: { kind: 'Genre?' } }, 'fr/@messages', isFixedInMessages))
      .toEqual(['fr/@messages nav.kind needs French spacing (run npm run translations:typography -- fr)']);
  });
});

describe('respaceJson', () => {
  const en = { kind: 'page', a: { title: 'Why?', tags: ['x', 'Total: 5'] }, b: { c: 'Half done?', d: 'Rate: 5%' }, code: 'A:B' };
  const fr = [
    '{',
    '  "kind": "page",',
    '  "a": { "title": "Pourquoi ?", "tags": ["x", "Total: 5"] },',
    '  "b": {',
    '    "c": "Fait \\u00e0 \\"moiti\\u00e9\\" ?",',
    '    "d": "Taux\\u00a0: 5 %"',
    '  },',
    '  "code": "A:B"',
    '}',
  ];
  it('rewrites only the characters that change, keeping layout, escapes and line endings', () => {
    for (const eol of ['\n', '\r\n']) {
      for (const end of ['', eol]) {
        const raw = fr.join(eol) + end;
        const out = respaceJson(raw, en, isFixed);
        expect(out.changed).toBe(4);
        expect(out.text).toBe(raw
          .replace('Pourquoi ?', `Pourquoi${NN}?`)
          .replace('Total: 5', `Total${NB}: 5`)
          .replace('\\" ?', `\\"${NN}?`)
          .replace('5 %', `5${NN}%`));
        expect(respaceJson(out.text, en, isFixed)).toEqual({ text: out.text, changed: 0 });
      }
    }
  });
  it('leaves a file with nothing to change byte for byte as it was', () => {
    const raw = '{"a":{"title":"Pourquoi ?"},"code":"A:B"}';
    expect(respaceJson(raw, { a: { title: 'Why?' }, code: 'A:B' }, isFixed)).toEqual({ text: raw, changed: 0 });
  });
});
