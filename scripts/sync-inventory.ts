/**
 * What exists in the product, so the user manual can be measured against it (the user manual, 2 Dec 2026). Reads the
 * product's repositories at their default branch with `git show` (a dirty checkout does not matter) and writes
 * `content/en/help/inventory/<kind>.json`:
 * - screens: commerce-web `src/app/@core/usage/usage-screens.json` (every page route, generated from the routes);
 * - permissions: commerce-api `documentation/contracts/permissions.json`, else the slugs in `src/modules/auth/permission.catalog.ts`;
 * - errors: commerce-api `documentation/contracts/error-codes.json` (the refusal registry), when it exists;
 * - phone-screens: commerce-mobile-app `PageRoutes.kt`, the phone's page keys.
 *   COMMERCE_WEB=../commerce-web COMMERCE_API=../commerce-api COMMERCE_PHONE=../commerce-mobile-app npm run sync:inventory
 */
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import type { Inventory } from '../src/content/manual';

const repo = (name: string, fallback: string) => resolve(process.env[name] ?? fallback);
const web = repo('COMMERCE_WEB', '../commerce-web');
const api = repo('COMMERCE_API', '../commerce-api');
const phone = repo('COMMERCE_PHONE', '../commerce-mobile-app');

const git = (dir: string, ...args: string[]) => execFileSync('git', ['-C', dir, ...args], { encoding: 'utf8', maxBuffer: 1 << 26 });
const at = (dir: string) => {
  for (const ref of ['origin/HEAD', 'origin/master', 'origin/main']) {
    try {
      git(dir, 'rev-parse', '--verify', '-q', ref);
      return ref;
    } catch {
      /* next */
    }
  }
  return 'HEAD';
};
const show = (dir: string, path: string): string | null => {
  try {
    return execFileSync('git', ['-C', dir, 'show', `${at(dir)}:${path}`], { encoding: 'utf8', maxBuffer: 1 << 26, stdio: ['ignore', 'pipe', 'ignore'] });
  } catch {
    return null;
  }
};
const stamp = (dir: string) => `${dir.split('/').pop()} ${git(dir, 'log', '-1', '--format=%h %cs', at(dir)).trim()}`;

/** Each inventory from its source; a source that is not there yet gives none. Pure, for the spec. */
export function screensOf(json: string): string[] {
  const data = JSON.parse(json) as { screens: string[] };
  return [...new Set(data.screens)].sort();
}
export function permissionsOf(source: string, contract: string | null): { key: string; note?: string }[] {
  if (contract) {
    const data = JSON.parse(contract) as { permissions: { slug: string; description?: string }[] };
    return data.permissions.map((p) => ({ key: p.slug, ...(p.description ? { note: p.description } : {}) }));
  }
  const out = new Map<string, string | undefined>();
  for (const m of source.matchAll(/slug:\s*'([^']+)'(?:\s*,\s*description:\s*'((?:[^'\\]|\\.)*)')?/g)) out.set(m[1]!, m[2]);
  return [...out].sort(([a], [b]) => a.localeCompare(b)).map(([key, note]) => ({ key, ...(note ? { note } : {}) }));
}
export function errorsOf(contract: string): { key: string; note?: string }[] {
  const data = JSON.parse(contract) as { codes: { code: string; reference?: string }[] };
  return data.codes.map((c) => ({ key: c.code, ...(c.reference ? { note: c.reference } : {}) }));
}
export function phoneScreensOf(source: string): string[] {
  return [...new Set([...source.matchAll(/^\s*"([^"]+)"\s+to\s+\{/gm)].map((m) => m[1]!))].sort();
}

function write(kind: Inventory['kind'], synced: string, items: { key: string; note?: string }[]) {
  const inventory: Inventory = { kind, synced, items };
  writeFileSync(`content/en/help/inventory/${kind}.json`, `${JSON.stringify(inventory, null, 2)}\n`);
  console.log(`inventory ${kind}: ${items.length} from ${synced}`);
}

function main() {
  mkdirSync('content/en/help/inventory', { recursive: true });
  const screens = show(web, 'src/app/@core/usage/usage-screens.json');
  if (!screens) throw new Error(`no usage-screens.json in ${web}`);
  write('screens', stamp(web), screensOf(screens).map((key) => ({ key })));

  const catalog = show(api, 'src/modules/auth/permission.catalog.ts') ?? '';
  write('permissions', stamp(api), permissionsOf(catalog, show(api, 'documentation/contracts/permissions.json')));
  const codes = show(api, 'documentation/contracts/error-codes.json');
  if (codes) write('errors', stamp(api), errorsOf(codes));
  else console.warn('inventory errors: commerce-api has no documentation/contracts/error-codes.json yet; left as it was');

  const routes = show(phone, 'shared/src/commonMain/kotlin/com/commerce/mobile/presentation/PageRoutes.kt');
  if (routes) write('phone-screens', stamp(phone), phoneScreensOf(routes).map((key) => ({ key })));
}

if (process.argv[1] && resolve(process.argv[1]) === resolve('scripts/sync-inventory.ts')) main();
