import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

// Two builds are tested. The usual one has no API address (CLAFINA_API_URL), so it has no plans to show and names
// none. With E2E_PRICES=1 the build and the browser read a price list (scripts/serve-prices.mjs): the plans in it are
// made up, so whatever shows came from the list.
const priced = process.env.E2E_PRICES === '1';

test('sign-up links keep the address this site was built with once the browser draws them', async ({ page, request }) => {
  const built = (await (await request.get('/en/pricing/')).text()).match(/href="(https:\/\/[^"?]*)\?[^"]*"[^>]*data-signup/)?.[1];
  expect(built).toBeTruthy();
  await page.goto('/en/pricing/?country=NG');
  const links = page.locator('main a[data-signup]');
  await expect(links.first()).toHaveAttribute('href', /country=NG/);
  for (const link of await links.all()) expect((await link.getAttribute('href'))?.split('?')[0]).toBe(built);
});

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
  test('the visitor’s country travels into sign-up, with nothing to choose', async ({ page }) => {
    await page.goto('/en/pricing/?country=NG');
    await expect(page.getByTestId('no-plans')).toHaveAttribute('href', /country=NG/);
    await expect(page.locator('main select, footer select[id*="country" i]')).toHaveCount(0);
  });
});

test.describe('with the Console’s price list', () => {
  test.skip(!priced, 'the build has no price list');
  test('shows exactly its plans, with their conditions, and starts sign-up on the one chosen', async ({ page }) => {
    await page.goto('/en/pricing/');
    await expect(page.locator('main h3')).toHaveText(['Solo', 'Team of ten', 'Group']);
    await expect(page.getByTestId('price-solo')).toHaveText('Free');
    await expect(page.getByTestId('price-group')).toHaveText('Talk to us');
    await expect(page.getByTestId('cta-group')).not.toHaveAttribute('href', /signup/);
    await expect(page.getByTestId('price-team-10')).toHaveText('$15');
  });
  test('shows the visitor’s own country’s money, and never another’s first', async ({ page }) => {
    await page.route('**/api/where', async (r) => { await new Promise((ok) => setTimeout(ok, 600)); await r.fulfill({ json: { country: 'NG' } }); });
    await page.goto('/en/pricing/');
    await expect(page.getByTestId('price-team-10').locator('.pp-money')).toBeHidden();
    await expect(page.getByTestId('price-team-10')).toHaveText('₦12,000');
    await expect(page.getByTestId('price-team-10').locator('.pp-money')).toBeVisible();
    await expect(page.getByTestId('cta-team-10')).toHaveText('Try free for 14 days');
    await expect(page.getByTestId('cta-team-10')).toHaveAttribute('href', /plan=team-10&term=month&lang=en&country=NG/);
    await page.getByTestId('term-year').check();
    await expect(page.getByTestId('price-team-10')).toHaveText('₦10,000');
    await expect(page.getByTestId('plan-team-10')).toContainText('₦120,000');
  });
  test('says which plan holds a business of a size, and what it costs', async ({ page }) => {
    await page.goto('/en/pricing/');
    await expect(page.getByTestId('fits')).toHaveText('Team of ten fits you. That is $45 a month for 3 places.');
    for (const less of ['One place fewer', 'One place fewer', 'One person fewer', 'One person fewer', 'One person fewer', 'One person fewer']) await page.getByRole('button', { name: less }).click();
    await expect(page.getByTestId('fits')).toHaveText('Solo fits you. It costs nothing.');
    await expect(page.getByTestId('plan-solo')).toContainText('Fits your business');
  });
  test('compares what each plan allows and includes, in areas that open and close', async ({ page }) => {
    for (const path of ['/en/pricing/', '/en/pricing/compare/']) {
      await page.goto(path);
      await expect(page.getByTestId('area-money').locator('summary')).toHaveText('Money2 features · On every plan');
      const sales = page.getByTestId('area-customers');
      await sales.locator('summary').click();
      await expect(sales.getByRole('row', { name: /^Quotations and invoices/ })).toHaveText(/20 invoices a month500 invoices a monththen \$1 for each 100 moreYes/);
      await expect(sales.getByRole('row', { name: /^Online shop/ })).toHaveText(/NoUp to 3 shopsYes/);
    }
  });
  test('on a phone the cards swipe and one plan is compared at a time', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/en/pricing/');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
    const row = page.getByTestId('area-size').getByRole('row', { name: /^People in each place/ });
    await expect(row.locator('td:visible')).toHaveText(['10']);
    await page.getByRole('radio', { name: 'Solo' }).check();
    await expect(row.locator('td:visible')).toHaveText(['2']);
  });
});

test('pricing pages have no accessibility violations', async ({ page }) => {
  for (const colorScheme of ['light', 'dark'] as const) for (const path of ['/en/pricing/', '/en/pricing/compare/']) {
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    await page.goto(path);
    expect((await new AxeBuilder({ page }).analyze()).violations.map((v) => `${v.id}: ${v.nodes[0]?.target}`)).toEqual([]);
  }
});

test('Pricing appears in the header once it exists', async ({ page }) => {
  await page.goto('/en/');
  await expect(page.locator('header').getByRole('link', { name: 'Pricing' })).toHaveAttribute('href', '/en/pricing/');
});
