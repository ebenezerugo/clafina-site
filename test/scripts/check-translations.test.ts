import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { checkContent, translationGaps } from '../../scripts/check-content';
import { main, parseArgs, reportLines, reviewedGaps, translationProblems, translationReport } from '../../scripts/check-translations';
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
  it('warns with the approved terms of the language, in content and in messages', () => {
    write('content/protected-terms.json', { neverTranslate: [], terms: { fr: { asset: 'immobilisation', industry: 'secteur' }, es: { asset: 'activo' } } });
    write('messages/fr.json', { nav: { home: 'Accueil', industries: 'Industries' } });
    lockFiles({ ...roots, locale: 'fr' });
    const [fr] = report();
    expect(fr!.errors).toEqual([]);
    expect(fr!.warnings).toEqual(['fr/product/assets.json hero.lede has "asset" but not "immobilisation"', 'fr/@messages nav.industries has "industry" but not "secteur"']);
    expect(translationReport({ ...roots, locales: ['fr'], termWarnings: false })[0]!.warnings).toEqual([]);
  });
  it('holds French, and only French, to French spacing, in content and in messages', () => {
    edit('fr/home.json', (j) => { j.hero.title = 'Pourquoi gérer seul?'; });
    write('messages/fr.json', { nav: { home: 'Accueil', industries: 'Secteurs : tous' } });
    lockFiles({ ...roots, locale: 'fr' });
    expect(translationProblems(report())).toEqual([
      'fr/home.json hero.title needs French spacing (run npm run translations:typography -- fr)',
      'fr/@messages nav.industries needs French spacing (run npm run translations:typography -- fr)',
    ]);
    write('content/es/home.json', { kind: 'home', hero: { title: '¿Cómo? Total: 5', cta: 'Empezar' } });
    lockFiles({ ...roots, locale: 'es' });
    expect(translationProblems(report('es'))).toEqual([]);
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

describe('orphans', () => {
  it('fails on a translated file that has no English file', () => {
    write('content/fr/gone.json', { kind: 'home', hero: { title: 'Parti' } });
    fs.mkdirSync(path.join(roots.contentRoot, 'fr', 'old'));
    write('content/fr/old/page.json', { title: 'Ancien' });
    expect(translationProblems(report())).toEqual(['fr/gone.json has no English file', 'fr/old/page.json has no English file']);
  });
  it('fails on a translated file whose English file has no copy left', () => {
    write('content/fr/ids-only.json', JSON.parse(fs.readFileSync(path.join(roots.contentRoot, 'en', 'ids-only.json'), 'utf8')));
    expect(translationProblems(report())).toEqual(['fr/ids-only.json has no copy in English to translate']);
  });
});

describe('broken files', () => {
  it('names a translated file that is not valid JSON and carries on', () => {
    fs.writeFileSync(path.join(roots.contentRoot, 'fr', 'home.json'), '{ "kind": "home",');
    fs.writeFileSync(path.join(roots.messagesRoot, 'fr.json'), '{ nav: }');
    expect(translationProblems(report())).toEqual(['fr/home.json is not valid JSON', 'fr/@messages is not valid JSON', 'fr/@messages is not locked']);
  });
  it('names them in the content check too, once each, instead of throwing', () => {
    fs.writeFileSync(path.join(roots.contentRoot, 'fr', 'home.json'), '{ "kind": "home",');
    fs.writeFileSync(path.join(roots.contentRoot, 'fr', 'product', 'assets.json'), '{');
    const problems = checkContent(roots.contentRoot, 'preview');
    expect(problems.filter((p) => p.includes('valid JSON'))).toEqual(['fr/home.json is not valid JSON', 'fr/product/assets.json is not valid JSON']);
  });
});

describe('production', () => {
  const missingFile = /^(es|fr)\/\S+ is missing$/;
  it('does not hold draft languages to having every file', () => {
    expect(checkContent(roots.contentRoot, 'production').filter((p) => missingFile.test(p))).toEqual([]);
  });
  it('holds a language marked reviewed to having every file', () => {
    const problems = checkContent(roots.contentRoot, 'production', { locales: [{ code: 'fr', status: 'reviewed' }] });
    expect(problems).toContain('fr is marked reviewed but 1 file is not translated');
    expect(checkContent(roots.contentRoot, 'preview', { locales: [{ code: 'fr', status: 'reviewed' }] })).not.toContain('fr is marked reviewed but 1 file is not translated');
  });
});

describe('the command', () => {
  const run = (...args: string[]) => {
    const out: string[] = [];
    const code = main(args, roots, (l) => out.push(l), (l) => out.push(l));
    return { code, out };
  };
  it('parses languages, files and options', () => {
    expect(parseArgs([])).toEqual({ lock: false, locales: [], missing: false });
    expect(parseArgs(['fr', 'es', '--missing'])).toEqual({ lock: false, locales: ['fr', 'es'], missing: true });
    expect(parseArgs(['--lock', 'fr', 'product/assets.json'])).toEqual({ lock: true, locale: 'fr', files: ['product/assets.json'] });
  });
  it('names what it does not understand', () => {
    expect(parseArgs(['fr', '--x'])).toEqual(new Error('Unknown option: --x'));
    expect(parseArgs(['fr', 'xx'])).toEqual(new Error('Not a translated language: xx'));
    expect(parseArgs(['en'])).toEqual(new Error('Not a translated language: en'));
    expect(parseArgs(['--lock', 'xx'])).toEqual(new Error('Not a translated language: xx'));
    expect(parseArgs(['--lock'])).toBeInstanceOf(Error);
    expect(run('--lock', 'fr', 'nope.json')).toEqual({ code: 1, out: ['Cannot lock fr/nope.json: no such translated file'] });
  });
  it('parses the typography command', () => {
    expect(parseArgs(['--typography', 'fr'])).toEqual({ typography: true, locale: 'fr', files: [] });
    expect(parseArgs(['--typography', 'fr', 'home.json', '@messages'])).toEqual({ typography: true, locale: 'fr', files: ['home.json', '@messages'] });
    expect(parseArgs(['--typography'])).toBeInstanceOf(Error);
    expect(parseArgs(['--typography', 'xx'])).toEqual(new Error('Not a translated language: xx'));
  });
  it('respaces every translated French file and the messages, or only the named ones, touching nothing else', () => {
    const home = path.join(roots.contentRoot, 'fr', 'home.json');
    const assets = path.join(roots.contentRoot, 'fr', 'product', 'assets.json');
    const messages = path.join(roots.messagesRoot, 'fr.json');
    fs.writeFileSync(home, '{\r\n  "kind": "home",\r\n  "hero": { "title": "Pourquoi?", "cta": "Commencer" }\r\n}');
    fs.writeFileSync(assets, fs.readFileSync(assets, 'utf8').replace('Sachez ce que vous possédez.', 'Total : 5'));
    fs.writeFileSync(messages, '{ "nav": { "home": "Accueil?", "industries": "Secteurs" } }\n');
    expect(run('--typography', 'fr', 'home.json')).toEqual({ code: 0, out: ['Respaced 1 string in 1 file for fr.'] });
    expect(fs.readFileSync(home, 'utf8')).toBe('{\r\n  "kind": "home",\r\n  "hero": { "title": "Pourquoi\u202F?", "cta": "Commencer" }\r\n}');
    expect(fs.readFileSync(assets, 'utf8')).toContain('Total : 5');
    expect(run('--typography', 'fr')).toEqual({ code: 0, out: ['Respaced 2 strings in 2 files for fr.'] });
    expect(fs.readFileSync(assets, 'utf8')).toContain('Total\u00A0: 5');
    expect(fs.readFileSync(messages, 'utf8')).toBe('{ "nav": { "home": "Accueil\u202F?", "industries": "Secteurs" } }\n');
    expect(run('--typography', 'fr')).toEqual({ code: 0, out: ['Nothing to respace for fr.'] });
    expect(run('--typography', 'fr', 'nope.json')).toEqual({ code: 1, out: ['Cannot respace fr/nope.json: no such translated file'] });
  });
  it('names a translated file that is not valid JSON instead of crashing on it', () => {
    fs.writeFileSync(path.join(roots.contentRoot, 'fr', 'home.json'), '{ "kind": "home",');
    expect(run('--typography', 'fr')).toEqual({ code: 1, out: ['Cannot respace fr/home.json: it is not valid JSON'] });
  });
  it('has no typography rules for other languages', () => {
    expect(run('--typography', 'es')).toEqual({ code: 0, out: ['No typography rules for es.'] });
  });
  it('locks nothing, and writes nothing, for a language with nothing translated', () => {
    expect(run('--lock', 'es')).toEqual({ code: 0, out: ['Nothing to lock for es.'] });
    expect(fs.existsSync(path.join(roots.lockDir, 'es.lock.json'))).toBe(false);
  });
  it('locks the named files, then reports and exits by the problems', () => {
    expect(run('es')).toEqual({ code: 0, out: ['es: 0/3 files, 0 errors, 0 stale, 0 to check by eye'] });
    edit('en/home.json', (j) => { j.hero.cta = 'Start now'; });
    expect(run('fr').code).toBe(1);
    expect(run('--lock', 'fr', 'home.json')).toEqual({ code: 0, out: ['Locked 1 file for fr.'] });
    expect(run('fr').code).toBe(0);
  });
  it('refuses to lock a whole language while English has moved on or a file is broken, unless told --all', () => {
    expect(parseArgs(['--lock', 'fr', '--all'])).toEqual({ lock: true, locale: 'fr', files: [], all: true });
    expect(parseArgs(['--lock', 'fr', 'home.json', '--all'])).toEqual(new Error('--all locks every file: name no files with it'));
    expect(parseArgs(['fr', '--all'])).toEqual(new Error('--all goes with --lock'));
    edit('en/home.json', (j) => { j.hero.cta = 'Start now'; });
    const before = fs.readFileSync(path.join(roots.lockDir, 'fr.lock.json'), 'utf8');
    const refused = run('--lock', 'fr');
    expect(refused.code).toBe(1);
    expect(refused.out).toEqual([
      'Not locking every fr file: 1 string changed in English or is broken. Translate or fix it, then lock the files you',
      'translated (npm run translations:lock -- fr <file>), or lock every file with --all if the translations still fit.',
      '  fr/home.json hero.cta changed in English',
    ]);
    expect(fs.readFileSync(path.join(roots.lockDir, 'fr.lock.json'), 'utf8')).toBe(before);
    edit('fr/product/assets.json', (j) => { delete j.hero.lede; });
    expect(run('--lock', 'fr').out[2]).toBe('  fr/product/assets.json hero.lede is missing');
    edit('fr/product/assets.json', (j) => { j.hero.lede = 'Sachez ce que vous possédez.'; });
    expect(run('--lock', 'fr', '--all')).toEqual({ code: 0, out: ['Locked 2 files for fr.'] });
    expect(run('fr').code).toBe(0);
    expect(run('--lock', 'fr')).toEqual({ code: 0, out: ['Locked 2 files for fr.'] });
  });
});
