import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { checkContent, translationGaps } from '../../scripts/check-content';
import { reportLines, reviewedGaps, translationProblems, translationReport } from '../../scripts/check-translations';
import { lockFiles } from '../../scripts/translation/lock';

const FIXTURE = path.join(__dirname, '..', 'fixtures', 'translations');

let tmp: string;
let roots: { contentRoot: string; messagesRoot: string; lockDir: string };
const write = (file: string, json: unknown) => fs.writeFileSync(path.join(tmp, file), JSON.stringify(json, null, 2));
const edit = (file: string, fn: (j: any) => void) => {
  const p = path.join(roots.contentRoot, file);
  const j = JSON.parse(fs.readFileSync(p, 'utf8'));
  fn(j);
  fs.writeFileSync(p, JSON.stringify(j, null, 2));
};
const report = (locale: 'fr' | 'es' = 'fr') => translationReport({ ...roots, locales: [locale] });

beforeEach(() => {
  tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'report-'));
  fs.cpSync(FIXTURE, tmp, { recursive: true });
  roots = { contentRoot: path.join(tmp, 'content'), messagesRoot: path.join(tmp, 'messages'), lockDir: path.join(tmp, 'translations') };
  lockFiles({ ...roots, locale: 'fr' });
});
afterEach(() => fs.rmSync(tmp, { recursive: true, force: true }));

describe('translationReport', () => {
  it('counts translated files, with an empty messages file not started', () => {
    const [fr] = report();
    expect(fr).toMatchObject({ locale: 'fr', total: 3, translated: 2, missing: ['@messages'], errors: [], stale: [] });
    expect(report('es')[0]).toMatchObject({ total: 3, translated: 0, missing: ['home.json', 'product/assets.json', '@messages'], errors: [], stale: [] });
  });
  it('reports every language but English by default', () => {
    const locales = translationReport(roots).map((r) => r.locale);
    expect(locales).toHaveLength(19);
    expect(locales).not.toContain('en');
  });
  it('fails on a broken translation, naming the file with forward slashes', () => {
    edit('fr/product/assets.json', (j) => { delete j.hero.lede; });
    expect(translationProblems(report())).toEqual(['fr/product/assets.json hero.lede is missing']);
  });
  it('fails on a stale translation', () => {
    edit('en/home.json', (j) => { j.hero.cta = 'Start now'; });
    expect(translationProblems(report())).toEqual(['fr/home.json hero.cta changed in English']);
  });
  it('checks a started messages file, reading key names as labels', () => {
    write('messages/fr.json', { nav: { home: 'Accueil' } });
    expect(translationProblems(report())).toEqual(['fr/@messages nav.industries is missing', 'fr/@messages is not locked']);
    write('messages/fr.json', { nav: { home: 'Accueil', industries: 'Secteurs' } });
    lockFiles({ ...roots, locale: 'fr' });
    expect(report()[0]).toMatchObject({ translated: 3, missing: [], errors: [], stale: [] });
  });
  it('reads the never-translate names from protected-terms.json', () => {
    write('content/protected-terms.json', { neverTranslate: ['Clafina'], terms: {} });
    edit('en/home.json', (j) => { j.hero.title = 'Run your business with Clafina.'; });
    lockFiles({ ...roots, locale: 'fr' });
    expect(translationProblems(report())).toEqual(['fr/home.json hero.title drops "Clafina"']);
  });
  it('prints a line per language, then the problems', () => {
    edit('fr/product/assets.json', (j) => { delete j.hero.lede; });
    const [fr] = report();
    expect(reportLines(fr!, false)).toEqual(['fr: 2/3 files, 1 errors, 0 stale, 0 to check by eye', '  fr/product/assets.json hero.lede is missing']);
    expect(reportLines(fr!, true)).toContain('  fr/@messages is missing');
  });
});

describe('the build gate', () => {
  it('fails the content check on a broken translation in every build mode', () => {
    edit('fr/product/assets.json', (j) => { delete j.hero.lede; });
    expect(checkContent(roots.contentRoot, 'preview')).toContain('fr/product/assets.json hero.lede is missing');
  });
  it('lists missing files in nested folders', () => {
    expect(translationGaps(roots.contentRoot)).toContain('es/product/assets.json is missing');
    expect(translationGaps(roots.contentRoot)).not.toContain('fr/product/assets.json is missing');
  });
  it('holds a reviewed language to having every file', () => {
    const [es] = report('es');
    expect(reviewedGaps([es!], [{ code: 'es', status: 'reviewed' }])).toEqual(['es is marked reviewed but 3 files are not translated']);
    expect(reviewedGaps([es!], [{ code: 'es', status: 'draft' }])).toEqual([]);
  });
});
