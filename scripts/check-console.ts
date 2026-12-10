/**
 * Checks the console app's data in data/console/ before a build: each file has its shape, every language offered
 * is translated, and every location has a name in the switchers and a note beside its prices.
 */
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { LanguagesData, LocationsData } from '../src/console/schema';

type Issues = { path: PropertyKey[]; message: string }[];
const describe = (file: string, issues: Issues) => issues.map((i) => `${file} ${i.path.map(String).join('.') || '(root)'}: ${i.message}`);
const readJson = (file: string): unknown => JSON.parse(readFileSync(file, 'utf8'));

export function checkConsole(dataDir = join('data', 'console'), root = '.'): string[] {
  const problems: string[] = [];
  const languagesFile = join(dataDir, 'languages.json');
  const locationsFile = join(dataDir, 'locations.json');

  const languages = LanguagesData.safeParse(readJson(languagesFile));
  if (!languages.success) problems.push(...describe(languagesFile, languages.error.issues));
  else {
    for (const l of languages.data.languages.slice(1)) {
      if (!existsSync(join(root, 'translations', `${l}.lock.json`))) problems.push(`${languagesFile}: ${l} is offered but has not been translated (no translations/${l}.lock.json)`);
    }
  }

  const locations = LocationsData.safeParse(readJson(locationsFile));
  if (!locations.success) problems.push(...describe(locationsFile, locations.error.issues));
  else {
    const names = (JSON.parse(readFileSync(join(root, 'messages', 'en.json'), 'utf8')) as { switcher?: { countries?: Record<string, string> } }).switcher?.countries ?? {};
    const notes = (JSON.parse(readFileSync(join(root, 'content', 'en', 'pricing.json'), 'utf8')) as { editionNote?: Record<string, string> }).editionNote ?? {};
    for (const { code } of locations.data.locations) {
      if (!names[code]) problems.push(`${locationsFile}: ${code} has no name in messages/en.json switcher.countries`);
      if (!notes[code]) problems.push(`${locationsFile}: ${code} has no note in content/en/pricing.json editionNote`);
    }
  }
  return problems;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const problems = checkConsole();
  if (problems.length) {
    console.error(problems.join('\n'));
    process.exit(1);
  }
  console.log('Console data checks passed.');
}
