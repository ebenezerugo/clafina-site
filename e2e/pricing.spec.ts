import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

// The e2e build has no Console address (CLAFINA_CONSOLE_URL), so it shows the plans without prices: the prices
// themselves are covered by test/lib/prices.test.ts.
test('with no prices to read, the plans show and say where to see prices', async ({ page }) => {
  await page.goto('/en/pricing/');
  await expect(page.getByTestId('price-free')).toHaveText('Free');
  await expect(page.getByTestId('price-starter')).toHaveText('See prices in the app');
  await expect(page.getByTestId('price-growth')).toHaveText('See prices in the app');
  await expect(page.getByTestId('price-enterprise')).toHaveText('Talk to us');
});

test('the chosen country travels into sign-up', async ({ page }) => {
  await page.goto('/en/pricing/');
  await expect(page.getByTestId('cta-growth')).not.toHaveAttribute('href', /country=/);
  await page.getByLabel('Prices for').selectOption('ng');
  await expect(page.getByTestId('cta-growth')).toHaveAttribute('href', /country=NG/);
});

test('the country chosen in the footer changes the links too', async ({ page }) => {
  await page.goto('/en/pricing/');
  await page.locator('footer').getByLabel('Country').selectOption('ng');
  await expect(page.getByTestId('cta-growth')).toHaveAttribute('href', /country=NG/);
});

test('pricing works with storage blocked', async ({ browser }) => {
  const ctx = await browser.newContext();
  await ctx.addInitScript(() => { Object.defineProperty(window, 'localStorage', { get() { throw new Error('blocked'); } }); });
  const page = await ctx.newPage();
  await page.goto('/en/pricing/');
  await expect(page.getByTestId('price-free')).toHaveText('Free');
  await page.getByLabel('Prices for').selectOption('ng');
  await expect(page.getByTestId('cta-growth')).toHaveAttribute('href', /country=NG/);
  await ctx.close();
});

test('Start on a plan carries the plan and term into sign-up; Enterprise talks to sales', async ({ page }) => {
  await page.goto('/en/pricing/');
  await expect(page.getByTestId('cta-growth')).toHaveAttribute('href', /plan=growth&term=month/);
  await expect(page.getByTestId('cta-starter')).toHaveAttribute('href', /plan=starter&term=month/);
  await expect(page.getByTestId('cta-enterprise')).not.toHaveAttribute('href', /signup/);
});

test('the compare table scrolls inside its box on phones', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/en/pricing/compare/');
  await expect(page.getByRole('table')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});

test('pricing pages have no accessibility violations', async ({ page }) => {
  for (const path of ['/en/pricing/', '/en/pricing/compare/']) {
    await page.goto(path);
    expect((await new AxeBuilder({ page }).analyze()).violations.map((v) => v.id)).toEqual([]);
  }
});

test('Pricing appears in the header once it exists', async ({ page }) => {
  await page.goto('/en/');
  await expect(page.locator('header').getByRole('link', { name: 'Pricing' })).toHaveAttribute('href', '/en/pricing/');
});
