import { expect, test } from '@playwright/test';

test('selecting a sale stage synchronizes the picture and pauses playback', async ({ page }) => {
  await page.goto('/en/');
  const summary = page.locator('#one-record');
  await summary.scrollIntoViewIfNeeded();
  await summary.getByRole('button', { name: /The papers write themselves/ }).click();
  await expect(summary.getByRole('button', { name: /The papers write themselves/ })).toHaveAttribute('aria-current', 'step');
  await expect(summary.getByRole('img')).toHaveAttribute('aria-label', 'The papers write themselves');
  await expect(summary.getByRole('button', { name: 'Play the story' })).toBeVisible();
  await summary.getByRole('button', { name: /Paid, and the books agree/ }).focus();
  await page.keyboard.press('Enter');
  await expect(summary.getByRole('img')).toHaveAttribute('aria-label', 'Paid, and the books agree');
  await expect(summary.getByRole('link', { name: 'Follow one sale, start to finish' })).toHaveAttribute('href', /journey-of-a-quote/);
});

test('playback begins in view and the pause control freezes the scene', async ({ page }) => {
  await page.goto('/en/');
  const summary = page.locator('#one-record');
  await summary.scrollIntoViewIfNeeded();
  await expect(summary.getByRole('button', { name: 'Pause', exact: true })).toBeVisible();
  await summary.getByRole('button', { name: 'Pause', exact: true }).click();
  await expect(summary.locator('.sale-summary')).toHaveAttribute('data-running', 'false');
  expect(await summary.locator('.summary-paper').first().evaluate((el) => getComputedStyle(el).animationPlayState)).toBe('paused');
  await summary.getByRole('button', { name: 'Play the story' }).click();
  await expect(summary.locator('.sale-summary')).toHaveAttribute('data-running', 'true');
  await page.locator('#hero').scrollIntoViewIfNeeded();
  await expect(summary.locator('.sale-summary')).toHaveAttribute('data-running', 'false');
});

test('reduced motion stays still and mobile layout fits', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/en/');
  const summary = page.locator('#one-record');
  await summary.scrollIntoViewIfNeeded();
  await expect(summary.getByRole('button', { name: 'Play the story' })).toBeVisible();
  await expect(summary.locator('.sale-summary')).toHaveAttribute('data-running', 'false');
  await summary.getByRole('button', { name: /Stock and delivery follow/ }).click();
  await expect(summary.getByRole('img')).toHaveAttribute('aria-label', 'Stock and delivery follow');
  expect(await summary.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
});

test('the story advances through all four stages and stops at payment', async ({ page }) => {
  await page.clock.install();
  await page.goto('/en/');
  const summary = page.locator('#one-record');
  await summary.scrollIntoViewIfNeeded();
  await expect(summary.locator('.sale-summary')).toHaveAttribute('data-running', 'true');
  for (const title of ['The papers write themselves', 'Stock and delivery follow', 'Paid, and the books agree']) {
    await page.clock.runFor(7100);
    await expect(summary.getByRole('img')).toHaveAttribute('aria-label', title);
  }
  await page.clock.runFor(7100);
  await expect(summary.getByRole('button', { name: 'Play the story' })).toBeVisible();
  await expect(summary.getByRole('img')).toHaveAttribute('aria-label', 'Paid, and the books agree');
});

test('the illustration and explanations remain readable without JavaScript', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto('/en/');
  const summary = page.locator('#one-record');
  await expect(summary.getByRole('img')).toBeVisible();
  await expect(summary.getByText('The price is agreed', { exact: true })).toBeVisible();
  await expect(summary.getByText('Paid, and the books agree', { exact: true })).toBeVisible();
  expect(await summary.locator('.summary-paper').evaluate((el) => getComputedStyle(el).animationName)).toBe('none');
  await context.close();
});
