/**
 * Refreshes data/console/ from the console app before a build.
 *
 *   CONSOLE_API_URL    the console's base address; unset, the files already in data/console/ are used as they are
 *   CONSOLE_API_TOKEN  optional, sent as a bearer token
 *
 * GET {CONSOLE_API_URL}/site/languages -> data/console/languages.json (shape: LanguagesData in src/console/schema.ts)
 * GET {CONSOLE_API_URL}/site/locations -> data/console/locations.json (shape: LocationsData)
 *
 * A response that does not match its shape fails the build and leaves the files as they were.
 */
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { z } from 'zod';
import { LanguagesData, LocationsData } from '../src/console/schema';

const base = process.env.CONSOLE_API_URL;
if (!base) {
  console.log('CONSOLE_API_URL is not set: building from the files in data/console/.');
  process.exit(0);
}

async function pull(path: string, shape: z.ZodType): Promise<unknown> {
  const url = new URL(path, base!.endsWith('/') ? base : `${base}/`);
  const token = process.env.CONSOLE_API_TOKEN;
  const res = await fetch(url, { headers: { Accept: 'application/json', ...(token && { Authorization: `Bearer ${token}` }) } });
  if (!res.ok) throw new Error(`${url}: ${res.status} ${res.statusText}`);
  const parsed = shape.safeParse(await res.json());
  if (!parsed.success) throw new Error(`${url} does not match its shape:\n${parsed.error.issues.map((i) => `  ${i.path.join('.') || '(root)'}: ${i.message}`).join('\n')}`);
  return parsed.data;
}

const [languages, locations] = await Promise.all([pull('site/languages', LanguagesData), pull('site/locations', LocationsData)]);
const dir = join('data', 'console');
writeFileSync(join(dir, 'languages.json'), `${JSON.stringify(languages, null, 2)}\n`);
writeFileSync(join(dir, 'locations.json'), `${JSON.stringify(locations, null, 2)}\n`);
console.log(`Pulled languages and locations from ${new URL(base).host}.`);
