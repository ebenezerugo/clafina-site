import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { LOCALES, LOCALE_CODES, isLocale, type Locale, type LocaleInfo } from '../src/config/locales';
import { isFixedInMessages } from './translation/leaves';
import { lockFiles, MESSAGES, sourceFiles, stale } from './translation/lock';
import { parity } from './translation/parity';

export interface LocaleReport { locale: Locale; total: number; translated: number; missing: string[]; errors: string[]; stale: string[]; warnings: string[] }

interface Roots { contentRoot: string; messagesRoot: string; lockDir: string }

const DEFAULT_ROOTS: Roots = { contentRoot: 'content', messagesRoot: 'messages', lockDir: 'translations' };

const INVALID = Symbol('invalid JSON');
/** A JSON file, `{}` when absent, INVALID when it does not parse. */
function readJson(file: string): unknown {
  if (!existsSync(file)) return {};
  try {
    return JSON.parse(readFileSync(file, 'utf8'));
  } catch {
    return INVALID;
  }
}
const isEmpty = (j: unknown) => !!j && typeof j === 'object' && Object.keys(j).length === 0;

interface Protected { neverTranslate?: string[]; terms?: Partial<Record<Locale, Record<string, string>>> }
const protectedTerms = (contentRoot: string) => readJson(join(contentRoot, 'protected-terms.json')) as Protected;

/** Each language against English: which files are translated, which are broken, which English has moved on from. */
export function translationReport(opts: Partial<Roots> & { locales?: Locale[]; sources?: string[] } = {}): LocaleReport[] {
  const roots = { ...DEFAULT_ROOTS, ...opts };
  const { contentRoot, messagesRoot } = roots;
  const sources = opts.sources ?? sourceFiles(contentRoot);
  const { neverTranslate: names = [], terms: allTerms = {} } = protectedTerms(contentRoot);
  return (opts.locales ?? LOCALE_CODES.filter((c) => c !== 'en')).map((locale) => {
    const terms = allTerms[locale] ?? {};
    const r: LocaleReport = { locale, total: sources.length + 1, translated: 0, missing: [], errors: [], stale: [], warnings: [] };
    const compare = (file: string, en: unknown, tr: unknown) => {
      r.translated++;
      if (tr === INVALID) { r.errors.push(`${locale}/${file} is not valid JSON`); return; }
      const p = parity(en, tr, `${locale}/${file}`, names, file === MESSAGES ? { terms, fixed: isFixedInMessages } : { terms });
      r.errors.push(...p.errors);
      r.warnings.push(...p.warnings);
    };
    for (const file of sources) {
      const tr = join(contentRoot, locale, file);
      if (existsSync(tr)) compare(file, readJson(join(contentRoot, 'en', file)), readJson(tr));
      else r.missing.push(file);
    }
    const messages = readJson(join(messagesRoot, `${locale}.json`));
    if (isEmpty(messages)) r.missing.push(MESSAGES);
    else compare(MESSAGES, readJson(join(messagesRoot, 'en.json')), messages);
    if (r.translated) r.stale = stale({ ...roots, locale, sources });
    return r;
  });
}

/** Lines that fail the build: broken and stale translations. */
export function translationProblems(report: LocaleReport[]): string[] {
  return report.flatMap((r) => [...r.errors, ...r.stale]);
}

/** A language marked reviewed must have every file translated. */
export function reviewedGaps(report: LocaleReport[], locales: readonly Pick<LocaleInfo, 'code' | 'status'>[] = LOCALES): string[] {
  const reviewed = new Set(locales.filter((l) => l.status === 'reviewed').map((l) => l.code));
  return report.filter((r) => reviewed.has(r.locale) && r.missing.length)
    .map((r) => `${r.locale} is marked reviewed but ${r.missing.length} ${r.missing.length === 1 ? 'file is' : 'files are'} not translated`);
}

export function reportLines(r: LocaleReport, showMissing: boolean): string[] {
  return [
    `${r.locale}: ${r.translated}/${r.total} files, ${r.errors.length} errors, ${r.stale.length} stale, ${r.warnings.length} to check by eye`,
    ...[...r.errors, ...r.stale, ...r.warnings, ...(showMissing ? r.missing.map((f) => `${r.locale}/${f} is missing`) : [])].map((l) => `  ${l}`),
  ];
}

export type Command =
  | { lock: true; locale: Locale; files: string[] }
  | { lock: false; locales: Locale[]; missing: boolean };

const translatedLocale = (w: string): w is Locale => isLocale(w) && w !== 'en';

/** The command line, or an Error whose message names the argument that is wrong. */
export function parseArgs(args: string[]): Command | Error {
  const unknown = args.find((a) => a.startsWith('--') && a !== '--lock' && a !== '--missing');
  if (unknown) return new Error(`Unknown option: ${unknown}`);
  const words = args.filter((a) => !a.startsWith('--'));
  if (args.includes('--lock')) {
    const [locale, ...files] = words;
    if (!locale) return new Error('Usage: npm run translations:lock -- <language> [files...]');
    if (!translatedLocale(locale)) return new Error(`Not a translated language: ${locale}`);
    return { lock: true, locale, files };
  }
  const wrong = words.filter((w) => !translatedLocale(w));
  if (wrong.length) return new Error(`Not a translated language: ${wrong.join(', ')}`);
  return { lock: false, locales: words as Locale[], missing: args.includes('--missing') };
}

/** Runs the command and returns the exit code. */
export function main(args: string[], roots: Roots = DEFAULT_ROOTS, out = console.log, err = console.error): number {
  const cmd = parseArgs(args);
  if (cmd instanceof Error) { err(cmd.message); return 1; }
  if (cmd.lock) {
    let locked: string[];
    try {
      locked = lockFiles({ ...roots, locale: cmd.locale, files: cmd.files.length ? cmd.files : undefined });
    } catch (e) {
      err((e as Error).message);
      return 1;
    }
    out(locked.length ? `Locked ${locked.length} ${locked.length === 1 ? 'file' : 'files'} for ${cmd.locale}.` : `Nothing to lock for ${cmd.locale}.`);
    return 0;
  }
  const report = translationReport({ ...roots, locales: cmd.locales.length ? cmd.locales : undefined });
  for (const r of report) for (const line of reportLines(r, cmd.missing)) out(line);
  return translationProblems(report).length ? 1 : 0;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) process.exitCode = main(process.argv.slice(2));
