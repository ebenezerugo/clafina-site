import { expect, test } from '@playwright/test';

test('an unknown language shows the 404 page', async ({ page }) => {
  const response = await page.goto('/xx/');
  expect(response?.status()).toBe(404);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('We can’t find that page'.replace('’', "'"));
});

test('a missing page in a language shows that language’s 404 page', async ({ page }) => {
  // Swahili is not translated yet, so its 404 page still reads English while it carries the language.
  const response = await page.goto('/sw/does-not-exist/');
  expect(response?.status()).toBe(404);
  await expect(page.locator('html')).toHaveAttribute('lang', 'sw');
  await expect(page.getByRole('link', { name: 'Go to the home page' })).toHaveAttribute('href', '/sw/');
});
