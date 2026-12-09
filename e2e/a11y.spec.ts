import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { localeEnabled } from '../src/config/switches';

// Arabic and Japanese come back here when they are turned on; until then they have no pages.
const PATHS = ['/en/', '/ar/', '/fr/', '/ja/', '/en/does-not-exist/', '/'].filter((p) => !/^\/(ar|ja)\//.test(p) || localeEnabled(p.slice(1, 3) as 'ar' | 'ja'));
for (const path of PATHS) {
  test(`no accessibility violations on ${path}`, async ({ page }) => {
    await page.goto(path);
    // The home hero's cards fade from one moment to the next. Caught half-way through a fade, their text is paler
    // than it ever rests, and axe reports its contrast. The check is of the page at rest, so the hero is held still.
    await page.addStyleTag({ content: '.hero-slide { animation: none !important; }' });
    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
    expect(results.violations.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
  });
}

test('no accessibility violations with the mobile menu open', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/en/');
  await page.getByRole('button', { name: 'Open menu' }).click();
  const results = await new AxeBuilder({ page }).analyze();
  expect(results.violations.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
});
