import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { translationReport, type LocaleReport } from '../../scripts/check-translations';
import { LOCALE_CODES, READY_LANGUAGES, type Locale } from '../../src/config/locales';
import { HELP_LOCALES } from '../../src/lib/paths';

/**
 * The real site, not a fixture. Every language that has been translated must follow every change to the English
 * site: a new English file must exist in it, a changed English string must be retranslated and, after translating,
 * locked again file by file (`npm run translations:lock -- <language> <file>`), and nothing in it may be broken. So an
 * update to the website passes only when all its translations are updated with it.
 * Only the languages the site offers (data/console/languages.json) are held to this: one left out of that list has no
 * pages, so its files can fall behind until it is offered again.
 *
 * A language is either whole or not started: one file in `content/<code>/` (or a `messages/<code>.json`) puts it
 * under this rule. `npm run check:translations -- <language> --missing` lists what a failing language lacks.
 */
/** The languages the site offers (data/console/languages.json). A started language left out of it has no pages and is not checked. */
const SHIPPED: readonly Locale[] = READY_LANGUAGES.filter((c) => c !== 'en');

const hasJson = (dir: string): boolean =>
  existsSync(dir) && readdirSync(dir, { withFileTypes: true }).some((e) => (e.isDirectory() ? hasJson(join(dir, e.name)) : e.name.endsWith('.json')));
const hasMessages = (code: string) => {
  const file = join('messages', `${code}.json`);
  return existsSync(file) && !/^\s*\{\s*\}\s*$/.test(readFileSync(file, 'utf8'));
};
/** The started languages, read from the folders that exist so each gets its own named tests before the report runs. */
const startedOnDisk = LOCALE_CODES.filter((c) => c !== 'en' && (hasJson(join('content', c)) || hasMessages(c)));

// The report takes about half a minute: built once, and a crash in it is one named failure, not a broken file.
let report: LocaleReport[] | undefined;
let crash: unknown;
beforeAll(() => {
  try {
    report = translationReport({ termWarnings: false });
  } catch (e) {
    crash = e;
  }
}, 180_000);

const of = (code: string): LocaleReport | undefined => {
  if (!report) throw new Error('The translation report did not run: see "the translation report runs".');
  return report.find((r) => r.locale === code);
};
const first = (lines: string[]) => lines.slice(0, 20);

describe('every translated language follows the English site', () => {
  it('the translation report runs', () => {
    expect(crash, String((crash as Error | undefined)?.stack ?? crash)).toBeUndefined();
  });

  it.each(SHIPPED)('%s is still translated', (code) => {
    expect(of(code)?.translated ?? 0, `${code} has no translated files`).toBeGreaterThan(0);
  });

  it.each(HELP_LOCALES.filter((c) => SHIPPED.includes(c)))('%s, whose help centre is published, is still translated', (code) => {
    expect(of(code)?.translated ?? 0, `${code} is in HELP_LOCALES but has no translated files`).toBeGreaterThan(0);
  });

  it('finds the same started languages on disk as in the report', () => {
    expect(of('fr') && report!.filter((r) => r.translated > 0).map((r) => r.locale).sort()).toEqual([...startedOnDisk].sort());
  });

  describe.each(startedOnDisk.filter((c) => SHIPPED.includes(c)))('%s', (code) => {
    it('has every English file', () => {
      const r = of(code)!;
      expect(first(r.missing), `${r.missing.length} English files are not translated`).toEqual([]);
      expect(r.translated).toBe(r.total);
    });

    it('has no English change waiting to be translated', () => {
      const r = of(code)!;
      expect(first(r.stale), `${r.stale.length} strings changed in English since they were translated`).toEqual([]);
    });

    it('has no broken translation', () => {
      const r = of(code)!;
      expect(first(r.errors), `${r.errors.length} errors`).toEqual([]);
    });

    it('has its help centre published', () => {
      expect(HELP_LOCALES).toContain(code);
    });
  });
});
