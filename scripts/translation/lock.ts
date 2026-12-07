import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import type { Locale } from '../../src/config/locales';
import { isFixed, isFixedInMessages, leaves } from './leaves';

/** The name the lock uses for `messages/<locale>.json`. */
export const MESSAGES = '@messages';

/** File name -> leaf path -> hash of the English text the translation was made from. */
export type Lock = Record<string, Record<string, string>>;

interface Roots { contentRoot: string; messagesRoot: string; lockDir: string; locale: Locale }

const readJson = (file: string): unknown => JSON.parse(fs.readFileSync(file, 'utf8'));
const copyLeaves = (node: unknown, file: string) => leaves(node).filter((l) => !(file === MESSAGES ? isFixedInMessages(l) : isFixed(l)));

export function hash(text: string): string {
  return createHash('sha256').update(text).digest('hex').slice(0, 8);
}

function walk(dir: string, base = ''): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const rel = base ? `${base}/${e.name}` : e.name;
    if (e.isDirectory()) return walk(path.join(dir, e.name), rel);
    return e.name.endsWith('.json') ? [rel] : [];
  });
}

/** English content files that carry copy, relative to `en/`, forward slashes, sorted. */
export function sourceFiles(contentRoot: string): string[] {
  const en = path.join(contentRoot, 'en');
  return walk(en)
    .filter((f) => !f.startsWith('help/inventory/'))
    .filter((f) => copyLeaves(readJson(path.join(en, f)), f).length > 0)
    .sort();
}

const lockPath = (dir: string, locale: Locale) => path.join(dir, `${locale}.lock.json`);

export function readLock(dir: string, locale: Locale): Lock {
  const file = lockPath(dir, locale);
  return fs.existsSync(file) ? (readJson(file) as Lock) : {};
}

/** English and translated paths for a lock file name, or null when there is no translation. */
function pair(o: Roots, file: string): { en: string; tr: string } | null {
  const p = file === MESSAGES
    ? { en: path.join(o.messagesRoot, 'en.json'), tr: path.join(o.messagesRoot, `${o.locale}.json`) }
    : { en: path.join(o.contentRoot, 'en', file), tr: path.join(o.contentRoot, o.locale, file) };
  if (!fs.existsSync(p.en) || !fs.existsSync(p.tr)) return null;
  if (file === MESSAGES) {
    const tr = readJson(p.tr);
    if (tr && typeof tr === 'object' && Object.keys(tr).length === 0) return null;
  }
  return p;
}

const translatedFiles = (o: Roots) => [...sourceFiles(o.contentRoot), MESSAGES].filter((f) => pair(o, f));

function sortedEntries<T>(obj: Record<string, T>): Record<string, T> {
  return Object.fromEntries(Object.entries(obj).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)));
}

export function lockFiles(opts: Roots & { files?: string[] }): void {
  const lock = readLock(opts.lockDir, opts.locale);
  for (const given of opts.files ?? translatedFiles(opts)) {
    const file = given.replaceAll('\\', '/');
    const p = translatedFiles(opts).includes(file) ? pair(opts, file) : null;
    if (!p) throw new Error(`Cannot lock ${opts.locale}/${file}: no such translated file`);
    lock[file] = sortedEntries(Object.fromEntries(copyLeaves(readJson(p.en), file).map((l) => [l.path, hash(l.value)])));
  }
  const sorted = sortedEntries(lock);
  fs.mkdirSync(opts.lockDir, { recursive: true });
  fs.writeFileSync(lockPath(opts.lockDir, opts.locale), `${JSON.stringify(sorted, null, 2)}\n`);
}

export function stale(opts: Roots): string[] {
  const lock = readLock(opts.lockDir, opts.locale);
  const out: string[] = [];
  for (const file of translatedFiles(opts)) {
    const entry = lock[file];
    if (!entry) { out.push(`${opts.locale}/${file} is not locked`); continue; }
    for (const l of copyLeaves(readJson(pair(opts, file)!.en), file)) {
      if (entry[l.path] !== hash(l.value)) out.push(`${opts.locale}/${file} ${l.path} changed in English`);
    }
  }
  return out;
}
