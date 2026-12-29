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
    await expect(page.getByTestId('price-team-10')).toHaveText('$16.50');
  });
  test('shows the visitor’s own country’s money, and never another’s first', async ({ page }) => {
    await page.route('**/api/where', async (r) => { await new Promise((ok) => setTimeout(ok, 600)); await r.fulfill({ json: { country: 'NG' } }); });
    await page.goto('/en/pricing/');
    await expect(page.getByTestId('price-team-10').locator('.pp-money')).toBeHidden();
    await expect(page.getByTestId('price-team-10')).toHaveText('₦13,200');
    await expect(page.getByTestId('price-team-10').locator('.pp-money')).toBeVisible();
    await expect(page.getByTestId('cta-team-10')).toHaveText('Try free for 14 days');
    await expect(page.getByTestId('cta-team-10')).toHaveAttribute('href', /plan=team-10&term=month&lang=en&country=NG/);
    await page.getByTestId('term-year').check();
    await expect(page.getByTestId('price-team-10')).toHaveText('₦132,000');
    await expect(page.getByTestId('plan-team-10')).toContainText('a year');
    await expect(page.getByTestId('saving-team-10')).toHaveText('Save ₦26,400 a year');
    await expect(page.getByTestId('less-year')).toHaveText('-17%');
    await expect(page.getByTestId('fits')).toContainText('a year.');
    // The switch stands above the cards and below them, and either changes both.
    const [above, card, below] = await Promise.all(['term-year', 'price-team-10', 'term-year-below'].map(async (t) => (await page.getByTestId(t).boundingBox())!.y));
    expect(above! < card! && card! < below!).toBe(true);
    await expect(page.getByTestId('term-year-below')).toBeChecked();
    await page.getByTestId('term-month-below').check();
    await expect(page.getByTestId('term-month')).toBeChecked();
    await expect(page.getByTestId('price-team-10')).toHaveText('₦13,200');
  });
  test('crosses out the full price beside a discounted one, for the country that has the discount only', async ({ page }) => {
    await page.route('**/api/where', (r) => r.fulfill({ json: { country: 'NG' } }));
    await page.route('**/api/v1/reference/countries/NG/prices', async (r) => {
      const list = await (await r.fetch()).json();
      const team = list.plans[1];
      const charges = [{ ...team.charges[1], included: 2, bands: [{ upTo: 0, prices: { month: 400_000 }, full: { month: 2_100_000 } }] }];
      list.plans[1] = { ...team, fixed: { month: 1_500_000, full: { month: 7_000_000 } }, charges };
      await r.fulfill({ json: list });
    });
    await page.goto('/en/pricing/');
    await expect(page.getByTestId('price-team-10')).toHaveText('₦15,000');
    await expect(page.getByTestId('full-team-10')).toContainText('₦70,000');
    await expect(page.getByTestId('more-team-10')).toContainText('₦21,000');
    await expect(page.getByTestId('more-team-10')).toContainText('₦4,000 a month for each extra person');
    // An empty line keeps the prices of a row level.
    await expect(page.getByTestId('full-solo')).toHaveText('');
    if (process.env.SHOTS) await page.locator('.pp-card').nth(1).screenshot({ path: `${process.env.SHOTS}/site-discount.png` });
    await page.unroute('**/api/where');
    await page.route('**/api/where', (r) => r.fulfill({ json: { country: 'US' } }));
    await page.goto('/en/pricing/');
    await expect(page.getByTestId('price-team-10')).toHaveText('$16.50');
    await expect(page.locator('[data-testid^="full-"]')).toHaveCount(0);
  });
  test('says what each price holds, what one more costs, and any other charge by its own name', async ({ page }) => {
    await page.goto('/en/pricing/');
    await expect(page.getByTestId('covers-team-10')).toContainText('1 place');
    await expect(page.getByTestId('covers-team-10')).toContainText('1 person who signs in');
    await expect(page.getByTestId('more-team-10')).toContainText('$3 a month for each extra place');
    await expect(page.getByTestId('more-team-10')).toContainText('$1.50 a month for each extra person');
    await expect(page.getByTestId('costs-team-10').getByRole('listitem')).toHaveText(['Leaving fee$13.50Only if you cancel in the first 6 months']);
    await expect(page.getByTestId('more-solo')).toHaveCount(0);
  });
  test('says which plan holds a business of a size, and what it costs', async ({ page }) => {
    await page.goto('/en/pricing/');
    await expect(page.getByTestId('fits')).toHaveText('Team of ten fits you. That is $48 a month.');
    for (const less of ['One place fewer', 'One place fewer']) await page.getByRole('button', { name: less }).click();
    await page.getByRole('spinbutton', { name: 'People who sign in, in total' }).fill('2');
    await expect(page.getByTestId('fits')).toHaveText('Solo fits you. It costs nothing.');
    await expect(page.getByTestId('plan-solo')).toContainText('Fits your business');
  });
  test('takes the people and places the visitor set into sign-up, and none before they set any', async ({ page }) => {
    await page.goto('/en/pricing/');
    const button = page.getByTestId('cta-team-10');
    await expect(button).toHaveAttribute('href', /plan=team-10&term=month&lang=en/);
    await page.getByRole('button', { name: 'One person more' }).click();
    await expect(button).toHaveAttribute('href', /plan=team-10&term=month&people=19&places=3&lang=en/);
  });
  test('the size box draws the eye until it is used, and never for a visitor who asked for less motion', async ({ page }) => {
    const box = page.locator('.pp-size');
    const moving = (l: typeof box) => l.evaluate((e) => getComputedStyle(e).animationName);
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto('/en/pricing/');
    expect(await moving(box)).toBe('pp-glow');
    await page.getByRole('button', { name: 'One person more' }).click();
    expect(await moving(box)).toBe('none');
    expect(await moving(page.locator('.pp-answer'))).toBe('pp-pop');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.reload();
    expect(await moving(box)).toBe('none');
  });
  test('the buttons change the number shown, also after one was filled in without leaving the field', async ({ page }) => {
    await page.goto('/en/pricing/');
    const field = page.getByRole('spinbutton', { name: 'People who sign in, in total' });
    await field.evaluate((i: HTMLInputElement) => {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(i, '1');
      i.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await expect(field).toHaveValue('1');
    for (const shown of ['2', '3']) { await page.getByRole('button', { name: 'One person more' }).click(); await expect(field).toHaveValue(shown); }
    await page.getByRole('button', { name: 'One person fewer' }).click();
    await expect(field).toHaveValue('2');
  });
  test('suggests the smallest plan that holds the business, before its price is set and wherever it is listed', async ({ page }) => {
    await page.route('**/api/v1/reference/countries/*/prices', async (r) => {
      const list = await (await r.fetch()).json();
      const one = { ...list.plans[1], code: 'made-up-one', name: 'Made up one', fixed: null, charges: [], limits: { peoplePerPlace: 1, places: 1, signIns: 0 } };
      await r.fulfill({ json: { ...list, plans: [...list.plans.slice(1), one], table: [] } });
    });
    await page.goto('/en/pricing/');
    await expect(page.locator('.pp-card h3')).toHaveText(['Team of ten', 'Group', 'Made up one']);
    for (const less of ['One place fewer', 'One place fewer']) await page.getByRole('button', { name: less }).click();
    await page.getByRole('spinbutton', { name: 'People who sign in, in total' }).fill('1');
    await expect(page.getByTestId('fits')).toHaveText('Made up one fits you. We agree the price with you.');
    await expect(page.getByTestId('plan-made-up-one')).toContainText('Fits your business');
  });
  test('stands the plans in the middle, and slides when there are more than fit', async ({ page }) => {
    let many = 1;
    await page.route('**/api/v1/reference/countries/*/prices', async (r) => {
      const list = await (await r.fetch()).json();
      const plans = Array.from({ length: many }, (_, i) => ({ ...list.plans[1], code: `made-up-${i + 1}`, name: `Made up ${i + 1}`, limits: { peoplePerPlace: i + 1, places: 0, signIns: 0 } }));
      await r.fulfill({ json: { ...list, plans, table: [] } });
    });
    for (const [width, n] of [[1280, 1], [1280, 2], [1920, 1], [1920, 3], [1920, 4], [1920, 10], [390, 1], [390, 10]] as const) {
      many = n;
      await page.setViewportSize({ width, height: 900 });
      await page.goto('/en/pricing/');
      const cards = page.locator('.pp-card');
      await expect(cards).toHaveCount(n);
      const [first, last] = [(await cards.first().boundingBox())!, (await cards.last().boundingBox())!];
      const slides = await page.locator('.pp-dots').count();
      expect(slides, `${n} plans at ${width}`).toBe(n === 10 ? 1 : 0);
      const wide = await page.evaluate(() => document.documentElement.clientWidth);
      if (!slides) expect(Math.abs(first.x - (wide - last.x - last.width)), `${n} plans at ${width}`).toBeLessThanOrEqual(2);
      else {
        // The plan that fits 18 people in 3 places is the sixth: it opens in the middle, and both ends can be reached.
        await expect.poll(async () => { const fit = (await cards.nth(5).boundingBox())!; return Math.abs(fit.x + fit.width / 2 - wide / 2); }).toBeLessThanOrEqual(2);
        await page.locator('.pp-dots button').first().click();
        await expect.poll(async () => (await cards.first().boundingBox())!.x).toBeGreaterThanOrEqual(0);
        await page.locator('.pp-dots button').last().click();
        await expect.poll(async () => { const b = (await cards.last().boundingBox())!; return b.x + b.width; }).toBeLessThanOrEqual(wide);
      }
    }
  });
  test('stands each part of a plan level with the same part of the others, however long the words', async ({ page }) => {
    await page.route('**/api/v1/reference/countries/*/prices', async (r) => {
      const list = await (await r.fetch()).json();
      const about = ['Short.', 'For a business that also buys from suppliers, pays its staff every month and runs projects for its own customers.', ''];
      await r.fulfill({ json: { ...list, plans: list.plans.map((p: object, i: number) => ({ ...p, description: about[i] })) } });
    });
    await page.setViewportSize({ width: 1500, height: 1000 });
    await page.goto('/en/pricing/');
    await expect(page.getByTestId('plan-team-10')).toContainText('For a business that also buys');
    for (const part of ['.pp-price', '.pp-per', '.pp-button', '.pp-in', '.pp-gets']) {
      const tops = await page.locator(`.pp-card ${part}`).evaluateAll((all) => all.map((e) => Math.round(e.getBoundingClientRect().top)));
      expect(tops.length, part).toBeGreaterThan(1);
      expect(Math.max(...tops) - Math.min(...tops), part).toBeLessThanOrEqual(1);
    }
  });
  for (const width of [1024, 1280, 1500, 1720, 1900, 1960]) test(`every arrow and dot moves the plans at ${width}`, async ({ page }) => {
    await page.route('**/api/v1/reference/countries/*/prices', async (r) => {
      const list = await (await r.fetch()).json();
      const plans = Array.from({ length: 6 }, (_, i) => ({ ...list.plans[1], code: `made-up-${i + 1}`, name: `Made up ${i + 1}`, limits: { peoplePerPlace: i + 1, places: 0, signIns: 0 } }));
      await r.fulfill({ json: { ...list, plans, table: [] } });
    });
    const track = page.locator('.pp-track'), back = page.locator('.pp-back'), on = page.locator('.pp-on'), dots = page.locator('.pp-dots button');
    // Where the row rests once it has stopped moving.
    const rest = () => track.evaluate((t) => new Promise<number>((ok) => {
      let was = -1, same = 0;
      const look = () => { same = t.scrollLeft === was ? same + 1 : 0; was = t.scrollLeft; if (same > 12) ok(was); else requestAnimationFrame(look); };
      look();
    }));
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/en/pricing/');
    await expect(page.locator('.pp-card')).toHaveCount(6);
    let x = await rest();
    const room = await track.evaluate((t) => t.scrollWidth - t.clientWidth);
    if (room <= 8) { await expect(dots).toHaveCount(0); return; }
    for (const [arrow, way] of [[on, 1], [back, -1], [on, 1]] as const) {
      for (let n = 0; await arrow.isVisible(); n++) {
        expect(n, `${width}: the arrow ends`).toBeLessThan(6);
        await arrow.click();
        const now = await rest();
        expect(way * (now - x), `${width}: click ${n + 1} moves`).toBeGreaterThan(8);
        x = now;
      }
      expect(Math.abs(x - (way > 0 ? room : 0)), `${width}: reaches the end`).toBeLessThanOrEqual(2);
    }
    for (let i = 0; i < (await dots.count()); i++) {
      await dots.nth(i).click();
      const now = await rest();
      expect(Math.abs(now - x), `${width}: dot ${i + 1} moves`).toBeGreaterThan(8);
      await expect(dots.nth(i)).toHaveAttribute('aria-current', 'true');
      x = now;
    }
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
  test('ten plans fit a phone: the row of names scrolls, never the page', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.route('**/reference/countries/*/prices*', async (r) => {
      const answer = await r.fetch();
      const body = JSON.parse(await answer.text(), (key, v) => (key === 'plans' && Array.isArray(v) && v.length
        ? [...v, ...Array.from({ length: 10 - v.length }, (_, i) => ({ ...v[1], code: `more-${i}`, name: `Another plan ${i}`, default: false }))] : v)) as unknown;
      await r.fulfill({ response: answer, json: body });
    });
    await page.goto('/en/pricing/');
    await expect(page.locator('.pp-pick').getByRole('radio')).toHaveCount(10);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  });
  test('on a phone the cards swipe and one plan is compared at a time', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/en/pricing/');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
    const row = page.getByTestId('area-size').getByRole('row', { name: /^People/ });
    await expect(row.locator('td:visible')).toHaveText([/^1then .* a month each$/]);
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
