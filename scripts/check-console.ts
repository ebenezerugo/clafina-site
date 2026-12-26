/**
 * Checks the console app's data in data/console/ before a build: each file has its shape, and every language
 * offered is translated.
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
