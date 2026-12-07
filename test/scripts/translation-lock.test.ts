import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { hash, lockFiles, MESSAGES, readLock, sourceFiles, stale } from '../../scripts/translation/lock';

const FIXTURE = path.join(__dirname, '..', 'fixtures', 'translations');

let tmp: string;
let o: { contentRoot: string; messagesRoot: string; lockDir: string; locale: 'fr' };
const edit = (file: string, fn: (j: any) => void) => {
  const p = path.join(o.contentRoot, file);
  const j = JSON.parse(fs.readFileSync(p, 'utf8'));
  fn(j);
  fs.writeFileSync(p, JSON.stringify(j, null, 2));
};

beforeEach(() => {
  tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'lock-'));
  fs.cpSync(FIXTURE, tmp, { recursive: true });
  o = { contentRoot: path.join(tmp, 'content'), messagesRoot: path.join(tmp, 'messages'), lockDir: path.join(tmp, 'locks'), locale: 'fr' };
  fs.mkdirSync(o.lockDir);
});
afterEach(() => fs.rmSync(tmp, { recursive: true, force: true }));

describe('lock', () => {
  it('lists the English files that have copy, leaving out help/inventory and identifier-only files', () => {
    expect(sourceFiles(o.contentRoot)).toEqual(['home.json', 'product/assets.json']);
  });
  it('hashes to eight hex characters', () => {
    expect(hash('Know what you own.')).toMatch(/^[0-9a-f]{8}$/);
    expect(hash('a')).not.toBe(hash('b'));
  });
  it('reads an absent lock as empty', () => {
    expect(readLock(o.lockDir, 'fr')).toEqual({});
  });
  it('reports unlocked files, then nothing once locked, then the leaf that changed in English', () => {
    expect(stale(o)).toEqual(['fr/home.json is not locked', 'fr/product/assets.json is not locked']);
    lockFiles(o);
    expect(stale(o)).toEqual([]);
    edit('en/product/assets.json', (j) => { j.hero.title = 'Know what you own, today.'; });
    expect(stale(o)).toEqual(['fr/product/assets.json hero.title changed in English']);
    edit('en/product/assets.json', (j) => { j.hero.screen = 'assets-new'; });
    expect(stale(o)).toEqual(['fr/product/assets.json hero.title changed in English']);
    lockFiles({ ...o, files: ['product/assets.json'] });
    expect(stale(o)).toEqual([]);
  });
  it('stores sorted keys, forward-slash file names and only copy leaves', () => {
    lockFiles(o);
    const text = fs.readFileSync(path.join(o.lockDir, 'fr.lock.json'), 'utf8');
    expect(text.endsWith('}\n')).toBe(true);
    const lock = readLock(o.lockDir, 'fr');
    expect(Object.keys(lock)).toEqual(['home.json', 'product/assets.json']);
    expect(Object.keys(lock['product/assets.json']!)).toEqual(['hero.lede', 'hero.title']);
  });
  it('stores forward-slash keys when a file is named with backslashes', () => {
    lockFiles({ ...o, files: ['product\\assets.json'] });
    expect(Object.keys(readLock(o.lockDir, 'fr'))).toEqual(['product/assets.json']);
    expect(stale(o)).toEqual(['fr/home.json is not locked']);
  });
  it('refuses to lock a file that is not a translated source file', () => {
    expect(() => lockFiles({ ...o, files: ['nope.json'] })).toThrow('Cannot lock fr/nope.json: no such translated file');
    expect(() => lockFiles({ ...o, locale: 'es', files: ['home.json'] })).toThrow('Cannot lock es/home.json');
    expect(() => lockFiles({ ...o, files: ['ids-only.json'] })).toThrow('Cannot lock fr/ids-only.json');
  });
  it('marks a file stale when English gains a copy leaf', () => {
    lockFiles(o);
    edit('en/home.json', (j) => { j.hero.sub = 'New line'; });
    expect(stale(o)).toEqual(['fr/home.json hero.sub changed in English']);
  });
  it('locks interface strings whose key names are in the fixed list', () => {
    fs.writeFileSync(path.join(o.messagesRoot, 'fr.json'), JSON.stringify({ nav: { home: 'Accueil', industries: 'Secteurs' } }));
    lockFiles(o);
    expect(readLock(o.lockDir, 'fr')[MESSAGES]).toEqual({ 'nav.home': hash('Home'), 'nav.industries': hash('Industries') });
  });
  it('has nothing to report for a locale with no translations', () => {
    expect(stale({ ...o, locale: 'es' })).toEqual([]);
  });
  it('locks and checks messages once the translation file is not empty', () => {
    fs.writeFileSync(path.join(o.messagesRoot, 'fr.json'), JSON.stringify({ nav: { home: 'Accueil' } }));
    expect(stale(o)).toContain(`fr/${MESSAGES} is not locked`);
    lockFiles(o);
    expect(stale(o)).toEqual([]);
    fs.writeFileSync(path.join(o.messagesRoot, 'en.json'), JSON.stringify({ nav: { home: 'Start' } }));
    expect(stale(o)).toEqual([`fr/${MESSAGES} nav.home changed in English`]);
  });
  it('ignores a lock entry for a file that no longer exists', () => {
    lockFiles(o);
    fs.rmSync(path.join(o.contentRoot, 'fr', 'home.json'));
    expect(stale(o)).toEqual([]);
  });
});
