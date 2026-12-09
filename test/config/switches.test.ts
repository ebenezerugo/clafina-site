import { afterEach, describe, expect, it } from 'vitest';
import { SWITCHES, isOn, mentionable, localeEnabled, localeIndexed, pageAvailable, type SwitchKey } from '@/config/switches';
import { buildMode } from '@/lib/build-mode';

afterEach(() => { delete process.env.CLAFINA_BUILD; });

describe('switches', () => {
  it('turns every switch on in preview', () => {
    expect(isOn('features.newsletter', 'preview')).toBe(true);
    expect(isOn('features.deepLinks', 'preview')).toBe(true);
  });
  it('reads the stored value in production', () => {
    expect(isOn('features.deepLinks', 'production')).toBe(false);
    expect(isOn('prelaunch.features', 'production')).toBe(true);
  });
  it('fails loudly on a misspelt switch', () => {
    expect(() => isOn('features.newslettr' as SwitchKey)).toThrow('Unknown switch: features.newslettr');
    expect(() => isOn('sections.nothing' as SwitchKey)).toThrow('Unknown switch: sections.nothing');
  });
  it('only shows pages that are built and switched on', () => {
    SWITCHES.pages['solution-owners'].on = false;
    try { expect(pageAvailable('solution-owners', 'production')).toBe(false); } finally { SWITCHES.pages['solution-owners'].on = true; }
    expect(pageAvailable('home', 'production')).toBe(true);
    expect(() => pageAvailable('nope', 'preview')).toThrow('Unknown page: nope');
  });
  it('hides a pre-launch page with its pre-launch switch', () => {
    expect(pageAvailable('product-email', 'production')).toBe(true);
    SWITCHES.prelaunch['product-email'].on = false;
    try {
      expect(pageAvailable('product-email', 'production')).toBe(false);
      expect(pageAvailable('product-email', 'preview')).toBe(true);
      expect(mentionable('product-email', 'production')).toBe(false);
      expect(mentionable('industry-farm', 'production')).toBe(true);
    } finally {
      SWITCHES.prelaunch['product-email'].on = true;
    }
    SWITCHES.prelaunch.features.on = false;
    try { expect(pageAvailable('product-email', 'production')).toBe(false); } finally { SWITCHES.prelaunch.features.on = true; }
  });
  it('indexes only reviewed languages that are on', () => {
    expect(localeEnabled('yo')).toBe(true);
    expect(localeIndexed('yo')).toBe(false);
    expect(localeIndexed('en')).toBe(true);
  });
});

describe('buildMode', () => {
  it('defaults to preview', () => { expect(buildMode()).toBe('preview'); });
  it('reads production', () => { process.env.CLAFINA_BUILD = 'production'; expect(buildMode()).toBe('production'); });
  it('refuses anything else', () => { process.env.CLAFINA_BUILD = 'staging'; expect(() => buildMode()).toThrow('CLAFINA_BUILD must be preview or production, got staging'); });
});
