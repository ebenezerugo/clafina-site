import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

// Two builds are tested. The usual one has no API address (CLAFINA_API_URL), so it has no plans to show and names
// none. With E2E_PRICES=1 the build and the browser read a price list (scripts/serve-prices.mjs): the plans in it are
// made up, so whatever shows came from the list.
const priced = process.env.E2E_PRICES === '1';

test.describe('with no price list', () => {
  test.skip(priced, 'the build has a price list');
  test('names no plan and leads to the app', async ({ page }) => {
    for (const path of ['/en/pricing/', '/en/pricing/compare/']) {
      await page.goto(path);
      await expect(page.getByTestId('no-plans')).toHaveText('See prices in the app');
      await expect(page.getByTestId('no-plans')).toHaveAttribute('href', /\/signup\?lang=en$/);
      await expect(page.locator('[data-testid^="price-"]')).toHaveCount(0);
    }
  });
  test('the chosen country travels into sign-up, from the page or the footer, with storage blocked', async ({ browser }) => {
    const ctx = await browser.newContext();
    await ctx.addInitScript(() => { Object.defineProperty(window, 'localStorage', { get() { throw new Error('blocked'); } }); });
    const page = await ctx.newPage();
    await page.goto('/en/pricing/');
    await page.getByLabel('Prices for').selectOption('ng');
    await expect(page.getByTestId('no-plans')).toHaveAttribute('href', /country=NG/);
    await page.goto('/en/pricing/');
    await page.locator('footer').getByLabel('Country').selectOption('ng');
    await expect(page.getByTestId('no-plans')).toHaveAttribute('href', /country=NG/);
    await ctx.close();
  });
});

test.describe('with the Console’s price list', () => {
  test.skip(!priced, 'the build has no price list');
  test('shows exactly its plans, with their conditions, and starts sign-up on the one chosen', async ({ page }) => {
    await page.goto('/en/pricing/');
    await expect(page.locator('main h2')).toHaveText(['Solo', 'Team of ten', 'Group', 'Questions about pricing']);
    await expect(page.getByTestId('price-solo')).toHaveText('Free');
    await expect(page.getByTestId('price-group')).toHaveText('Talk to us');
    await expect(page.getByTestId('cta-group')).not.toHaveAttribute('href', /signup/);
    await page.getByLabel('Prices for').selectOption('ng');
    await expect(page.getByTestId('price-team-10')).toHaveText('₦12,000');
    await expect(page.getByTestId('trial-team-10')).toHaveText('14-day free trial');
    await expect(page.getByTestId('cta-team-10')).toHaveAttribute('href', /plan=team-10&term=month&lang=en&country=NG/);
    await expect(page.getByText('People per place: 10')).toBeVisible();
  });
  test('compares what each plan allows and includes', async ({ page }) => {
    await page.goto('/en/pricing/compare/');
    await expect(page.getByRole('columnheader', { name: 'Team of ten' })).toBeVisible();
    await expect(page.getByRole('row', { name: /^API and webhooks/ })).toHaveText(/Included.*Not included.*Included/);
    await expect(page.getByRole('row', { name: /^Sign-ins at once/ })).toContainText('No limit');
  });
});

test('the compare table scrolls inside its box on phones', async ({ page }) => {
  test.skip(!priced, 'no plans to compare');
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
