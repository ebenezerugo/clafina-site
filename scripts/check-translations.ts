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

const readJson = (file: string): unknown => (existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : {});
const isEmpty = (j: unknown) => !!j && typeof j === 'object' && Object.keys(j).length === 0;

function neverTranslate(contentRoot: string): string[] {
  return (readJson(join(contentRoot, 'protected-terms.json')) as { neverTranslate?: string[] }).neverTranslate ?? [];
}

/** Each language against English: which files are translated, which are broken, which English has moved on from. */
export function translationReport(opts: Partial<Roots> & { locales?: Locale[] } = {}): LocaleReport[] {
  const roots = { ...DEFAULT_ROOTS, ...opts };
  const { contentRoot, messagesRoot } = roots;
  const files = sourceFiles(contentRoot);
  const names = neverTranslate(contentRoot);
  return (opts.locales ?? LOCALE_CODES.filter((c) => c !== 'en')).map((locale) => {
    const r: LocaleReport = { locale, total: files.length + 1, translated: 0, missing: [], errors: [], stale: [], warnings: [] };
    const compare = (file: string, en: unknown, tr: unknown) => {
      r.translated++;
      const p = parity(en, tr, `${locale}/${file}`, names, file === MESSAGES ? { fixed: isFixedInMessages } : {});
      r.errors.push(...p.errors);
      r.warnings.push(...p.warnings);
    };
    for (const file of files) {
      const tr = join(contentRoot, locale, file);
      if (existsSync(tr)) compare(file, readJson(join(contentRoot, 'en', file)), readJson(tr));
      else r.missing.push(file);
    }
    const messages = readJson(join(messagesRoot, `${locale}.json`));
    if (isEmpty(messages)) r.missing.push(MESSAGES);
    else compare(MESSAGES, readJson(join(messagesRoot, 'en.json')), messages);
    // Only translated files can be stale; skipping the rest saves reading every English file again.
    if (r.translated) r.stale = stale({ ...roots, locale });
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
    .map((r) => `${r.locale} is marked reviewed but ${r.missing.length} files are not translated`);
}

export function reportLines(r: LocaleReport, showMissing: boolean): string[] {
  return [
    `${r.locale}: ${r.translated}/${r.total} files, ${r.errors.length} errors, ${r.stale.length} stale, ${r.warnings.length} to check by eye`,
    ...[...r.errors, ...r.stale, ...r.warnings, ...(showMissing ? r.missing.map((f) => `${r.locale}/${f} is missing`) : [])].map((l) => `  ${l}`),
  ];
}

function fail(message: string): never {
  console.error(message);
  process.exit(1);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const words = args.filter((a) => !a.startsWith('--'));
  if (args.includes('--lock')) {
    const [locale, ...files] = words;
    if (!locale || !isLocale(locale) || locale === 'en') fail('Usage: npm run translations:lock -- <language> [files...]');
    try {
      lockFiles({ ...DEFAULT_ROOTS, locale, files: files.length ? files : undefined });
    } catch (e) {
      fail((e as Error).message);
    }
    console.log(`Locked ${files.length ? files.join(', ') : 'every translated file'} for ${locale}.`);
  } else {
    const unknown = words.filter((w) => !isLocale(w) || w === 'en');
    if (unknown.length) fail(`Not a translated language: ${unknown.join(', ')}`);
    const report = translationReport({ locales: words.length ? (words as Locale[]) : undefined });
    for (const r of report) for (const line of reportLines(r, args.includes('--missing'))) console.log(line);
    if (translationProblems(report).length) process.exit(1);
  }
}
