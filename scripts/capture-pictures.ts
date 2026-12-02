/**
 * Pictures for the Help guide: the real screen with the spot to press marked (owner, 2 Dec: the 50 most-used
 * tasks, retaken each release).
 *
 * content/en/help/pictures.json lists them: which guide step, the page it starts on, and the words on the control to
 * mark. This opens the running app (the local web app by default) in the installed Google Chrome, signs in as the
 * person whose address and password are in the environment, and for each picture opens the page, rings the control
 * and saves public/help/pictures/<name>.png. A control it cannot find is reported and skipped, never guessed.
 *
 *   HELP_CAPTURE_EMAIL=… HELP_CAPTURE_PASSWORD=… npx tsx scripts/capture-pictures.ts [--app http://127.0.0.1:4200]
 *     [--only <name>] [--apply]
 *
 * --apply only writes `picture` on the guide steps whose picture file exists (no browser). The sign-in values come
 * from the environment and are never written to a file.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { HelpPictures, type HelpPicture } from '../src/content/help';

const ROOT = join(import.meta.dirname, '..');
const LIST = join(ROOT, 'content/en/help/pictures.json');
const OUT = join(ROOT, 'public/help/pictures');
const GUIDES = join(ROOT, 'content/en/help/guides');

export const PictureList = HelpPictures;
export type Picture = HelpPicture;

function arg(name: string): string | undefined {
  const i = process.argv.indexOf(name);
  return i > 0 ? process.argv[i + 1] : undefined;
}

/** Sets `picture` on each listed step whose file exists; returns how many steps changed. */
export function applyPictures(
  list: Picture[],
  has: (name: string) => boolean = (n) => existsSync(join(OUT, `${n}.png`)),
  guides: string = GUIDES,
): number {
  let changed = 0;
  const byModule = new Map<string, Picture[]>();
  for (const p of list) byModule.set(p.module, [...(byModule.get(p.module) ?? []), p]);
  for (const [module, pictures] of byModule) {
    const file = join(guides, `${module}.json`);
    const guide = JSON.parse(readFileSync(file, 'utf8')) as {
      articles: { slug: string; steps: { picture?: string }[] }[];
    };
    let touched = false;
    for (const p of pictures) {
      if (!has(p.name)) continue;
      const step = guide.articles.find((a) => a.slug === p.article)?.steps[p.step - 1];
      if (!step) throw new Error(`${p.name}: ${module}/${p.article} has no step ${p.step}`);
      if (step.picture !== p.name) {
        step.picture = p.name;
        changed++;
        touched = true;
      }
    }
    if (touched) writeFileSync(file, `${JSON.stringify(guide, null, 2)}\n`);
  }
  return changed;
}

async function capture(list: Picture[]): Promise<void> {
  const email = process.env.HELP_CAPTURE_EMAIL;
  const password = process.env.HELP_CAPTURE_PASSWORD;
  if (!email || !password) throw new Error('Set HELP_CAPTURE_EMAIL and HELP_CAPTURE_PASSWORD (a test account).');
  const app = (arg('--app') ?? 'http://127.0.0.1:4200').replace(/\/$/, '');
  const { chromium } = await import('playwright');
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, colorScheme: 'light' });
  const page = await context.newPage();

  await page.goto(`${app}/login`);
  const field = (name: string) =>
    page.locator(`input[formcontrolname="${name}"], [formcontrolname="${name}"] input`).first();
  await field('username').fill(email);
  await field('password').fill(password);
  await page.locator('button[type="submit"]').click();
  await page.waitForURL((url) => !url.pathname.startsWith('/login'), { timeout: 30_000 });
  if (page.url().includes('/two-fa')) throw new Error('This account asks for a two-step code: use one without it.');
  if (page.url().includes('/organizations')) {
    const org = process.env.HELP_CAPTURE_ORG;
    if (!org) throw new Error('This account belongs to several organisations: set HELP_CAPTURE_ORG to the one to use.');
    await page.getByText(org, { exact: false }).first().click();
    await page.waitForURL((url) => !url.pathname.startsWith('/organizations'), { timeout: 30_000 });
  }

  mkdirSync(OUT, { recursive: true });
  const missed: string[] = [];
  for (const p of list) {
    await page.goto(`${app}${p.page}`);
    await page.waitForLoadState('networkidle').catch(() => undefined);
    const exact = new RegExp(`^\\s*${p.mark.text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*$`, 'i');
    const target = page
      .getByRole('button', { name: exact })
      .or(page.getByRole('link', { name: exact }))
      .or(page.getByRole('tab', { name: exact }))
      .first();
    try {
      await target.waitFor({ state: 'visible', timeout: 10_000 });
    } catch {
      missed.push(`${p.name}: no "${p.mark.text}" on ${p.page}`);
      continue;
    }
    await target.scrollIntoViewIfNeeded();
    // A ring drawn over the page from the control's box: the control's own styles cannot hide or clip it.
    await target.evaluate((el) => {
      document.getElementById('help-picture-ring')?.remove();
      const box = el.getBoundingClientRect();
      const ring = document.createElement('div');
      ring.id = 'help-picture-ring';
      Object.assign(ring.style, {
        position: 'fixed',
        left: `${box.left - 6}px`,
        top: `${box.top - 6}px`,
        width: `${box.width + 12}px`,
        height: `${box.height + 12}px`,
        border: '3px solid #e8590c',
        borderRadius: '10px',
        pointerEvents: 'none',
        zIndex: '2147483647',
      });
      document.body.appendChild(ring);
    });
    await page.mouse.move(0, 0);
    await page.screenshot({ path: join(OUT, `${p.name}.png`) });
    console.log(`saved ${p.name}`);
  }
  await browser.close();
  if (missed.length) {
    console.log(`\n${missed.length} not taken:\n  ${missed.join('\n  ')}`);
    process.exitCode = 1;
  }
}

if (process.argv[1]?.endsWith('capture-pictures.ts')) {
  const list = PictureList.parse(JSON.parse(readFileSync(LIST, 'utf8'))).pictures;
  const only = arg('--only');
  const chosen = only ? list.filter((p) => p.name === only) : list;
  if (process.argv.includes('--apply')) console.log(`${applyPictures(chosen)} steps now carry their picture`);
  else await capture(chosen);
}
