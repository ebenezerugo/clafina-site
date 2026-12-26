import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';

const artwork = readFileSync('public/illustrations/characters/presenter-animated.svg', 'utf8');

test.beforeEach(async ({ page }) => { await page.setContent(artwork); });

test('the animated presenter retains the source vector paths with no raster content', async ({ page }) => {
  await expect(page.locator('#source-artwork > path')).toHaveCount(2121);
  await expect(page.locator('image, foreignObject, script')).toHaveCount(0);
  await expect(page.locator('svg')).toHaveAttribute('viewBox', '-18 -12 1360 1235');
  expect(await page.evaluate(() => [...document.querySelectorAll('[clip-path]')].every((node) => {
    const id = node.getAttribute('clip-path')?.match(/#([^\)]+)/)?.[1];
    return !!id && !!document.getElementById(id);
  }))).toBe(true);
});

test('head and arm move independently and the eyelids close during a blink', async ({ page }) => {
  const frames = await page.evaluate(() => {
    const animations = document.getAnimations();
    const sample = (time: number) => {
      animations.forEach((animation) => { animation.pause(); animation.currentTime = time; });
      return ['head', 'presenting-forearm', 'blink-mask'].map((id) => getComputedStyle(document.getElementById(id)!).transform);
    };
    return { count: animations.length, rest: sample(0), moving: sample(2800) };
  });
  expect(frames.count).toBe(4);
  for (let i = 0; i < 3; i++) expect(frames.moving[i]).not.toBe(frames.rest[i]);
  await page.locator('svg').evaluate((svg) => { svg.setAttribute('data-paused', 'true'); });
  expect(await page.locator('#head').evaluate((head) => getComputedStyle(head).animationPlayState)).toBe('paused');
});

test('reduced motion shows the complete still illustration with open eyes', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
  expect(await page.locator('#blinking-eyes').evaluate((eyes) => getComputedStyle(eyes).opacity)).toBe('0');
  await expect(page.getByRole('img')).toBeVisible();
});
