import { z } from 'zod';

/**
 * Use cases (owner, 1 Dec 2026): for every feature, in plain words, what it is for and how a business like the
 * reader's uses it. One file per help module, `content/en/help/use-cases/<module>.json`, beside the module's guide.
 * The app (commerce-web `scripts/sync-use-cases.mjs`) copies them at build time and picks the story by page, kind
 * of business and country; this site shows every kind of business and every country under its own name.
 *
 * Authorities are named only in `authority` and `scheme`. The app shows those names; this site shows `role`
 * ("Kenya's tax authority") instead, as it names no outside service. Every other text is checked to name none.
 */

/** The kinds of business a story is told for. `any` is the general one every story has. */
export const INDUSTRIES = [
  'retail',
  'wholesale',
  'restaurant',
  'hotel',
  'construction',
  'healthcare',
  'services',
  'manufacturing',
  'farming',
  'education',
  'property',
  'events',
] as const;
export const Industry = z.enum(INDUSTRIES);
export type Industry = z.infer<typeof Industry>;
const For = z.enum(['any', ...INDUSTRIES]);

/** The words a story may fill from the reader: their organisation's name, their places, currency and country. */
export const PLACEHOLDERS = ['name', 'places', 'currency', 'country'] as const;
const placeholderProblem = (s: string): string | null => {
  for (const m of s.matchAll(/\{([^}]*)\}/g)) {
    if (!(PLACEHOLDERS as readonly string[]).includes(m[1]!)) return `unknown placeholder {${m[1]}}`;
  }
  return null;
};
const Text = z.string().min(1).superRefine((s, ctx) => {
  const p = placeholderProblem(s);
  if (p) ctx.addIssue({ code: 'custom', message: p });
});

/** A rule as one country has it: who sets it, whether Clafina follows it yet, and what it means there. */
const CountryRule = z.strictObject({
  /** ISO 3166 two-letter code. */
  country: z.string().regex(/^[A-Z]{2}$/),
  /** The authority by name, e.g. "Kenya Revenue Authority". Shown in the app only. */
  authority: z.string().min(1),
  /** The scheme or system by name, e.g. "eTIMS". Shown in the app only. */
  scheme: z.string().min(1).optional(),
  /** The authority by role, for this site: "Kenya's tax authority". */
  role: z.string().min(1),
  /** live: Clafina follows it now; not-yet: the rule exists, Clafina does not connect yet; info: no connection is needed. */
  status: z.enum(['live', 'not-yet', 'info']),
  /** What the rule asks, in one short sentence. */
  says: Text,
  /** What it means for a business in that country; replaces the story's general "for your business". */
  forYou: Text.optional(),
});

const Scenario = z.strictObject({
  for: For,
  /** What the business does with it, starting with a verb ("Map the whole menu once by course…"). */
  text: z.string().min(1).max(220),
  /** Who: the kind of business and a place, e.g. "Restaurant · chain of 3, Nairobi". */
  example: z.string().min(1).max(80),
});

export const UseCaseStory = z.strictObject({
  /** The short question the empty list's link asks ("Why map items?"). */
  question: z.string().min(1).max(60),
  /** The headline: what the feature serves, as a sentence. */
  title: z.string().min(1).max(140),
  /** The rule or need it serves, with no country named. */
  rule: Text.optional(),
  /** Why the feature exists. */
  why: Text,
  /** What happens, step by step. */
  steps: z.array(Text).min(2).max(6),
  /** What it means for the reader: `any` always, then per kind of business. */
  forYou: z.partialRecord(For, Text).refine((r) => typeof r.any === 'string', { message: 'forYou.any is required' }),
  /** Where a law asks for it; each shown only under its own country. */
  countries: z.array(CountryRule).optional(),
  /** "Businesses like yours use it to…" */
  scenarios: z.array(Scenario).min(3),
});
export type UseCaseStory = z.infer<typeof UseCaseStory>;

const PageStory = UseCaseStory.extend({
  /**
   * The app address the story is for. A catalogue page ("/sales/invoices"), or a pattern for a page inside one:
   * `:name` stands for any one part ("/admin/channels/:id?tab=fiscal-items"); a query names the tab it needs.
   */
  page: z.string().regex(/^\/[^\s#]*$/),
});
export type UseCasePage = z.infer<typeof PageStory>;

export const UseCaseFile = z.strictObject({
  kind: z.literal('help-use-cases'),
  module: z.string(),
  /** Where the facts were checked (code, the authority's own pages). Kept here, never shown. */
  sources: z.array(z.string()).min(1),
  /** The module's story: shown on any of its pages with no story of its own. */
  story: UseCaseStory,
  pages: z.array(PageStory),
});
export type UseCaseFile = z.infer<typeof UseCaseFile>;

/** A pattern's catalogue page: the address up to its first `:part`, without the query. */
export function pageBase(pattern: string): string {
  const path = pattern.split('?')[0]!;
  const at = path.indexOf('/:');
  return at === -1 ? path : path.slice(0, at) || '/';
}

/** A story as this site may show it: every country rule by its role only, its authority's and scheme's names left out. */
export type SiteStory = Omit<UseCaseStory, 'countries'> & { countries?: Omit<z.infer<typeof CountryRule>, 'authority' | 'scheme'>[] };
export function forSite<T extends UseCaseStory>(story: T): Omit<T, 'countries'> & Pick<SiteStory, 'countries'> {
  const { countries, ...rest } = story;
  return countries ? { ...rest, countries: countries.map(({ authority: _a, scheme: _s, ...rule }) => rule) } : rest;
}
