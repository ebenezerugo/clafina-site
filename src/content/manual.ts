import { z } from 'zod';

/**
 * The user manual (owner, 2 Dec 2026: "it is like a user manual, so it contains all features as it is. Updates to the
 * application must document, and update the help section with its manual"). One source for every word of Help: this
 * site, the web app, the phone and the API's search all read these files.
 *
 * - `manual/<module>.json`: per page, what it is for, the words and numbers on it, the questions people ask there, the
 *   problems by what you see, and the screens it covers (a record, a tab or a drawer inside it).
 * - `errors.json`: every refusal the app can give, by its code: what it means and how to fix it.
 * - `permissions.json`: every permission, in one plain line.
 * - `synonyms.json`: other words people use for the same thing, so search reads them.
 * - `hints.json`: the "Why?" beside a status that blocks a task: the cause the product found and the fix's link.
 * - `inventory/*.json`: what exists in the product (screens, permissions, refusals, phone screens), synced from the
 *   product's repositories by `scripts/sync-inventory.ts`. Coverage is the manual measured against these.
 * The how-tos stay in `guides/` and the use cases in `use-cases/`.
 */

/** One step of a task: the part to press (bold), the rest, what you will see after it, and a picture of the screen. */
export const ManualStep = z.strictObject({
  lead: z.string().min(1),
  rest: z.string(),
  /** What appears after the step, so a person can tell they are on track. */
  see: z.string().min(1).optional(),
  /** A picture of the real screen with the spot marked: `pictures/<name>.png` under public/help. */
  picture: z.string().regex(/^[a-z0-9-]+$/).optional(),
});
export type ManualStep = z.infer<typeof ManualStep>;

const Word = z.strictObject({ word: z.string().min(1), meaning: z.string().min(1), example: z.string().optional() });
const Figure = z.strictObject({ name: z.string().min(1), how: z.string().min(1) });

/** A question people ask on a page, answered at once: the answer in a sentence, steps when there are any. */
export const ManualQuestion = z.strictObject({
  /** Stable, so search and links can name it. */
  key: z.string().regex(/^[a-z0-9-]+$/),
  question: z.string().min(1).max(120),
  answer: z.string().min(1),
  steps: z.array(ManualStep).max(8).optional(),
  /** A how-to that goes further: a guide article's slug in this module. */
  article: z.string().regex(/^[a-z0-9-]+$/).optional(),
  /** Other ways people ask it, in their own words. */
  words: z.array(z.string()).optional(),
});
export type ManualQuestion = z.infer<typeof ManualQuestion>;

/** A problem, by what the person sees: the likely cause first, then the fix. */
export const ManualTrouble = z.strictObject({
  key: z.string().regex(/^[a-z0-9-]+$/),
  /** What the person sees or what did not happen: "My customer didn't get the invoice". */
  symptom: z.string().min(1).max(120),
  cause: z.string().min(1),
  steps: z.array(ManualStep).min(1).max(8),
  /** Refusals this is the fix for (codes from errors.json). */
  codes: z.array(z.string().regex(/^[A-Z][A-Z0-9_]+$/)).optional(),
  words: z.array(z.string()).optional(),
});
export type ManualTrouble = z.infer<typeof ManualTrouble>;

export const ManualPage = z.strictObject({
  /** The catalogue page's address. */
  page: z.string().startsWith('/'),
  /** What the page is for, outcome first. */
  purpose: z.string().min(1),
  /** Screens inside this page that its entry documents: route templates like `sales/invoices/:id`. */
  covers: z.array(z.string().regex(/^[a-zA-Z0-9:/_-]+$/)).optional(),
  words: z.array(Word).optional(),
  numbers: z.array(Figure).optional(),
  questions: z.array(ManualQuestion).optional(),
  troubles: z.array(ManualTrouble).optional(),
  /** The release date or version this page's entry was last checked against the product. */
  lastChecked: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});
export type ManualPage = z.infer<typeof ManualPage>;

export const ManualFile = z.strictObject({
  kind: z.literal('help-manual'),
  module: z.string(),
  sources: z.array(z.string()).min(1),
  pages: z.array(ManualPage),
});
export type ManualFile = z.infer<typeof ManualFile>;

/** A refusal the app can give: its code, the short reference people see, and the fix. */
export const ManualError = z.strictObject({
  code: z.string().regex(/^[A-Z][A-Z0-9_]+$/),
  /** Shown beside the message: three letters and a number, e.g. SAL-112. Stable once published. */
  reference: z.string().regex(/^[A-Z]{3}-\d{3}$/),
  /** What the person sees, in plain words. */
  title: z.string().min(1).max(140),
  why: z.string().min(1),
  steps: z.array(ManualStep).min(1).max(8),
  /** The page where it is fixed, when there is one. */
  page: z.string().startsWith('/').optional(),
});
export type ManualError = z.infer<typeof ManualError>;
export const ManualErrors = z.strictObject({ kind: z.literal('help-errors'), errors: z.array(ManualError) });

export const ManualPermission = z.strictObject({
  slug: z.string().regex(/^[a-z0-9_.-]+$/),
  /** What it lets someone do, in one plain line. */
  says: z.string().min(1).max(200),
  page: z.string().startsWith('/').optional(),
});
export const ManualPermissions = z.strictObject({ kind: z.literal('help-permissions'), permissions: z.array(ManualPermission) });

/** Groups of words that mean the same thing to a person searching. */
export const ManualSynonyms = z.strictObject({
  kind: z.literal('help-synonyms'),
  groups: z.array(z.array(z.string().min(1)).min(2)),
});

/** What exists in the product, synced; never written by hand. */
export const Inventory = z.strictObject({
  kind: z.enum(['screens', 'permissions', 'errors', 'phone-screens', 'hints']),
  synced: z.string(),
  items: z.array(z.strictObject({ key: z.string(), note: z.string().optional() })),
});
export type Inventory = z.infer<typeof Inventory>;

/** What a hint's line and link may be filled with: what the product actually found, never a guess. */
export const HINT_FILLS = ['place', 'item', 'channel', 'person', 'count', 'document', 'customer', 'supplier', 'amount'] as const;
const fillProblem = (s: string): string | null => {
  for (const m of s.matchAll(/\{([^}]*)\}/g)) if (!(HINT_FILLS as readonly string[]).includes(m[1]!)) return `unknown fill {${m[1]}}`;
  return null;
};
const Filled = (max: number) =>
  z.string().min(1).max(max).superRefine((s, ctx) => {
    const p = fillProblem(s);
    if (p) ctx.addIssue({ code: 'custom', message: p });
  });

/**
 * A "Why?" hint (owner, 2 Dec 2026: "I wouldn't know that the reason why the items are showing sold out is because they
 * have not been set for the location"): beside a status or an empty state that blocks a task, one short line with the
 * cause the product found, and a link to the screen that fixes it. "No price at Ikeja Showroom. Set prices for this
 * place". The product reports the cause by `key` with what it found; the words are here, one source for web, phone
 * and till. Never a long explanation on the work screen: the line, the link, and the problem entry behind it in Help.
 */
export const ManualHint = z.strictObject({
  /** The cause the product reports: `<area>.<subject>.<cause>`, e.g. `till.item.no-price`. */
  key: z.string().regex(/^[a-z0-9-]+(\.[a-z0-9-]+){2,}$/),
  /** The status or empty state it explains, as the screen shows it: "No price". */
  status: z.string().min(1).max(40),
  /** The cause, one short line: "No price at {place}." */
  line: Filled(90),
  /** Where it is fixed: the button's words and the page, which may carry what was found (`/sales/channels/{channel}?tab=assortment`). */
  fix: z.strictObject({ label: Filled(60), page: z.string().startsWith('/').max(200) }),
  /** The problem entry in Help with the whole chain: `<module>:<key>`. */
  trouble: z.string().regex(/^[a-z0-9-]+:[a-z0-9-]+$/).optional(),
});
export type ManualHint = z.infer<typeof ManualHint>;
export const ManualHints = z.strictObject({ kind: z.literal('help-hints'), hints: z.array(ManualHint) });

/** The catalogue page a hint's fix opens: its address up to the first fill or query. */
export function fixBase(page: string): string {
  const path = page.split('?')[0]!;
  const at = path.indexOf('/{');
  return at === -1 ? path : path.slice(0, at) || '/';
}
