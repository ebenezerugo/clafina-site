import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CONTENT_SCHEMAS } from '../src/content/registry';
import { checkScreenSpec } from '../src/content/screen-spec';
import { ProductContent } from '../src/content/product';
import { IndustryStory } from '../src/content/industry';
import { HelpCatalogue, HelpModuleGuide, HelpPictures, NAMED_SERVICES } from '../src/content/help';
import { UseCaseFile, pageBase } from '../src/content/use-cases';
import { Inventory, ManualErrors, ManualFile, ManualHints, ManualPermissions, ManualSynonyms, fixBase } from '../src/content/manual';
import { DocContent, ExplainerContent, GuidesContent, SolutionContent } from '../src/content/pages';
import { LOCALE_CODES, isLocale, type LocaleInfo } from '../src/config/locales';
import { SWITCHES, localeIndexed } from '../src/config/switches';
import { buildMode, type BuildMode } from '../src/lib/build-mode';
import { reviewedGaps, translationProblems, translationReport } from './check-translations';
import { sourceFiles } from './translation/lock';

const BANNED = ['leverage', 'seamless', 'world-class', 'revolutionary', 'synergy', 'cutting-edge', 'best-in-class'];
const TAGLINES = ['business operating system', 'clarity in every operation'];
const NOT_COPY = new Set(['kind', 'claim', 'prelaunch', 'sources', 'id', 'slug', 'screen', 'surface', 'href', 'icon', 'tone', 'initials', 'currency']);
const CLAIM_PATTERN = /\d+(?:[.,]\d+)?\s?%|\b(?:certified|compliant)\b/i;

const CLAIM_KEYS = new Set(Object.keys(SWITCHES.claims).map((k) => `claims.${k}`));
const PRELAUNCH_AREAS = new Set(Object.keys(SWITCHES.prelaunch));

type Json = string | number | boolean | null | Json[] | { [k: string]: Json };

function files(root: string, locale: string): string[] {
  const dir = join(root, locale);
  if (!existsSync(dir)) return [];
  return readdirSync(dir).filter((f) => f.endsWith('.json') && statSync(join(dir, f)).isFile()).sort();
}

/** A JSON file; one that does not parse stops the check with its path, not a bare SyntaxError. */
function parseFile(file: string, text = readFileSync(file, 'utf8')): unknown {
  try {
    return JSON.parse(text);
  } catch (e) {
    throw new Error(`${file} is not valid JSON: ${(e as Error).message}`);
  }
}

/**
 * A content file, or undefined when it is not valid JSON: English is then named here; a translated file is left to the
 * translation report, which names it once.
 */
function read(file: string, where: string, problems: string[]): Json | undefined {
  try {
    return parseFile(file) as Json;
  } catch {
    if (where.startsWith('en/')) problems.push(`${where} is not valid JSON`);
    return undefined;
  }
}

function textProblems(where: string, node: Json, path: string, inClaim: boolean, out: string[], allowFigures = false): void {
  if (typeof node === 'string') {
    const lower = node.toLowerCase();
    for (const word of BANNED) {
      if (new RegExp(`(^|[^\\w-])${word}([^\\w-]|$)`, 'i').test(node)) out.push(`${where} ${path} uses banned word "${word}"`);
    }
    if (node.includes('!')) out.push(`${where} ${path} has an exclamation mark`);
    if (TAGLINES.some((t) => lower.includes(t))) out.push(`${where} ${path} uses a dropped tagline`);
    const claim = node.match(CLAIM_PATTERN);
    if (claim && !inClaim && !allowFigures) out.push(`${where} ${path} says "${claim[0]}" outside a claim`);
    return;
  }
  if (Array.isArray(node)) {
    node.forEach((child, i) => textProblems(where, child, `${path}[${i}]`, inClaim, out, allowFigures));
    return;
  }
  if (node && typeof node === 'object') {
    if (typeof node.claim === 'string' && !CLAIM_KEYS.has(node.claim)) out.push(`${where} ${path} names unknown claim switch "${node.claim}"`);
    if (typeof node.prelaunch === 'string' && !PRELAUNCH_AREAS.has(node.prelaunch)) out.push(`${where} ${path} names unknown pre-launch area "${node.prelaunch}"`);
    const claimed = inClaim || (typeof node.claim === 'string' && CLAIM_KEYS.has(node.claim));
    for (const [k, v] of Object.entries(node)) {
      if (NOT_COPY.has(k)) continue;
      textProblems(where, v, path ? `${path}.${k}` : k, claimed, out, allowFigures);
    }
  }
}

/** Files a translation is missing, compared with English. Missing keys are the translation report's. */
export function translationGaps(root: string, english = sourceFiles(root)): string[] {
  return LOCALE_CODES.filter((c) => c !== 'en' && existsSync(join(root, c)))
    .flatMap((locale) => english.filter((f) => !existsSync(join(root, locale, f))).map((f) => `${locale}/${f} is missing`));
}

/** The help centre: the synced catalogue, and each module guide against it. */
export function checkHelp(root: string): string[] {
  const problems: string[] = [];
  for (const locale of readdirSync(root).filter((d) => isLocale(d))) {
    const file = join(root, locale, 'help', 'catalogue.json');
    if (!existsSync(file)) continue;
    const cat = HelpCatalogue.safeParse(parseFile(file));
    if (!cat.success) { problems.push(...cat.error.issues.map((i) => `${locale}/help/catalogue.json ${i.path.join('.')}: ${i.message}`)); continue; }
    const modules = new Map(cat.data.sections.flatMap((s) => s.modules).map((m) => [m.slug, new Set(m.groups.flatMap((g) => g.pages.map((p) => p.href)))]));
    const dir = join(root, locale, 'help', 'guides');
    for (const f of existsSync(dir) ? readdirSync(dir).filter((x) => x.endsWith('.json')).sort() : []) {
      const where = `${locale}/help/guides/${f}`;
      const raw = readFileSync(join(dir, f), 'utf8');
      const data = parseFile(join(dir, f), raw) as Json;
      textProblems(where, data, '', false, problems);
      const named = raw.match(NAMED_SERVICES);
      if (named) problems.push(`${where} names "${named[0]}"`);
      const { sources: _sources, ...shown } = data as Record<string, Json>;
      if (/\bCommerce\b/.test(JSON.stringify(shown))) problems.push(`${where} says "Commerce": the product is Clafina`);
      const g = HelpModuleGuide.safeParse(data);
      if (!g.success) { problems.push(...g.error.issues.map((i) => `${where} ${i.path.join('.')}: ${i.message}`)); continue; }
      const slug = f.replace(/\.json$/, '');
      const pages = modules.get(slug);
      if (!pages) { problems.push(`${where} is not a module in the catalogue`); continue; }
      if (g.data.module !== slug) problems.push(`${where} says module "${g.data.module}"`);
      const slugs = new Set<string>();
      g.data.articles.forEach((a, i) => {
        if (slugs.has(a.slug)) problems.push(`${where} articles.${i} repeats the slug "${a.slug}"`);
        slugs.add(a.slug);
        if (!pages.has(a.page)) problems.push(`${where} articles.${i} page ${a.page} is not a page of this module`);
      });
      g.data.articles.forEach((a, i) => (a.related ?? []).forEach((r) => { if (!slugs.has(r)) problems.push(`${where} articles.${i} relates to unknown "${r}"`); }));
    }
  }
  return problems;
}

/**
 * Use cases: each file against the catalogue (its module, and every page a page of that module or inside one), with
 * outside services named only in a country rule's `authority` and `scheme` (the app shows them; this site does not).
 */
export function checkUseCases(root: string): string[] {
  const problems: string[] = [];
  for (const locale of readdirSync(root).filter((d) => isLocale(d))) {
    const file = join(root, locale, 'help', 'catalogue.json');
    const dir = join(root, locale, 'help', 'use-cases');
    if (!existsSync(file) || !existsSync(dir)) continue;
    const cat = HelpCatalogue.safeParse(parseFile(file));
    if (!cat.success) continue;
    const modules = new Map(cat.data.sections.flatMap((s) => s.modules).map((m) => [m.slug, new Set(m.groups.flatMap((g) => g.pages.map((p) => p.href)))]));
    const owner = new Map<string, string>();
    for (const f of readdirSync(dir).filter((x) => x.endsWith('.json')).sort()) {
      const where = `${locale}/help/use-cases/${f}`;
      const data = parseFile(join(dir, f)) as Json;
      textProblems(where, data, '', false, problems);
      const shown = JSON.stringify(data, (k, v) => (k === 'authority' || k === 'scheme' || k === 'sources' ? undefined : v));
      const named = shown.match(NAMED_SERVICES);
      if (named) problems.push(`${where} names "${named[0]}" outside a country rule's authority or scheme`);
      if (/\bCommerce\b/.test(shown)) problems.push(`${where} says "Commerce": the product is Clafina`);
      const slug = f.replace(/\.json$/, '');
      const pages = modules.get(slug);
      if (!pages) { problems.push(`${where} is not a module in the catalogue`); continue; }
      // Each page belongs to this module, said even when the file's shape is wrong elsewhere.
      const raw = (data as { pages?: unknown }).pages;
      (Array.isArray(raw) ? raw : []).forEach((page: { page?: unknown }, i) => {
        if (typeof page?.page === 'string' && !pages.has(pageBase(page.page))) problems.push(`${where} pages.${i} ${page.page} is not a page of this module`);
      });
      const u = UseCaseFile.safeParse(data);
      if (!u.success) { problems.push(...u.error.issues.map((i) => `${where} ${i.path.join('.')}: ${i.message}`)); continue; }
      if (u.data.module !== slug) problems.push(`${where} says module "${u.data.module}"`);
      const stories = [u.data.story, ...u.data.pages];
      stories.forEach((story, i) => {
        const at = i === 0 ? 'story' : `pages.${i - 1}`;
        const seen = new Set<string>();
        for (const c of story.countries ?? []) {
          if (seen.has(c.country)) problems.push(`${where} ${at} names ${c.country} twice`);
          seen.add(c.country);
        }
        if (!story.scenarios.some((x) => x.for === 'any')) problems.push(`${where} ${at} has no scenario for any business`);
      });
      u.data.pages.forEach((page, i) => {
        const before = owner.get(page.page);
        if (before) problems.push(`${where} pages.${i} ${page.page} already has a story in ${before}`);
        owner.set(page.page, where);
      });
    }
  }
  return problems;
}

/** An inventory file, or null when it has not been synced. */
function inventoryKeys(root: string, locale: string, kind: string): Set<string> | null {
  const file = join(root, locale, 'help', 'inventory', `${kind}.json`);
  if (!existsSync(file)) return null;
  const inv = Inventory.safeParse(parseFile(file));
  return inv.success ? new Set(inv.data.items.map((i) => i.key)) : null;
}

/** Text that is shown, with the authority-only fields and sources left out, for the outside-service check. */
const shownText = (data: Json) => JSON.stringify(data, (k, v) => (k === 'sources' ? undefined : v));

/**
 * The user manual: every manual file against the catalogue (each module's pages, and only its pages), the screens it
 * covers against the synced screens (each screen covered once), questions and problems with unique keys, articles that
 * exist, refusal codes that are written in errors.json; errors and permissions against their inventories.
 */
export function checkManual(root: string): string[] {
  const problems: string[] = [];
  for (const locale of readdirSync(root).filter((d) => isLocale(d))) {
    const help = join(root, locale, 'help');
    const catFile = join(help, 'catalogue.json');
    const dir = join(help, 'manual');
    if (!existsSync(catFile) || !existsSync(dir)) continue;
    const cat = HelpCatalogue.safeParse(parseFile(catFile));
    if (!cat.success) continue;
    const modules = new Map(cat.data.sections.flatMap((s) => s.modules).map((m) => [m.slug, new Set(m.groups.flatMap((g) => g.pages.map((p) => p.href)))]));
    const screens = inventoryKeys(root, locale, 'screens');
    const errorCodes = new Set<string>();
    const errFile = join(help, 'errors.json');
    if (existsSync(errFile)) {
      const raw = parseFile(errFile) as Json;
      const named = shownText(raw).match(NAMED_SERVICES);
      if (named) problems.push(`${locale}/help/errors.json names "${named[0]}"`);
      const e = ManualErrors.safeParse(raw);
      if (!e.success) problems.push(...e.error.issues.map((i) => `${locale}/help/errors.json ${i.path.join('.')}: ${i.message}`));
      else {
        const known = inventoryKeys(root, locale, 'errors');
        const refs = new Set<string>();
        for (const x of e.data.errors) {
          if (errorCodes.has(x.code)) problems.push(`${locale}/help/errors.json ${x.code} is written twice`);
          if (refs.has(x.reference)) problems.push(`${locale}/help/errors.json reference ${x.reference} is used twice`);
          if (known && !known.has(x.code)) problems.push(`${locale}/help/errors.json ${x.code} is not a refusal the app gives`);
          errorCodes.add(x.code);
          refs.add(x.reference);
        }
      }
    }
    const permFile = join(help, 'permissions.json');
    if (existsSync(permFile)) {
      const p = ManualPermissions.safeParse(parseFile(permFile));
      if (!p.success) problems.push(...p.error.issues.map((i) => `${locale}/help/permissions.json ${i.path.join('.')}: ${i.message}`));
      else {
        const known = inventoryKeys(root, locale, 'permissions');
        const seen = new Set<string>();
        for (const x of p.data.permissions) {
          if (seen.has(x.slug)) problems.push(`${locale}/help/permissions.json ${x.slug} is written twice`);
          if (known && !known.has(x.slug)) problems.push(`${locale}/help/permissions.json ${x.slug} is not a permission the app has`);
          seen.add(x.slug);
        }
      }
    }
    const synFile = join(help, 'synonyms.json');
    if (existsSync(synFile)) {
      const y = ManualSynonyms.safeParse(parseFile(synFile));
      if (!y.success) problems.push(...y.error.issues.map((i) => `${locale}/help/synonyms.json ${i.path.join('.')}: ${i.message}`));
    }
    const hintFile = join(help, 'hints.json');
    const hintRefs: { key: string; trouble: string }[] = [];
    if (existsSync(hintFile)) {
      const raw = parseFile(hintFile) as Json;
      const named = shownText(raw).match(NAMED_SERVICES);
      if (named) problems.push(`${locale}/help/hints.json names "${named[0]}"`);
      textProblems(`${locale}/help/hints.json`, raw, '', false, problems);
      const h = ManualHints.safeParse(raw);
      if (!h.success) problems.push(...h.error.issues.map((i) => `${locale}/help/hints.json ${i.path.join('.')}: ${i.message}`));
      else {
        const allPages = new Set([...modules.values()].flatMap((p) => [...p]));
        const seen = new Set<string>();
        for (const x of h.data.hints) {
          if (seen.has(x.key)) problems.push(`${locale}/help/hints.json ${x.key} is written twice`);
          seen.add(x.key);
          if (!allPages.has(fixBase(x.fix.page))) problems.push(`${locale}/help/hints.json ${x.key} fixes at ${x.fix.page}, which is not a page of the app`);
          if (x.trouble) hintRefs.push({ key: x.key, trouble: x.trouble });
        }
      }
    }
    const troubleKeys = new Set<string>();
    const covered = new Map<string, string>();
    const written = new Set<string>();
    for (const f of readdirSync(dir).filter((x) => x.endsWith('.json')).sort()) {
      const where = `${locale}/help/manual/${f}`;
      const data = parseFile(join(dir, f)) as Json;
      textProblems(where, data, '', false, problems);
      const named = shownText(data).match(NAMED_SERVICES);
      if (named) problems.push(`${where} names "${named[0]}"`);
      if (/\bCommerce\b/.test(shownText(data))) problems.push(`${where} says "Commerce": the product is Clafina`);
      const slug = f.replace(/\.json$/, '');
      const pages = modules.get(slug);
      if (!pages) { problems.push(`${where} is not a module in the catalogue`); continue; }
      const parsed = ManualFile.safeParse(data);
      if (!parsed.success) { problems.push(...parsed.error.issues.map((i) => `${where} ${i.path.join('.')}: ${i.message}`)); continue; }
      if (parsed.data.module !== slug) problems.push(`${where} says module "${parsed.data.module}"`);
      const guide = existsSync(join(help, 'guides', f)) ? HelpModuleGuide.safeParse(parseFile(join(help, 'guides', f))) : null;
      const articles = new Set(guide?.success ? guide.data.articles.map((a) => a.slug) : []);
      parsed.data.pages.forEach((page, i) => {
        const at = `${where} pages.${i} ${page.page}`;
        if (!pages.has(page.page)) problems.push(`${at} is not a page of this module`);
        if (written.has(page.page)) problems.push(`${at} is written twice`);
        written.add(page.page);
        for (const sc of page.covers ?? []) {
          if (screens && !screens.has(sc)) problems.push(`${at} covers ${sc}, which is not a screen of the app`);
          const before = covered.get(sc);
          if (before) problems.push(`${at} covers ${sc}, already covered by ${before}`);
          covered.set(sc, page.page);
        }
        const keys = new Set<string>();
        for (const q of page.questions ?? []) {
          if (keys.has(q.key)) problems.push(`${at} repeats the key "${q.key}"`);
          keys.add(q.key);
          if (q.article && !articles.has(q.article)) problems.push(`${at} question ${q.key} names the guide "${q.article}", which this module's guide does not have`);
        }
        for (const t of page.troubles ?? []) {
          if (keys.has(t.key)) problems.push(`${at} repeats the key "${t.key}"`);
          keys.add(t.key);
          troubleKeys.add(`${slug}:${t.key}`);
          for (const code of t.codes ?? []) if (!errorCodes.has(code)) problems.push(`${at} problem ${t.key} names ${code}, which errors.json does not have`);
        }
      });
    }
    for (const r of hintRefs) if (!troubleKeys.has(r.trouble)) problems.push(`${locale}/help/hints.json ${r.key} names the problem ${r.trouble}, which the manual does not have`);
  }
  return problems;
}

/** Reading paths on Guides must point at how-tos that exist in the help centre. */
export function checkGuides(root: string): string[] {
  const problems: string[] = [];
  for (const locale of readdirSync(root).filter((d) => isLocale(d))) {
    const file = join(root, locale, 'guides.json');
    if (!existsSync(file)) continue;
    const g = GuidesContent.safeParse(parseFile(file));
    if (!g.success) continue; // the schema check reports it
    g.data.paths.forEach((p, i) => p.steps.forEach((s, j) => {
      const guide = join(root, 'en', 'help', 'guides', `${s.module}.json`);
      const has = existsSync(guide) && (parseFile(guide) as { articles: { slug: string }[] }).articles.some((a) => a.slug === s.article);
      if (!has) problems.push(`${locale}/guides.json paths.${i}.steps.${j} points at ${s.module}/${s.article}, which is not a how-to`);
    }));
  }
  return problems;
}

/**
 * The Help pictures: each listed picture points at a real guide step, and every step's `picture` has its file under
 * public/help/pictures (a missing file would show a broken picture in Help).
 */
export function checkPictures(root: string, pictures = join(root, '..', 'public', 'help', 'pictures')): string[] {
  const problems: string[] = [];
  const guides = join(root, 'en', 'help', 'guides');
  if (!existsSync(guides)) return problems;
  const steps = new Map<string, { picture?: string }>();
  for (const file of readdirSync(guides).filter((f) => f.endsWith('.json'))) {
    const data = parseFile(join(guides, file)) as { articles: { slug: string; steps: { picture?: string }[] }[] };
    for (const a of data.articles) a.steps.forEach((st, i) => {
      steps.set(`${file.replace(/\.json$/, '')}/${a.slug}/${i + 1}`, st);
      if (st.picture && !existsSync(join(pictures, `${st.picture}.png`)))
        problems.push(`en/help/guides/${file} ${a.slug} step ${i + 1} shows picture ${st.picture}, which has no file`);
    });
  }
  const listFile = join(root, 'en', 'help', 'pictures.json');
  if (!existsSync(listFile)) return problems;
  const list = HelpPictures.safeParse(parseFile(listFile));
  if (!list.success) return [...problems, `en/help/pictures.json: ${list.error.issues[0]?.message}`];
  const names = new Set<string>();
  for (const p of list.data.pictures) {
    if (names.has(p.name)) problems.push(`en/help/pictures.json lists ${p.name} twice`);
    names.add(p.name);
    if (!steps.has(`${p.module}/${p.article}/${p.step}`)) problems.push(`en/help/pictures.json ${p.name} points at ${p.module}/${p.article} step ${p.step}, which does not exist`);
  }
  return problems;
}

/**
 * Problems that must fail the build, broken and stale translations included. In production, gaps in indexed languages
 * and in languages marked reviewed count too. Interface strings and locks sit beside the content folder by default.
 */
export function checkContent(root: string, mode: BuildMode = buildMode(),
  opts: { messagesRoot?: string; lockDir?: string; locales?: readonly Pick<LocaleInfo, 'code' | 'status'>[] } = {}): string[] {
  const problems: string[] = [];
  for (const locale of readdirSync(root).filter((d) => isLocale(d)).sort((a, b) => LOCALE_CODES.indexOf(a as never) - LOCALE_CODES.indexOf(b as never))) {
    for (const file of files(root, locale)) {
      const where = `${locale}/${file}`;
      const data = read(join(root, locale, file), where, problems);
      if (data === undefined) continue;
      const schema = CONTENT_SCHEMAS[file.replace(/\.json$/, '')];
      if (schema && !schema.safeParse(data).success) problems.push(`${where} does not match its schema`);
      textProblems(where, data, '', false, problems);
      if (data && typeof data === 'object' && !Array.isArray(data) && data.kind === 'industry-story') {
        const b = data.business;
        if (!b || typeof b !== 'object' || Array.isArray(b) || b.label !== true) problems.push(`${where} has no labelled illustrative business`);
      }
    }
  }
  // Pages with one file each: products in content/<locale>/product/, stories in content/<locale>/industries/.
  for (const [folder, schema] of [['product', ProductContent], ['industries', IndustryStory], ['solutions', SolutionContent], ['why', ExplainerContent], ['docs', DocContent]] as const) {
    for (const locale of readdirSync(root).filter((d) => isLocale(d))) {
      const dir = join(root, locale, folder);
      if (!existsSync(dir)) continue;
      for (const file of readdirSync(dir).filter((f) => f.endsWith('.json')).sort()) {
        const where = `${locale}/${folder}/${file}`;
        const data = read(join(dir, file), where, problems);
        if (data === undefined) continue;
        const parsed = schema.safeParse(data);
        if (!parsed.success) problems.push(...parsed.error.issues.map((i) => `${where} ${i.path.join('.')}: ${i.message}`));
        textProblems(where, data, '', false, problems);
      }
    }
  }
  // Product screens: illustrative figures are fine, but every file must say it is illustrative.
  for (const locale of readdirSync(root).filter((d) => isLocale(d))) {
    const dir = join(root, locale, 'screens');
    if (!existsSync(dir)) continue;
    for (const file of readdirSync(dir).filter((f) => f.endsWith('.json')).sort()) {
      const where = `${locale}/screens/${file}`;
      const data = read(join(dir, file), where, problems);
      if (data === undefined) continue;
      textProblems(where, data, '', false, problems, true);
      if (!data || typeof data !== 'object' || Array.isArray(data) || data.illustrative !== true) problems.push(`${where} is not marked illustrative`);
      else if (data.spec === 1) problems.push(...checkScreenSpec(data).map((p) => `${where} ${p}`));
    }
  }
  problems.push(...checkHelp(root), ...checkGuides(root), ...checkUseCases(root), ...checkManual(root), ...checkPictures(root));
  const sources = sourceFiles(root);
  // The gate reads only errors and stale lines, so the term warnings are not worked out.
  const report = translationReport({ contentRoot: root, sources, termWarnings: false, messagesRoot: opts.messagesRoot ?? join(root, '..', 'messages'), lockDir: opts.lockDir ?? join(root, '..', 'translations') });
  problems.push(...translationProblems(report));
  if (mode === 'production') {
    problems.push(...translationGaps(root, sources).filter((g) => isLocale(g.split('/')[0] ?? '') && localeIndexed(g.split('/')[0] as never)));
    problems.push(...reviewedGaps(report, opts.locales));
  }
  return problems;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const problems = checkContent('content');
  const gaps = translationGaps('content');
  if (gaps.length) console.warn(`${gaps.length} files not yet translated (draft languages fall back to English; npm run check:translations -- --missing lists them).`);
  for (const p of problems) console.error(p);
  if (problems.length) process.exit(1);
  console.log('Content checks passed.');
}
