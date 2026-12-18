import { expect, test } from '@playwright/test';

test('an unknown language shows the 404 page', async ({ page }) => {
  const response = await page.goto('/xx/');
  expect(response?.status()).toBe(404);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('We can’t find that page'.replace('’', "'"));
});

test('a missing page in a language shows that language’s 404 page', async ({ page }) => {
  const response = await page.goto('/fr/does-not-exist/');
  expect(response?.status()).toBe(404);
  await expect(page.locator('html')).toHaveAttribute('lang', 'fr');
  await expect(page.getByRole('link', { name: "Aller à la page d'accueil" })).toHaveAttribute('href', '/fr/');
});

test('a language still being translated has no pages and is not offered', async ({ page }) => {
  // Swahili is not finished, so it is switched off: its address is a 404 and the language menu leaves it out.
  expect((await page.goto('/sw/'))?.status()).toBe(404);
  await page.goto('/en/');
  await page.getByRole('button', { name: /Language/ }).click();
  await expect(page.getByRole('link', { name: 'Français' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Kiswahili' })).toHaveCount(0);
});
