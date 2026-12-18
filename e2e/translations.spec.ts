import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';

const PAGES = ['', 'pricing/', 'platform/', 'product/finance/', 'industries/accommodation/', 'help/', 'help/sales/', 'help/sales/send-an-invoice/'];
const ENDONYMS: Record<string, string> = { fr: 'Français', es: 'Español', pt: 'Português', pcm: 'Naijá', ha: 'Hausa', yo: 'Yorùbá', ig: 'Igbo', de: 'Deutsch' };
/** Only the languages the site offers have pages (data/console/languages.json). */
const OFFERED: string[] = JSON.parse(readFileSync('data/console/languages.json', 'utf8')).languages;
const LANGUAGES = Object.fromEntries(Object.entries(ENDONYMS).filter(([l]) => OFFERED.includes(l)));

for (const l of Object.keys(LANGUAGES)) {
  test(`${l}: the page says its language and is a draft, the help centre too`, async ({ page }) => {
    for (const p of ['', 'help/', 'help/sales/send-an-invoice/']) {
      await page.goto(`/${l}/${p}`);
      await expect(page.locator('html'), `/${l}/${p}`).toHaveAttribute('lang', l);
      await expect(page.locator('meta[name="robots"]'), `/${l}/${p}`).toHaveAttribute('content', /noindex/);
    }
  });

  test(`${l}: the home headline is not the English one`, async ({ page }) => {
    await page.goto('/en/');
    const english = (await page.getByRole('heading', { level: 1 }).innerText()).trim();
    await page.goto(`/${l}/`);
    const translated = (await page.getByRole('heading', { level: 1 }).innerText()).trim();
    expect(translated).not.toBe('');
    expect(translated).not.toBe(english);
  });

  test(`${l}: no raw token reaches a reader`, async ({ page }) => {
    test.setTimeout(90_000);
    for (const p of PAGES) {
      await page.goto(`/${l}/${p}`);
      await expect(page.locator('body'), `/${l}/${p}`).not.toContainText('⟦');
    }
  });

  test(`${l}: a help module page says "your business" in its own language`, async ({ page }) => {
    // Nigerian Pidgin says "your business" and "your places" itself: the English words are its own.
    test.skip(l === 'pcm', 'Pidgin shares these words with English');
    await page.goto(`/${l}/help/accommodation/`);
    await expect(page.locator('main')).not.toContainText(/your (business|places|currency|country)/i);
  });

  test(`${l}: nothing scrolls sideways on a phone`, async ({ page }) => {
    test.setTimeout(90_000);
    await page.setViewportSize({ width: 390, height: 844 });
    for (const p of PAGES) {
      await page.goto(`/${l}/${p}`);
      const [scroll, client] = await page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]);
      expect(scroll, `/${l}/${p}`).toBeLessThanOrEqual(client);
    }
  });

  test(`${l}: the header fits at 1024px`, async ({ page }) => {
    await page.setViewportSize({ width: 1024, height: 768 });
    await page.goto(`/${l}/`);
    const result = await page.evaluate(() => {
      const header = document.querySelector('header')!;
      const wrapped: string[] = [];
      for (const el of header.querySelectorAll('a, button')) {
        const r = el.getBoundingClientRect();
        if (!r.width) continue;
        const lineHeight = parseFloat(getComputedStyle(el).lineHeight) || parseFloat(getComputedStyle(el).fontSize) * 1.5;
        // Text is on one line when its box is no taller than a line (icons and padding allowed for).
        const range = document.createRange();
        range.selectNodeContents(el);
        const lines = new Set([...range.getClientRects()].filter((q) => q.width > 0).map((q) => Math.round(q.top / (lineHeight * 0.6))));
        if (lines.size > 1) wrapped.push(`${el.textContent?.trim()}`);
      }
      return { scroll: header.scrollWidth, client: header.clientWidth, wrapped };
    });
    expect(result.scroll).toBeLessThanOrEqual(result.client);
    expect(result.wrapped).toEqual([]);
  });

  test(`${l}: the language switcher keeps the page`, async ({ page }) => {
    await page.goto('/en/pricing/');
    await page.getByRole('button', { name: /Language/ }).click();
    await page.getByRole('link', { name: LANGUAGES[l], exact: true }).click();
    await expect(page).toHaveURL(new RegExp(`/${l}/pricing/$`));
  });
}
