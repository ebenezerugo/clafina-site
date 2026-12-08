import { describe, expect, it } from 'vitest';
import { checkContent, translationGaps } from '../../scripts/check-content';

// This fixture has no interface strings and no locks of its own: point both at folders that do not exist.
const OWN_ROOTS = { messagesRoot: 'test/fixtures/content/.no-messages', lockDir: 'test/fixtures/content/.no-locks' };

describe('checkContent', () => {
  const problems = checkContent('test/fixtures/content', 'preview', OWN_ROOTS);
  it('catches banned words', () => {
    expect(problems).toContain('en/bad.json hero.title uses banned word "seamless"');
  });
  it('catches exclamation marks', () => {
    expect(problems).toContain('en/bad.json hero.lede has an exclamation mark');
  });
  it('catches figures and compliance words outside a claim switch', () => {
    expect(problems).toContain('en/bad.json features[0].text says "99.9%" outside a claim');
    expect(problems.some((p) => p.includes('features[1]'))).toBe(false);
  });
  it('requires a labelled illustrative business on every story', () => {
    expect(problems).toContain('en/story.json has no labelled illustrative business');
  });
  it('catches the dropped taglines', () => {
    expect(checkContent('test/fixtures/content-taglines', 'preview')).toEqual(['en/tagline.json hero.title uses a dropped tagline']);
  });
  // The whole translation report runs on every language: far longer than the default 5 s.
  it('passes the real content', { timeout: 120_000 }, () => {
    expect(checkContent('content', 'preview')).toEqual([]);
  });
  it('fails on keys a translation is missing, in every build mode', () => {
    expect(problems).toContain('fr/bad.json hero.lede is missing');
    expect(problems).toContain('fr/bad.json features is missing');
  });
  it('fails on a translation that has never been locked', () => {
    expect(problems).toContain('fr/bad.json is not locked');
    expect(problems.filter((p) => p.startsWith('fr/'))).toEqual(['fr/bad.json hero.lede is missing', 'fr/bad.json features is missing', 'fr/bad.json is not locked']);
  });
  it('lists files a translation is missing, and leaves missing keys to the report', () => {
    expect(translationGaps('test/fixtures/content')).toEqual(['fr/story.json is missing']);
  });
});

describe('claim and pre-launch names', () => {
  const problems = checkContent('test/fixtures/content-claims', 'preview');
  it('rejects a misspelt claim switch', () => {
    expect(problems).toContain('en/page.json items[0] names unknown claim switch "claims.uptme"');
  });
  it('rejects an unknown pre-launch area', () => {
    expect(problems).toContain('en/page.json items[1] names unknown pre-launch area "industry-nope"');
  });
  it('accepts real names', () => {
    expect(problems.some((p) => p.includes('items[2]'))).toBe(false);
  });
});

describe('screen content', () => {
  it('requires the illustrative mark and keeps copy rules, but allows figures', () => {
    expect(checkContent('test/fixtures/content-screens', 'preview')).toEqual([
      'en/screens/bang.json title has an exclamation mark',
      'en/screens/no-label.json is not marked illustrative',
    ]);
  });
});

describe('screen specs in content', () => {
  it('reports spec problems with the file and path', () => {
    expect(checkContent('test/fixtures/content-specs', 'preview')).toEqual(['en/screens/bad-spec.json blocks.0.rows.0 has 1 cells for 2 columns']);
  });
});
