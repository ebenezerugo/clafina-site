import { describe, expect, it } from 'vitest';
import { loadMessages, missingKeys } from '@/i18n/messages';

describe('messages', () => {
  it('falls back to English for a key a language does not have yet', async () => {
    const en = await loadMessages('en');
    const sw = await loadMessages('sw');
    expect(sw.nav.product).toBe(en.nav.product);
  });
  it('lists the keys a language is missing', () => {
    expect(missingKeys('sw')).toContain('nav.product');
    expect(missingKeys('en')).toEqual([]);
  });
  it.each(['fr', 'es', 'pt', 'pcm', 'ha', 'yo', 'ig', 'de'] as const)('%s has every interface string', (l) => {
    expect(missingKeys(l)).toEqual([]);
  });
});
