import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { LOCALES, LOCALE_CODES, isLocale, type Locale, type LocaleInfo } from '../src/config/locales';
import { frenchSpacingProblems, respaceJson } from './translation/french-spacing';
import { isFixed, isFixedInMessages } from './translation/leaves';
import { lockFiles, MESSAGES, orphans, pair, sourceFiles, stale, translatedFiles } from './translation/lock';
import { parity } from './translation/parity';

export interface LocaleReport { locale: Locale; total: number; translated: number; missing: string[]; errors: string[]; stale: string[]; warnings: string[] }

interface Roots { contentRoot: string; messagesRoot: string; lockDir: string }

const DEFAULT_ROOTS: Roots = { contentRoot: 'content', messagesRoot: 'messages', lockDir: 'translations' };

const INVALID = Symbol('invalid JSON');
/** JSON text parsed, INVALID when it does not parse. */
function readJsonText(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return INVALID;
  }
}
/** A JSON file, `{}` when absent, INVALID when it does not parse. */
const readJson = (file: string): unknown => (existsSync(file) ? readJsonText(readFileSync(file, 'utf8')) : {});
const isEmpty = (j: unknown) => !!j && typeof j === 'object' && Object.keys(j).length === 0;

interface Protected { neverTranslate?: string[]; terms?: Partial<Record<Locale, Record<string, string>>> }
const protectedTerms = (contentRoot: string) => readJson(join(contentRoot, 'protected-terms.json')) as Protected;

/**
 * Each language against English: which files are translated, which are broken, which English has moved on from.
 * `termWarnings: false` skips the approved-term check, about half the time of the report, for callers that only want
 * the problems (the build gate).
 */
export function translationReport(opts: Partial<Roots> & { locales?: Locale[]; sources?: string[]; termWarnings?: boolean } = {}): LocaleReport[] {
  const roots = { ...DEFAULT_ROOTS, ...opts };
  const { contentRoot, messagesRoot } = roots;
  const sources = opts.sources ?? sourceFiles(contentRoot);
  const { neverTranslate: names = [], terms: allTerms = {} } = protectedTerms(contentRoot);
  return (opts.locales ?? LOCALE_CODES.filter((c) => c !== 'en')).map((locale) => {
    const terms = opts.termWarnings === false ? {} : allTerms[locale] ?? {};
    const r: LocaleReport = { locale, total: sources.length + 1, translated: 0, missing: [], errors: [], stale: [], warnings: [] };
    const compare = (file: string, en: unknown, tr: unknown) => {
      r.translated++;
      if (tr === INVALID) { r.errors.push(`${locale}/${file} is not valid JSON`); return; }
      const fixed = file === MESSAGES ? isFixedInMessages : isFixed;
      const p = parity(en, tr, `${locale}/${file}`, names, { terms, fixed, locale });
      r.errors.push(...p.errors);
      if (locale === 'fr') r.errors.push(...frenchSpacingProblems(en, tr, `${locale}/${file}`, fixed));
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
    r.errors.push(...orphans({ ...roots, locale, sources }));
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
  | { lock: true; locale: Locale; files: string[]; all?: true }
  | { typography: true; locale: Locale; files: string[] }
  | { lock: false; locales: Locale[]; missing: boolean };

const translatedLocale = (w: string): w is Locale => isLocale(w) && w !== 'en';

/** The command line, or an Error whose message names the argument that is wrong. */
export function parseArgs(args: string[]): Command | Error {
  const unknown = args.find((a) => a.startsWith('--') && !['--lock', '--typography', '--missing', '--all'].includes(a));
  if (unknown) return new Error(`Unknown option: ${unknown}`);
  const all = args.includes('--all');
  if (all && !args.includes('--lock')) return new Error('--all goes with --lock');
  const words = args.filter((a) => !a.startsWith('--'));
  if (args.includes('--typography')) {
    const [locale, ...files] = words;
    if (!locale) return new Error('Usage: npm run translations:typography -- <language> [files...]');
    if (!translatedLocale(locale)) return new Error(`Not a translated language: ${locale}`);
    return { typography: true, locale, files };
  }
  if (args.includes('--lock')) {
    const [locale, ...files] = words;
    if (!locale) return new Error('Usage: npm run translations:lock -- <language> <files...>  (or <language> --all)');
    if (!translatedLocale(locale)) return new Error(`Not a translated language: ${locale}`);
    if (all && files.length) return new Error('--all locks every file: name no files with it');
    return all ? { lock: true, locale, files, all: true } : { lock: true, locale, files };
  }
  const wrong = words.filter((w) => !translatedLocale(w));
  if (wrong.length) return new Error(`Not a translated language: ${wrong.join(', ')}`);
  return { lock: false, locales: words as Locale[], missing: args.includes('--missing') };
}

const plural = (n: number, one: string) => `${n} ${n === 1 ? one : `${one}s`}`;

/**
 * Rewrites the named translated files (every one, messages included, when none are named) so each copy string has the
 * language's typography; only French has rules. Returns the exit code.
 */
function typography(locale: Locale, named: string[], roots: Roots, out: (l: string) => void, err: (l: string) => void): number {
  if (locale !== 'fr') { out(`No typography rules for ${locale}.`); return 0; }
  const o = { ...roots, locale };
  const translated = translatedFiles(o);
  const files = named.length ? named.map((f) => f.replaceAll('\\', '/')) : translated;
  const wrong = files.find((f) => !translated.includes(f));
  if (wrong) { err(`Cannot respace ${locale}/${wrong}: no such translated file`); return 1; }
  // Every file is read and parsed before any is written, so a broken one stops the run with nothing half done.
  const texts = files.map((file) => ({ file, p: pair(o, file)!, raw: readFileSync(pair(o, file)!.tr, 'utf8') }));
  const broken = texts.find(({ raw }) => readJsonText(raw) === INVALID);
  if (broken) { err(`Cannot respace ${locale}/${broken.file}: it is not valid JSON`); return 1; }
  let strings = 0;
  let changedFiles = 0;
  for (const { file, p, raw } of texts) {
    const r = respaceJson(raw, readJson(p.en), file === MESSAGES ? isFixedInMessages : isFixed);
    if (!r.changed) continue;
    writeFileSync(p.tr, r.text);
    strings += r.changed;
    changedFiles++;
  }
  out(strings ? `Respaced ${plural(strings, 'string')} in ${plural(changedFiles, 'file')} for ${locale}.` : `Nothing to respace for ${locale}.`);
  return 0;
}

/** Runs the command and returns the exit code. */
export function main(args: string[], roots: Roots = DEFAULT_ROOTS, out = console.log, err = console.error): number {
  const cmd = parseArgs(args);
  if (cmd instanceof Error) { err(cmd.message); return 1; }
  if ('typography' in cmd) return typography(cmd.locale, cmd.files, roots, out, err);
  if (cmd.lock) {
    // Locking says "this translation is made from today's English". Locking a whole language at once would say it of
    // strings nobody has retranslated, so it waits until nothing is stale or broken, unless --all says they still fit.
    if (!cmd.files.length && !cmd.all) {
      const [r] = translationReport({ ...roots, locales: [cmd.locale], termWarnings: false });
      const open = [...r!.errors, ...r!.stale.filter((l) => l.endsWith(' changed in English'))];
      if (open.length) {
        err(`Not locking every ${cmd.locale} file: ${open.length === 1 ? '1 string changed in English or is broken' : `${open.length} strings changed in English or are broken`}. Translate or fix ${open.length === 1 ? 'it' : 'them'}, then lock the files you`);
        err(`translated (npm run translations:lock -- ${cmd.locale} <file>), or lock every file with --all if the translations still fit.`);
        for (const l of open.slice(0, 20)) err(`  ${l}`);
        if (open.length > 20) err(`  … and ${open.length - 20} more (npm run check:translations -- ${cmd.locale})`);
        return 1;
      }
    }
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
