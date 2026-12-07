import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { PlatformContent } from '../../src/content/platform';
import { StoryContent } from '../../src/content/schema';

const english = (file: string) => JSON.parse(readFileSync(path.join(__dirname, '..', '..', 'content', 'en', file), 'utf8'));

describe('schemas any language can pass', () => {
  it('accepts a French diagram label on the platform page', () => {
    const fr = english('platform.json');
    fr.oneRecord.diagramLabel = 'Un seul dossier : l’application web, la caisse, la boutique en ligne, l’application mobile et l’assistant lisent et écrivent un dossier commun.';
    expect(PlatformContent.safeParse(fr).success).toBe(true);
    fr.oneRecord.diagramLabel = '';
    expect(PlatformContent.safeParse(fr).success).toBe(false);
  });
  it('keeps the English diagram label naming the record, which the platform e2e finds the diagram by', () => {
    expect(english('platform.json').oneRecord.diagramLabel).toMatch(/^One record/);
  });
  it('accepts a story chapter time written in another language, still holding a clock time', () => {
    const fr = english('stories/quo-0221.json');
    fr.chapters[0].time = 'lun. 09:02';
    expect(StoryContent.safeParse(fr).success).toBe(true);
    fr.chapters[0].time = 'lundi';
    expect(StoryContent.safeParse(fr).success).toBe(false);
  });
});
