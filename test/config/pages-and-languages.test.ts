import { afterEach, describe, expect, it } from 'vitest';
import { localeEnabled, localeIndexed } from '@/config/locales';
import { pageAvailable } from '@/config/routes';
import { buildMode } from '@/lib/build-mode';

afterEach(() => { delete process.env.CLAFINA_BUILD; });

describe('pages', () => {
  it('shows built pages, and keeps preview-only pages out of production', () => {
    expect(pageAvailable('home', 'production')).toBe(true);
    expect(pageAvailable('product-email', 'production')).toBe(true);
    expect(pageAvailable('screens', 'preview')).toBe(true);
    expect(pageAvailable('screens', 'production')).toBe(false);
    expect(() => pageAvailable('nope', 'preview')).toThrow('Unknown page: nope');
  });
});

describe('languages', () => {
  it('has pages only for languages translated in full, and indexes only reviewed ones', () => {
    expect(localeEnabled('yo')).toBe(true);
    expect(localeEnabled('sw')).toBe(false);
    expect(localeIndexed('yo')).toBe(false);
    expect(localeIndexed('en')).toBe(true);
  });
});

describe('buildMode', () => {
  it('defaults to preview', () => { expect(buildMode()).toBe('preview'); });
  it('reads production', () => { process.env.CLAFINA_BUILD = 'production'; expect(buildMode()).toBe('production'); });
  it('refuses anything else', () => { process.env.CLAFINA_BUILD = 'staging'; expect(() => buildMode()).toThrow('CLAFINA_BUILD must be preview or production, got staging'); });
});
