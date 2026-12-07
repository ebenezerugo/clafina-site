import { describe, expect, it } from 'vitest';
import { translationReport, type LocaleReport } from '../../scripts/check-translations';
import { HELP_LOCALES } from '../../src/lib/paths';

/**
 * The real site, not a fixture. Every language that has been translated must follow every change to the English
 * site: a new English file must exist in it, a changed English string must be retranslated and locked again
 * (`npm run translations:lock -- <language>`), and nothing in it may be broken. So an update to the website passes
 * only when all its translations are updated with it.
 *
 * A language is either whole or not started: one file in `content/<code>/` (or a `messages/<code>.json`) puts it
 * under this rule. `npm run check:translations -- <language> --missing` lists what a failing language lacks.
 */
const SHIPPED = ['fr', 'es', 'pt'] as const;

const report = translationReport();
const started = report.filter((r) => r.translated > 0);
const first = (lines: string[]) => lines.slice(0, 20);
const of = (code: string): LocaleReport | undefined => report.find((r) => r.locale === code);

describe('every translated language follows the English site', () => {
  it.each(SHIPPED)('%s is still translated', (code) => {
    expect(of(code)?.translated ?? 0, `${code} has no translated files`).toBeGreaterThan(0);
  });

  it('has at least the shipped languages to check', () => {
    expect(started.map((r) => r.locale)).toEqual(expect.arrayContaining([...SHIPPED]));
  });

  describe.each(started.map((r) => [r.locale, r] as const))('%s', (_code, r) => {
    it('has every English file', () => {
      expect(first(r.missing), `${r.missing.length} English files are not translated`).toEqual([]);
      expect(r.translated).toBe(r.total);
    });

    it('has no English change waiting to be translated', () => {
      expect(first(r.stale), `${r.stale.length} strings changed in English since they were translated`).toEqual([]);
    });

    it('has no broken translation', () => {
      expect(first(r.errors), `${r.errors.length} errors`).toEqual([]);
    });

    it('has its help centre published', () => {
      expect(HELP_LOCALES).toContain(r.locale);
    });
  });
});
