import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { general } from '../../src/components/help/UseCaseStoryView';
import { HelpHome } from '../../src/content/help';

const words = (l: string) => HelpHome.parse(JSON.parse(readFileSync(`content/${l}/help.json`, 'utf8'))).useCases.general;

describe('a use case read on the site', () => {
  it('says "your …" in the page language, never in English inside a translation', () => {
    expect(general('{name} voit, sur {places}, qui est là.', words('fr'))).toBe('Votre entreprise voit, sur vos sites, qui est là.');
    expect(general('Pour {name}, en {currency}.', words('fr'))).toBe('Pour votre entreprise, en votre devise.');
    for (const l of ['fr', 'es', 'pt']) {
      const text = general('{name} {places} {currency} {country}', words(l));
      expect(text, l).not.toMatch(/your/i);
      expect(text, l).not.toContain('{');
    }
  });

  it('opens with a capital when a string opens with a placeholder, in all four languages', () => {
    expect(general('{name} sees who is in.', words('en'))).toBe('Your business sees who is in.');
    expect(general('{name} ve quién está.', words('es'))).toBe('Su empresa ve quién está.');
    expect(general('{name} vê quem está.', words('pt'))).toBe('Sua empresa vê quem está.');
    expect(general('{country} decide.', { ...words('fr'), country: 'état' })).toBe('État decide.');
    expect(general('Then {name} sees it.', words('en'))).toBe('Then your business sees it.');
  });

  it('drops a placeholder it has no words for', () => {
    expect(general('a {nothing} b', words('en'))).toBe('a  b');
    expect(general('a {constructor} b', words('en'))).toBe('a  b');
  });
});
