import { LOCALES, reviewedProblems } from '../src/config/locales';
import { settingsProblems, settingsWarnings } from '../src/config/site';
import { legalDrafts } from '../src/lib/docs';

for (const w of settingsWarnings()) console.warn(`\n!!! WARNING: ${w}. Set CLAFINA_CONSOLE_URL in GitHub Settings → Environments (owner step). !!!\n`);

const problems = [...reviewedProblems(LOCALES), ...settingsProblems(), ...legalDrafts()];
if (problems.length) {
  console.error('Production build blocked. Fix these in src/config/switches.ts, src/config/locales.ts, src/config/site.ts and the legal pages:');
  for (const p of problems) console.error(`  - ${p}`);
  process.exit(1);
}
console.log('Production switches and settings are ready.');
