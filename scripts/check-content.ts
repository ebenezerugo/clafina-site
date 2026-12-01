import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CONTENT_SCHEMAS } from '../src/content/registry';
import { checkScreenSpec } from '../src/content/screen-spec';
import { ProductContent } from '../src/content/product';
import { IndustryStory } from '../src/content/industry';
import { HelpCatalogue, HelpModuleGuide, NAMED_SERVICES } from '../src/content/help';
import { UseCaseFile, pageBase } from '../src/content/use-cases';
import { DocContent, ExplainerContent, GuidesContent, SolutionContent } from '../src/content/pages';
import { LOCALE_CODES, isLocale } from '../src/config/locales';
import { SWITCHES, localeIndexed } from '../src/config/switches';
import { buildMode, type BuildMode } from '../src/lib/build-mode';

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

function read(root: string, locale: string, file: string): Json {
  return JSON.parse(readFileSync(join(root, locale, file), 'utf8')) as Json;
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

function dotted(node: Json, prefix = ''): string[] {
  if (Array.isArray(node)) return node.flatMap((v, i) => dotted(v, `${prefix}[${i}]`));
  if (node && typeof node === 'object') return Object.entries(node).flatMap(([k, v]) => dotted(v, prefix ? `${prefix}.${k}` : k));
  return [prefix];
}

/** Keys and files a translation is missing, compared with English. */
export function translationGaps(root: string): string[] {
  const gaps: string[] = [];
  const english = files(root, 'en');
  for (const locale of LOCALE_CODES.filter((c) => c !== 'en')) {
    if (!existsSync(join(root, locale))) continue;
    for (const file of english) {
      if (!existsSync(join(root, locale, file))) { gaps.push(`${locale}/${file} is missing`); continue; }
      const have = new Set(dotted(read(root, locale, file)));
      for (const key of dotted(read(root, 'en', file))) if (!have.has(key)) gaps.push(`${locale}/${file} is missing ${key}`);
    }
  }
  return gaps;
}

/** The help centre: the synced catalogue, and each module guide against it. */
export function checkHelp(root: string): string[] {
  const problems: string[] = [];
  for (const locale of readdirSync(root).filter((d) => isLocale(d))) {
    const file = join(root, locale, 'help', 'catalogue.json');
    if (!existsSync(file)) continue;
    const cat = HelpCatalogue.safeParse(JSON.parse(readFileSync(file, 'utf8')));
    if (!cat.success) { problems.push(...cat.error.issues.map((i) => `${locale}/help/catalogue.json ${i.path.join('.')}: ${i.message}`)); continue; }
    const modules = new Map(cat.data.sections.flatMap((s) => s.modules).map((m) => [m.slug, new Set(m.groups.flatMap((g) => g.pages.map((p) => p.href)))]));
    const dir = join(root, locale, 'help', 'guides');
    for (const f of existsSync(dir) ? readdirSync(dir).filter((x) => x.endsWith('.json')).sort() : []) {
      const where = `${locale}/help/guides/${f}`;
      const raw = readFileSync(join(dir, f), 'utf8');
      const data = JSON.parse(raw) as Json;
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
    const cat = HelpCatalogue.safeParse(JSON.parse(readFileSync(file, 'utf8')));
    if (!cat.success) continue;
    const modules = new Map(cat.data.sections.flatMap((s) => s.modules).map((m) => [m.slug, new Set(m.groups.flatMap((g) => g.pages.map((p) => p.href)))]));
    const owner = new Map<string, string>();
    for (const f of readdirSync(dir).filter((x) => x.endsWith('.json')).sort()) {
      const where = `${locale}/help/use-cases/${f}`;
      const data = JSON.parse(readFileSync(join(dir, f), 'utf8')) as Json;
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

/** Reading paths on Guides must point at how-tos that exist in the help centre. */
export function checkGuides(root: string): string[] {
  const problems: string[] = [];
  for (const locale of readdirSync(root).filter((d) => isLocale(d))) {
    const file = join(root, locale, 'guides.json');
    if (!existsSync(file)) continue;
    const g = GuidesContent.safeParse(JSON.parse(readFileSync(file, 'utf8')));
    if (!g.success) continue; // the schema check reports it
    g.data.paths.forEach((p, i) => p.steps.forEach((s, j) => {
      const guide = join(root, 'en', 'help', 'guides', `${s.module}.json`);
      const has = existsSync(guide) && (JSON.parse(readFileSync(guide, 'utf8')) as { articles: { slug: string }[] }).articles.some((a) => a.slug === s.article);
      if (!has) problems.push(`${locale}/guides.json paths.${i}.steps.${j} points at ${s.module}/${s.article}, which is not a how-to`);
    }));
  }
  return problems;
}

/** Problems that must fail the build. In production, gaps in indexed languages count too. */
export function checkContent(root: string, mode: BuildMode = buildMode()): string[] {
  const problems: string[] = [];
  for (const locale of readdirSync(root).filter((d) => isLocale(d)).sort((a, b) => LOCALE_CODES.indexOf(a as never) - LOCALE_CODES.indexOf(b as never))) {
    for (const file of files(root, locale)) {
      const where = `${locale}/${file}`;
      const data = read(root, locale, file);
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
        const data = JSON.parse(readFileSync(join(dir, file), 'utf8')) as Json;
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
      const data = JSON.parse(readFileSync(join(dir, file), 'utf8')) as Json;
      textProblems(where, data, '', false, problems, true);
      if (!data || typeof data !== 'object' || Array.isArray(data) || data.illustrative !== true) problems.push(`${where} is not marked illustrative`);
      else if (data.spec === 1) problems.push(...checkScreenSpec(data).map((p) => `${where} ${p}`));
    }
  }
  problems.push(...checkHelp(root), ...checkGuides(root), ...checkUseCases(root));
  if (mode === 'production') {
    problems.push(...translationGaps(root).filter((g) => isLocale(g.split('/')[0] ?? '') && localeIndexed(g.split('/')[0] as never)));
  }
  return problems;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const problems = checkContent('content');
  const gaps = translationGaps('content');
  if (gaps.length) console.warn(`${gaps.length} translation gaps (draft languages fall back to English).`);
  for (const p of problems) console.error(p);
  if (problems.length) process.exit(1);
  console.log('Content checks passed.');
}
